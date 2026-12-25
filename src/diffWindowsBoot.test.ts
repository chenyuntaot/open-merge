import type { ComponentType } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const steps = vi.hoisted(() => [] as Array<[string, () => unknown]>);

vi.mock("./windowBoot", () => ({
  activateList: (_window: string, list: Array<[string, () => unknown]>) => steps.push(...list),
}));
vi.mock("./platform/keymap", () => ({ installKeyboardDispatcher: () => {} }));

type Boot = (parent: string) => ComponentType;
let boots: Record<"diff" | "comparison" | "deployment", Boot>;

describe("windows showing diffs", () => {
  beforeAll(async () => {
    const [diff, comparison, deployment] = await Promise.all([
      import("./diffWindowBoot"),
      import("./comparisonWindowBoot"),
      import("./deploymentWindowBoot"),
    ]);
    boots = {
      diff: diff.bootDiffWindow,
      comparison: comparison.bootComparisonWindow,
      deployment: deployment.bootDeploymentWindow,
    };
  }, 60_000);
  beforeEach(() => void steps.splice(0));

  it.each(["diff", "comparison", "deployment"] as const)(
    "%s window starts its viewer without activating language servers",
    (name) => {
      boots[name]("main");
      const names = steps.map(([id]) => id);
      expect(names).toContain(name);
      expect(names).not.toContain("lsp");
    },
  );
});
