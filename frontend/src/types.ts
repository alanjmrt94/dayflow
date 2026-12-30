export type MarkerColor = "red" | "blue" | "green" | "black";

export type DrawTool = "marker" | "whiteboard" | "pencil" | "eraser";

export type Point = { x: number; y: number };

/** strength 1–6: levels 1–5 thicken ink; 6 adds a slight black tint. */
export type MarkerStroke = {
  id: string;
  color: MarkerColor;
  /** Hex congelado al trazar; si falta, se usa el slot `color`. */
  ink?: string;
  points: Point[];
  width: number;
  opacity: number;
  worn: boolean;
  tool?: DrawTool;
  strength?: number;
  /** Fuerza por punto (fibrón): solo se oscurece el tramo remarcado. */
  strengths?: number[];
  /** Tinta restante por punto (fibrón). */
  inks?: number[];
  /** Ancho por punto (marcador de pizarra). */
  widths?: number[];
  /** Manchas por apoyar la punta. */
  blots?: Point[];
};

export type LineItem = {
  id: string;
  text: string;
};

export type ChecklistItem = {
  id?: string;
  text: string;
  checked: boolean;
};

export type Sticker = {
  id: string;
  src: string;
  x: number;
  y: number;
  scale?: number;
};

export type DayName =
  | "lunes"
  | "martes"
  | "miercoles"
  | "jueves"
  | "viernes"
  | "sabado"
  | "domingo";

export const DAY_ORDER: DayName[] = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

export const DAY_LABELS: Record<DayName, string> = {
  lunes: "LUNES",
  martes: "MARTES",
  miercoles: "MIÉRCOLES",
  jueves: "JUEVES",
  viernes: "VIERNES",
  sabado: "SÁBADO",
  domingo: "DOMINGO",
};

export type WeekPlan = {
  weekId: string;
  themeId: string;
  days: Record<DayName, LineItem[]>;
  important: LineItem[];
  mustDo: LineItem[];
  goals: ChecklistItem[];
  birthdays: LineItem[];
  shopping: ChecklistItem[];
  dontForget: ChecklistItem[];
  notes: LineItem[];
  strokes: MarkerStroke[];
  stickers?: Sticker[];
};

export type MonthCell = {
  date: string;
  lines: LineItem[];
};

export type MonthPlan = {
  monthId: string;
  cells: MonthCell[];
  marginNotes: LineItem[];
  strokes: MarkerStroke[];
  stickers?: Sticker[];
};

export type ViewMode = "week" | "month";

export type Settings = {
  themeId: string;
  soundEnabled: boolean;
  defaultView: ViewMode;
  markerColor: MarkerColor;
  markerRedHex?: string;
  markerBlueHex?: string;
  markerGreenHex?: string;
  /** Primera letra de cada línea en mayúscula al escribir. Default: true. */
  autoCapitalize: boolean;
  /** Ya se cerró la guía de primer uso. */
  guideSeen?: boolean;
  windowWidth?: number;
  windowHeight?: number;
  /** Última herramienta de dibujo. */
  drawTool?: DrawTool;
  /** Último estado ON/OFF del fibrón. */
  drawMode?: boolean;
  /** Easter egg: muestra el tema del almanaque de la abuela. */
  grandmaAlmanac?: boolean;
  /** Idioma de la UI: auto | es | en. Default: auto. */
  uiLanguage?: "auto" | "es" | "en" | string;
  /** Modo heladera / TV: pantalla completa suave. */
  fridgeMode?: boolean;
  /** URL ICS para traer eventos (Google / Outlook publicados). */
  calendarIcsUrl?: string;
  /** Perfil local activo. */
  activeProfile?: string;
};

export type ThemeInfo = {
  id: string;
  name: string;
  description: string;
  layout: "standard" | "shopping" | "botanical" | string;
};

export const DEFAULT_MARKER_HEX: Record<MarkerColor, string> = {
  red: "#c82828",
  blue: "#1e5ac8",
  green: "#288c46",
  black: "#1e1e1e",
};

export const PENCIL_INK = "#3d3d3d";
export const WHITEBOARD_INK = "#1a1a1a";

export const MARKER_RGB: Record<MarkerColor, [number, number, number]> = {
  red: [200, 40, 40],
  blue: [30, 90, 200],
  green: [40, 140, 70],
  black: [30, 30, 30],
};

export function paletteHex(settings: Pick<Settings, "markerColor" | "markerRedHex" | "markerBlueHex" | "markerGreenHex">, slot: MarkerColor): string {
  if (slot === "black") return DEFAULT_MARKER_HEX.black;
  if (slot === "red") return settings.markerRedHex || DEFAULT_MARKER_HEX.red;
  if (slot === "blue") return settings.markerBlueHex || DEFAULT_MARKER_HEX.blue;
  return settings.markerGreenHex || DEFAULT_MARKER_HEX.green;
}

export function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace("#", "").trim();
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  const n = Number.parseInt(full, 16);
  if (!Number.isFinite(n) || full.length !== 6) return [30, 30, 30];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function strokeInk(stroke: MarkerStroke, palette?: Partial<Record<MarkerColor, string>>): string {
  if (stroke.ink) return stroke.ink;
  if (stroke.tool === "pencil") return PENCIL_INK;
  if (stroke.tool === "whiteboard") return WHITEBOARD_INK;
  const slot = stroke.color || "red";
  if (palette?.[slot]) return palette[slot] as string;
  return DEFAULT_MARKER_HEX[slot] || DEFAULT_MARKER_HEX.red;
}

export function strokeFill(color: MarkerColor, strength = 1, alpha = 0.85): string {
  const [r0, g0, b0] = MARKER_RGB[color] || MARKER_RGB.red;
  return inkFill(DEFAULT_MARKER_HEX[color] || DEFAULT_MARKER_HEX.red, strength, alpha, r0, g0, b0);
}

export function inkFill(hex: string, strength = 1, alpha = 0.85, r0?: number, g0?: number, b0?: number): string {
  const rgb = r0 == null ? hexToRgb(hex) : [r0, g0 ?? 0, b0 ?? 0];
  let [r, g, b] = rgb;
  const level = Math.min(6, Math.max(1, strength));
  if (level > 1) {
    const mul = 1 - 0.11 * (level - 1);
    r = Math.round(r * mul);
    g = Math.round(g * mul);
    b = Math.round(b * mul);
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
