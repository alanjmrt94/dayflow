import { hasWails } from "./api";

const ALLOWED = new Set(["https:"]);

/** Abre un enlace https en el navegador del sistema (Wails) o en una pestaña nueva. */
export async function openExternal(url: string): Promise<void> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return;
  }
  if (!ALLOWED.has(parsed.protocol)) {
    return;
  }
  const safe = parsed.toString();
  if (hasWails()) {
    try {
      const rt = await import("../wailsjs/runtime/runtime");
      rt.BrowserOpenURL(safe);
      return;
    } catch {
      /* browser pack */
    }
  }
  window.open(safe, "_blank", "noopener,noreferrer");
}
