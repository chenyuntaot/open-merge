/**
 * Feature activation. Each feature exports `activate(): void | (() => void)`
 * that registers actions, tool windows, status items and services, returning
 * a disposer. The editor provides the editor service; app must install its launch
 * barrier before welcome can restore a remembered project.
 *
 * OpenMerge starts the Git client and the shell it needs: the editor (for files,
 * diffs and conflicts), search, the terminal, TODO text checks, SSH remote
 * development, and GitHub account settings. Language servers, run/debug, agents,
 * GitHub tool windows, plugins and the other IDE tools stay in the tree and are
 * not started. Their `activate` functions are unchanged.
 */
import { activate as projectTrust } from "./project-trust";
import { activate as editor } from "@/editor/core";
import { activate as welcome } from "./welcome";
import { activate as projectTree } from "./project-tree";
import { activate as search } from "./search";
import { activate as vcs } from "./vcs";
import { activateSettingsPages as githubSettings } from "./github/settingsPages";
import { activate as terminal } from "./terminal";
import { activate as todo } from "./todo";
import { activateSettingsPages as todoSettings } from "./todo/settingsPages";
import { activate as settings } from "./settings";
import { activate as app } from "./app";
import { activate as ssh } from "./ssh";
import { activate as remoteDev } from "./remote-dev";

type Activate = () => void | (() => void);

const features: Array<[string, Activate]> = [
  ["project-trust", projectTrust],
  ["editor", editor],
  ["app", app],
  ["welcome", welcome],
  ["project-tree", projectTree],
  ["search", search],
  ["vcs", vcs],
  ["github.settings", githubSettings],
  ["terminal", terminal],
  ["todo", todo],
  ["todo.settings", todoSettings],
  ["settings", settings],
  ["ssh", ssh],
  ["remote-dev", remoteDev],
];

function activateAll(what: string, list: Array<[string, Activate]>): () => void {
  const disposers: Array<() => void> = [];
  for (const [name, activate] of list) {
    try {
      const d = activate();
      if (d) disposers.push(d);
    } catch (e) {
      console.error(`${what} of ${name} failed to activate`, e);
    }
  }
  return () => disposers.reverse().forEach((d) => d());
}

/**
 * What the phone's fixed pages need from this client. The rest start when the user
 * first reaches for them.
 */
const PHONE_STARTUP = new Set([
  "project-trust",
  "editor",
  "app",
  "welcome",
  "search",
  "vcs",
  "github.settings",
  "settings",
  "todo.settings",
]);

export function activateFeatures(): () => void {
  return activateAll("feature", features);
}

/** Features of the tool windows people pin to the phone's bar, so a pinned one starts alone. */
const TOOL_WINDOW_FEATURE: Readonly<Record<string, string>> = {
  project: "project-tree",
  terminal: "terminal",
  find: "search",
  structure: "search",
  bookmarks: "search",
  notifications: "app",
  commit: "vcs",
  git: "vcs",
  todo: "todo",
};

/**
 * The phone's features: the fixed pages' now. `start(toolWindow)` starts the feature of that
 * tool window, or every other one when it is not known (More lists them all).
 */
export function activatePhoneFeatures(): { dispose: () => void; start: (toolWindow?: string) => void } {
  const started = new Set(PHONE_STARTUP);
  const disposers = [
    activateAll(
      "feature",
      features.filter(([name]) => started.has(name)),
    ),
  ];
  const startOnly = (names: (name: string) => boolean) => {
    const list = features.filter(([name]) => !started.has(name) && names(name));
    list.forEach(([name]) => started.add(name));
    if (list.length) disposers.push(activateAll("feature", list));
  };
  return {
    dispose: () => disposers.reverse().forEach((d) => d()),
    start: (toolWindow) => {
      const feature = toolWindow && TOOL_WINDOW_FEATURE[toolWindow];
      startOnly(feature ? (name) => name === feature : () => true);
    },
  };
}
