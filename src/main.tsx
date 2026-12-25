import { auxiliaryWindow } from "./platform/auxWindow";
import { initWebRuntime } from "./platform/webBridge";

await initWebRuntime();
// Fetch the selected window's modules alongside the shared shell. Both must be ready
// before activating features or mounting the window.
async function loadWindow<T>(entry: Promise<T>): Promise<T> {
  const [module] = await Promise.all([
    entry,
    import("./windowBoot").then(({ installCommonWindowBoot }) => installCommonWindowBoot()),
  ]);
  return module;
}

// Auxiliary windows load only their own module graph.
const aux = auxiliaryWindow();

if (import.meta.env.VITE_OPENIDEA_PHONE) {
  // The phone app (`mobile/`): a client of a paired desktop.
  const { bootPhone } = await loadWindow(import("./phone/boot"));
  bootPhone();
} else if (aux) {
  const { bootAuxiliaryWindow } = await loadWindow(import("./auxiliaryBoot"));
  await bootAuxiliaryWindow(aux);
} else {
  const { bootWorkbenchWindow } = await loadWindow(import("./workbenchBoot"));
  await bootWorkbenchWindow();
}
