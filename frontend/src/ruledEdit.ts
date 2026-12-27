/** Primera letra visible en mayúscula (locale es). */
export function applyAutoCap(text: string): string {
  if (!text) return text;
  const i = text.search(/\S/);
  if (i < 0) return text;
  const ch = text.charAt(i);
  const up = ch.toLocaleUpperCase("es");
  if (ch === up) return text;
  return text.slice(0, i) + up + text.slice(i + 1);
}

function measureWidth(input: HTMLInputElement, text: string): number {
  const style = getComputedStyle(input);
  const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const canvas = measureWidth.canvas || (measureWidth.canvas = document.createElement("canvas"));
  const ctx = canvas.getContext("2d");
  if (!ctx) return 0;
  if (measureWidth.font !== font) {
    ctx.font = font;
    measureWidth.font = font;
  }
  return ctx.measureText(text).width;
}
measureWidth.canvas = null as HTMLCanvasElement | null;
measureWidth.font = "";

function maxContentWidth(input: HTMLInputElement): number {
  const style = getComputedStyle(input);
  const pad =
    (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
  return Math.max(8, input.clientWidth - pad - 2);
}

/** Parte el texto para que `left` quepa; prioriza el último espacio. */
export function splitToFit(input: HTMLInputElement, text: string): { left: string; right: string } | null {
  if (input.clientWidth < 8) return null;
  const max = maxContentWidth(input);
  // Atajo barato: si el input no desborda, no hace falta medir glifo a glifo.
  if (input.scrollWidth <= input.clientWidth + 1 && measureWidth(input, text) <= max) {
    return null;
  }
  if (measureWidth(input, text) <= max) return null;

  let cut = -1;
  for (let i = text.length - 1; i >= 1; i--) {
    if (text[i] === " " && measureWidth(input, text.slice(0, i)) <= max) {
      cut = i;
      break;
    }
  }
  if (cut >= 0) {
    return { left: text.slice(0, cut), right: text.slice(cut + 1) };
  }
  let lo = 1;
  let hi = text.length - 1;
  let best = 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (measureWidth(input, text.slice(0, mid)) <= max) {
      best = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return { left: text.slice(0, best), right: text.slice(best) };
}

export function focusRuledInput(root: HTMLElement | null, index: number) {
  const el = root?.querySelector<HTMLInputElement>(
    `input.ruled-input[data-line-index="${index}"]`,
  );
  el?.focus();
  const len = el?.value.length ?? 0;
  el?.setSelectionRange(len, len);
}
