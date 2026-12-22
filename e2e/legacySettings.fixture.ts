import { DEPLOYMENT_PAGES } from "../src/features/settings/pages/deployment";
import { EXECUTION_PAGES } from "../src/features/settings/pages/execution";
import { LANGUAGE_PAGES } from "../src/features/settings/pages/languages";
import { registerPageSpecs } from "../src/features/settings/pages/registry";
import { RUN_TARGET_PAGES } from "../src/features/settings/pages/runTargets";
import { activateSettingsPages } from "../src/features/tools/settingsPages";

// Component checks opt into pages that OpenMerge no longer exposes.
export function mountLegacySettingsPages(ids: string[]) {
  const pages = [...EXECUTION_PAGES, ...DEPLOYMENT_PAGES, ...RUN_TARGET_PAGES, ...LANGUAGE_PAGES];
  registerPageSpecs(pages.filter((page) => ids.includes(page.id)));
  if (ids.includes("languages.servers")) activateSettingsPages();
}
