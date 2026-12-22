/** Registers the built-in pages as ordinary settings-page contributions and indexes their labels. */
import { commands } from "@/platform/ipc";
import { onLanguageListChanged } from "@/platform/languageList";
import { registerSettingsPages, type SettingsPageContribution } from "@/workbench/contributions";
import { BEHAVIOR_PAGES } from "./behavior";
import { BUILTIN_PAGES as CORE_PAGES } from "./builtins";
import { EDITOR_PAGES, codeStyleLanguagePages } from "./editor";
import { FORMATTER_ONLY_PAGES, LANGUAGE_PAGES } from "./languages";
import { MCP_SERVER_PAGE } from "./mcpServer";
import { preloadBuiltinPage } from "./lazyPage";
import { OptionsPage } from "./OptionsPage";
import { REMOTE_DEVELOPMENT_PAGE } from "./remoteDevelopment";
import { WEB_SERVER_PAGE } from "./webServer";
import { SCOPE_PAGES } from "./scopes";
import { SETTINGS_SYNC_PAGE } from "./settingsSync";
import { flattenOptions, specLabels, type PageSpec } from "./spec";
import { SSH_PAGES } from "./ssh";
import { TOOLS_PAGES } from "./tools";
import { UPDATES_PAGE } from "./updates";
import { VCS_PAGES } from "./vcs";

const EDITING_LANGUAGE_PAGES = new Set([
  "languages.markdown",
  "languages.jsonSchemas",
  "languages.prettier",
  "languages.oxfmt",
  "languages.biome",
  "languages.dprint",
  "python.ruff",
  "python.black",
]);

const BUILTIN_PAGES = [
  ...BEHAVIOR_PAGES,
  ...SCOPE_PAGES,
  SETTINGS_SYNC_PAGE,
  ...CORE_PAGES,
  ...EDITOR_PAGES,
  ...VCS_PAGES,
  ...TOOLS_PAGES,
  ...SSH_PAGES,
  REMOTE_DEVELOPMENT_PAGE,
  WEB_SERVER_PAGE,
  ...LANGUAGE_PAGES.filter((page) => EDITING_LANGUAGE_PAGES.has(page.id)),
  ...FORMATTER_ONLY_PAGES,
];
// Pages whose component another feature registers; listed here so their option labels stay searchable.
const INDEXED_PAGES = [MCP_SERVER_PAGE];
const specs = new Map<string, PageSpec>([...BUILTIN_PAGES, ...INDEXED_PAGES].map((p) => [p.id, p]));

export function builtinSpec(id: string): PageSpec | undefined {
  return specs.get(id);
}

export function preloadRegisteredBuiltinPage(id: string): Promise<void> | undefined {
  if (specs.has(id)) return preloadBuiltinPage(id);
}

/** Option labels of a page for the search (built-ins only; contributions use `keywords`). */
export function pageLabels(id: string): string[] {
  const spec = specs.get(id);
  if (!spec) return [];
  try {
    return [...specLabels(spec), ...(spec.dynamicLabels?.() ?? [])];
  } catch {
    return specLabels(spec);
  }
}

/** Labels of a built-in page's options (each is a Search Everywhere entry). */
export function optionLabels(id: string): string[] {
  const spec = specs.get(id);
  return (spec?.sections ?? []).flatMap((s) => flattenOptions(s.options).map((o) => o.label)).filter((l) => !!l.trim());
}

function toContribution(spec: PageSpec): SettingsPageContribution {
  const component = spec.component ?? (spec.sections ? () => <OptionsPage spec={spec} /> : undefined);
  return { id: spec.id, title: spec.title, group: spec.group, order: spec.order, keywords: spec.keywords, component };
}

export function registerPageSpecs(pages: readonly PageSpec[]): () => void {
  for (const spec of pages) specs.set(spec.id, spec);
  const dispose = registerSettingsPages(pages.map(toContribution));
  return () => {
    for (const spec of pages) if (specs.get(spec.id) === spec) specs.delete(spec.id);
    dispose();
  };
}

export function registerBuiltinPages(opts: { updates?: boolean } = {}): () => void {
  const disposeBuiltins = registerSettingsPages(BUILTIN_PAGES.map(toContribution));
  // Code Style › <Language> pages come from the backend's language list, which plugins change.
  let live = true;
  let disposeUpdates = () => {};
  const registerUpdates = (enabled: boolean) => {
    if (!live || !enabled) return;
    disposeUpdates = registerPageSpecs([UPDATES_PAGE]);
  };
  if (opts.updates !== undefined) registerUpdates(opts.updates);
  else
    void commands
      .appBuildInfo()
      .then((info) => registerUpdates(info.updates))
      .catch(() => {});
  let disposeLanguagePages = () => {};
  let generation = 0;
  const loadLanguagePages = () => {
    const mine = ++generation;
    void codeStyleLanguagePages()
      .then((pages) => {
        if (!live || mine !== generation) return;
        disposeLanguagePages();
        disposeLanguagePages = registerPageSpecs(pages);
      })
      .catch(() => {});
  };
  loadLanguagePages();
  const unsubscribe = onLanguageListChanged(loadLanguagePages);
  return () => {
    live = false;
    unsubscribe();
    disposeLanguagePages();
    disposeUpdates();
    disposeBuiltins();
  };
}
