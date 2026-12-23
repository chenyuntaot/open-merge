import { lazyPage } from "./lazyPage";
import type { PageSpec, SectionSpec } from "./spec";

const UpdateVersionRow = lazyPage("general.updates", () => import("./UpdatesBody").then((m) => m.UpdateVersionRow));
const UpdateCheckRow = lazyPage("general.updates", () => import("./UpdatesBody").then((m) => m.UpdateCheckRow));

/** OpenMerge's own updates; only in builds with an update endpoint. */
const IDE_UPDATES: SectionSpec = {
  options: [
    {
      kind: "custom",
      label: "Current version",
      component: UpdateVersionRow,
    },
    {
      kind: "toggle",
      key: "general.autoCheckUpdates",
      label: "Check for updates automatically",
      hint: "At startup and every 4 hours while OpenMerge runs. Each new version is announced once per session.",
    },
    {
      kind: "custom",
      label: "Last checked",
      keywords: ["Check Now"],
      component: UpdateCheckRow,
    },
    {
      kind: "toggle",
      key: "general.showWhatsNewAfterUpdate",
      label: "Show What's New after an update",
      hint: "Opens a page with the release notes when a new version starts. Help › What's New opens it any time.",
    },
  ],
};

export const UPDATES_PAGE: PageSpec = {
  id: "general.updates",
  title: "Updates",
  order: 3,
  keywords: ["update", "automatic", "upgrade", "version", "GitHub"],
  sections: [IDE_UPDATES],
};
