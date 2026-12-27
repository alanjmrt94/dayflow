export type MarkerColor = "red" | "blue" | "green" | "black";

export type DrawTool = "marker" | "pencil" | "eraser";

export type Point = { x: number; y: number };

/** strength 1–6: levels 1–5 thicken ink; 6 adds a slight black tint. */
export type MarkerStroke = {
  id: string;
  color: MarkerColor;
  points: Point[];
  width: number;
  opacity: number;
  worn: boolean;
  tool?: DrawTool;
  strength?: number;
};

export type ChecklistItem = {
  text: string;
  checked: boolean;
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
  days: Record<DayName, string[]>;
  important: string[];
  mustDo: string[];
  goals: ChecklistItem[];
  birthdays: string[];
  shopping: ChecklistItem[];
  dontForget: ChecklistItem[];
  notes: string[];
  strokes: MarkerStroke[];
};

export type MonthCell = {
  date: string;
  lines: string[];
};

export type MonthPlan = {
  monthId: string;
  cells: MonthCell[];
  marginNotes: string[];
  strokes: MarkerStroke[];
};

export type ViewMode = "week" | "month";

export type Settings = {
  themeId: string;
  soundEnabled: boolean;
  defaultView: ViewMode;
  markerColor: MarkerColor;
  /** Primera letra de cada línea en mayúscula al escribir. Default: true. */
  autoCapitalize: boolean;
  /** Ya se cerró la guía de primer uso. */
  guideSeen?: boolean;
  windowWidth?: number;
  windowHeight?: number;
};

export type ThemeInfo = {
  id: string;
  name: string;
  description: string;
  layout: "standard" | "shopping" | "botanical" | string;
};

export const MARKER_RGB: Record<MarkerColor, [number, number, number]> = {
  red: [200, 40, 40],
  blue: [30, 90, 200],
  green: [40, 140, 70],
  black: [30, 30, 30],
};

export function strokeFill(color: MarkerColor, strength = 1, alpha = 0.85): string {
  const [r0, g0, b0] = MARKER_RGB[color];
  let r = r0;
  let g = g0;
  let b = b0;
  if (strength >= 6) {
    // leve negro sobre el color original
    r = Math.round(r0 * 0.72);
    g = Math.round(g0 * 0.72);
    b = Math.round(b0 * 0.72);
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
