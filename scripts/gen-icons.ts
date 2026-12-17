import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const icons = join(root, "src-tauri/icons");
const cli = createRequire(import.meta.url).resolve("@tauri-apps/cli/tauri.js");
// The approved mark. Do not rebuild these files from src/assets/openidea-logo.svg.
const approved = join(root, "src/assets/openmerge-icon.png");

function exportIcons(input: string, files: string[]) {
  const output = mkdtempSync(join(tmpdir(), "openmerge-icons-"));
  try {
    execFileSync(process.execPath, [cli, "icon", input, "--output", output], { stdio: "inherit" });
    for (const name of files) copyFileSync(join(output, name), join(icons, name));
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
}

const windows = [
  "icon.ico",
  "StoreLogo.png",
  ...[30, 44, 71, 89, 107, 142, 150, 284, 310].map((size) => `Square${size}x${size}Logo.png`),
];

if (!process.argv.includes("--windows")) {
  exportIcons(approved, ["icon.png", "32x32.png", "128x128.png", "128x128@2x.png", "icon.icns", ...windows]);
} else {
  exportIcons(approved, windows);
}
