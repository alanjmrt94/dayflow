import { hasWails } from "./api";

/** Abre un enlace en el navegador del sistema (Wails) o en una pestaña nueva. */
export async function openExternal(url: string): Promise<void> {
  if (hasWails()) {
    try {
      const rt = await import("../wailsjs/runtime/runtime");
      rt.BrowserOpenURL(url);
      return;
    } catch {
      /* browser pack */
    }
  }
  window.open(url, "_blank", "noopener,noreferrer");
}
