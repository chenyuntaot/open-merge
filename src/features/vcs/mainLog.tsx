/**
 * The repository log fills the editor. The Git tool window underneath stays on
 * its Console tab, and the Branches pane starts collapsed on the log's left.
 */
import type { EditorInput } from "@/workbench/contributions";
import { maybeEditorService } from "@/workbench/contributions";
import { setToolWindowSize, showToolWindow } from "@/workbench/toolwindows/store";
import { LogScope } from "./LogScope";
import { LogView } from "./GitLog";
import { selectGitTab, useGitLog } from "./logStore";
import { useVcs } from "./store";

const SHELL_KEY = "openmerge.shell.v1";

export function MainGitLog(_props: { input: EditorInput }) {
  return (
    <LogScope id="log">
      <LogView branchRail />
    </LogScope>
  );
}

/** Opens the pinned Log tab once a repository is available, and lays the shell out once. */
export function installMainLog(): () => void {
  let openedFor: string | null = null;
  const open = () => {
    const { available, root } = useVcs.getState();
    if (!available || !root || openedFor === root) return;
    const editor = maybeEditorService();
    if (!editor) return;
    openedFor = root;
    if (useGitLog.getState().tab === "log") selectGitTab("console");
    void editor.openInput({ kind: "openmerge-log", key: "openmerge-log" }, { pinned: true, focus: true, index: 0 });
    try {
      if (localStorage.getItem(SHELL_KEY)) return;
      localStorage.setItem(SHELL_KEY, "1");
    } catch {
      return;
    }
    setToolWindowSize("left", 320);
    setToolWindowSize("bottom", 220);
    showToolWindow("commit");
    showToolWindow("project");
    showToolWindow("git");
  };
  const unsubscribe = useVcs.subscribe(open);
  open();
  return unsubscribe;
}
