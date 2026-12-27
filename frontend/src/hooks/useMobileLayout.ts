import { useEffect, useState } from "react";
import { hasWails } from "../api";

function computeMobile(): boolean {
  if (typeof window === "undefined") return false;
  if (hasWails()) return false;
  const narrow = window.innerWidth <= 820;
  const android = /Android/i.test(navigator.userAgent);
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  return narrow || android || (coarse && window.innerWidth <= 1024);
}

/** Layout táctil: solo browser pack en teléfono / viewport angosto. Wails de escritorio no cambia. */
export function useMobileLayout(): boolean {
  const [mobile, setMobile] = useState(computeMobile);

  useEffect(() => {
    const update = () => setMobile(computeMobile());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return mobile;
}
