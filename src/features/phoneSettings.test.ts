import { expect, it } from "vitest";
import { getAction } from "@/platform/actions";
import { useFormFactor } from "@/platform/formFactor";
import { useSettingsPages } from "@/workbench/contributions";
import { activatePhoneFeatures } from "./index";

it("registers phone settings before More without starting their tool windows or background services", () => {
  const previous = useFormFactor.getState();
  useFormFactor.setState({ formFactor: "phone", touch: true });
  const phone = activatePhoneFeatures();
  const pages = () => useSettingsPages.getState().pages;
  try {
    const initial = pages();
    expect(getAction("ssh.startSession")).toBeUndefined();
    expect(getAction("todo.refresh")).toBeUndefined();

    phone.start("todo");
    expect(getAction("todo.refresh")).toBeDefined();
    expect(getAction("ssh.startSession")).toBeUndefined();
    phone.start();
    expect(getAction("ssh.startSession")).toBeDefined();

    expect([...pages().keys()].filter((id) => !initial.has(id))).toEqual([]);
    for (const id of ["editor.todo", "vcs.github"]) {
      expect(initial.get(id)?.component, id).toBeDefined();
      expect(pages().get(id), id).toBe(initial.get(id));
    }
  } finally {
    phone.dispose();
    useFormFactor.setState(previous);
  }
  expect(pages().has("editor.todo")).toBe(false);
  expect(pages().has("vcs.github")).toBe(false);
});
