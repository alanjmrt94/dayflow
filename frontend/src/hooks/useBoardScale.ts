import { useEffect, useState } from "react";

/** Diseño lógico de la pizarra; la ventana escala todo respecto a esto. */
export const DESIGN_WIDTH = 1180;
export const DESIGN_HEIGHT = 780;

export type BoardScale = {
  scale: number;
  offsetX: number;
  offsetY: number;
};

function computeScale(vw: number, vh: number): BoardScale {
  const scale = Math.min(vw / DESIGN_WIDTH, vh / DESIGN_HEIGHT);
  return {
    scale,
    offsetX: (vw - DESIGN_WIDTH * scale) / 2,
    offsetY: (vh - DESIGN_HEIGHT * scale) / 2,
  };
}

/** Escala uniforme del UI al tamaño de la ventana. */
export function useBoardScale(): BoardScale {
  const [state, setState] = useState<BoardScale>(() =>
    computeScale(typeof window !== "undefined" ? window.innerWidth : DESIGN_WIDTH, typeof window !== "undefined" ? window.innerHeight : DESIGN_HEIGHT),
  );

  useEffect(() => {
    const update = () => setState(computeScale(window.innerWidth, window.innerHeight));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return state;
}
