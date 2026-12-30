import type {
  ChecklistItem,
  DayName,
  DrawTool,
  MonthPlan,
  Settings,
  ThemeInfo,
  WeekPlan,
} from "./types";
import { DAY_ORDER } from "./types";

function isDrawTool(value: unknown): value is DrawTool {
  return value === "marker" || value === "whiteboard" || value === "pencil" || value === "eraser";
}

/** El tema grandma solo vale con el easter egg activo. */
function coerceGrandmaTheme(s: Settings): Settings {
  if (s.themeId === "grandma" && s.grandmaAlmanac !== true) {
    return { ...s, themeId: "minimal" };
  }
  return s;
}

/** Espejo de internal/themes.Catalog — canónico en Go; mantener alineado. */
const THEMES: ThemeInfo[] = [
  { id: "cats", name: "Gatos", description: "Etiquetas amarillas, pie rojo y gatitos doodle.", layout: "standard" },
  { id: "cats2", name: "Gatos 2", description: "Gatitos de la pizarra de referencia, ovillo y gato grande.", layout: "standard" },
  { id: "cacti", name: "Cactus", description: "Banda rosa con suculentas y frasco decorativo.", layout: "standard" },
  { id: "llamas", name: "Llamas", description: "Días de colores y lista DEBO COMPRAR!", layout: "shopping" },
  { id: "dogs", name: "Pichichos", description: "Perritos pastel y burbuja HOLA PICHICHOS.", layout: "standard" },
  { id: "dogs2", name: "Pichichos 2", description: "Perritos de la pizarra de referencia y burbuja HOLA PICHICHOS.", layout: "standard" },
  { id: "botanical", name: "Botánico", description: "Lun–Vie + fin de semana apilado, hojas tropicales.", layout: "botanical" },
  { id: "minimal", name: "Minimal pasteles", description: "Rosa y teal limpios, sin mascotas pesadas.", layout: "standard" },
  { id: "unicorn", name: "Unicornio", description: "Arcoíris, unicornio y pasteles.", layout: "standard" },
  { id: "gopher", name: "Golang", description: "Nueve gophers recortados y acentos Go (#00ADD8 / #CE3262).", layout: "standard" },
  { id: "grandma", name: "El almanaque de la abuela", description: "Almanaque de papel. No se escribe: la abuela usa lápiz.", layout: "paper" },
];

export function hasWails(): boolean {
  return typeof window !== "undefined" && !!(window as unknown as { go?: unknown }).go;
}

let appModule: Promise<typeof import("../wailsjs/go/app/App")> | null = null;

function loadApp() {
  if (!appModule) {
    appModule = import("../wailsjs/go/app/App");
  }
  return appModule;
}

/** Reads: Wails if available, else localStorage mock (browser-only). */
async function bindRead<T>(fn: () => Promise<T>, fallback: () => T | Promise<T>): Promise<T> {
  if (!hasWails()) {
    return fallback();
  }
  return fn();
}

/** Writes: never fall back to localStorage when Wails is present (avoid silent data loss). */
async function bindWrite(fn: () => Promise<void>, fallback: () => void): Promise<void> {
  if (!hasWails()) {
    fallback();
    return;
  }
  await fn();
}

function emptyChecks(n: number): ChecklistItem[] {
  return Array.from({ length: n }, () => ({ text: "", checked: false }));
}

function emptyWeek(weekId: string, themeId: string): WeekPlan {
  const days = {} as Record<DayName, string[]>;
  for (const d of DAY_ORDER) {
    days[d] = Array(6).fill("");
  }
  return {
    weekId,
    themeId,
    days,
    important: Array(8).fill(""),
    mustDo: Array(4).fill(""),
    goals: emptyChecks(4),
    birthdays: Array(4).fill(""),
    shopping: emptyChecks(12),
    dontForget: emptyChecks(4),
    notes: Array(4).fill(""),
    strokes: [],
  };
}

function emptyMonth(monthId: string): MonthPlan {
  return { monthId, cells: [], marginNotes: Array(6).fill(""), strokes: [] };
}

function padStrings(inList: string[] | undefined, n: number): string[] {
  const src = Array.isArray(inList) ? inList : [];
  if (src.length >= n) return src.slice();
  return [...src, ...Array(n - src.length).fill("")];
}

function padChecks(inList: ChecklistItem[] | undefined, n: number): ChecklistItem[] {
  const src = Array.isArray(inList) ? inList : [];
  if (src.length >= n) return src.slice();
  return [...src, ...emptyChecks(n - src.length)];
}

function normalizeWeek(plan: WeekPlan | null | undefined, weekId: string, themeId: string): WeekPlan {
  const base = emptyWeek(weekId, themeId);
  if (!plan || typeof plan !== "object") return base;
  const days = { ...base.days };
  for (const d of DAY_ORDER) {
    days[d] = padStrings(plan.days?.[d], 6);
  }
  return {
    weekId: plan.weekId || weekId,
    themeId: plan.themeId || themeId,
    days,
    important: padStrings(plan.important, 8),
    mustDo: padStrings(plan.mustDo, 4),
    goals: padChecks(plan.goals, 4),
    birthdays: padStrings(plan.birthdays, 4),
    shopping: padChecks(plan.shopping, 12),
    dontForget: padChecks(plan.dontForget, 4),
    notes: padStrings(plan.notes, 4),
    strokes: Array.isArray(plan.strokes) ? plan.strokes : [],
  };
}

function normalizeMonth(plan: MonthPlan | null | undefined, monthIdValue: string): MonthPlan {
  const base = emptyMonth(monthIdValue);
  if (!plan || typeof plan !== "object") return base;
  return {
    monthId: plan.monthId || monthIdValue,
    cells: Array.isArray(plan.cells) ? plan.cells : [],
    marginNotes: padStrings(plan.marginNotes, 6),
    strokes: Array.isArray(plan.strokes) ? plan.strokes : [],
  };
}

/** ISO week YYYY-Www (lunes); alineado a domain.WeekIDFromTime / time.ISOWeek. */
function isoWeekId(d = new Date()): string {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (date.getDay() + 6) % 7; // lunes = 0
  date.setDate(date.getDate() - day + 3); // jueves de esta semana ISO
  const isoYear = date.getFullYear();
  const jan4 = new Date(isoYear, 0, 4);
  const week1Day = (jan4.getDay() + 6) % 7;
  const week1Monday = new Date(isoYear, 0, 4 - week1Day);
  const weekNo = 1 + Math.round((date.getTime() - week1Monday.getTime()) / 604800000);
  return `${isoYear}-W${String(weekNo).padStart(2, "0")}`;
}

/** Lunes de la semana ISO; alineado a domain.ParseWeekIDStart. */
function parseWeekIdStart(weekId: string): Date {
  const [y, w] = weekId.split("-W").map(Number);
  const jan4 = new Date(y, 0, 4);
  let wd = jan4.getDay();
  if (wd === 0) wd = 7;
  const mondayWeek1 = new Date(y, 0, 4 - (wd - 1));
  mondayWeek1.setDate(mondayWeek1.getDate() + (w - 1) * 7);
  return mondayWeek1;
}

function monthId(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function lsSet(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function asJSON<T>(value: unknown): T {
  return value as T;
}

export async function systemLanguage(): Promise<string> {
  const mod = await loadApp();
  return bindRead(
    () => mod.SystemLanguage(),
    () => (typeof navigator !== "undefined" ? navigator.language : "en"),
  );
}

export async function listThemes(): Promise<ThemeInfo[]> {
  const mod = await loadApp();
  return bindRead(() => mod.ListThemes().then(asJSON<ThemeInfo[]>), () => THEMES);
}

export async function getSettings(): Promise<Settings> {
  const mod = await loadApp();
  return bindRead(
    () =>
      mod.GetSettings().then((raw) => {
        const s = asJSON<Settings>(raw);
        if (typeof s.autoCapitalize !== "boolean") s.autoCapitalize = true;
        if (typeof s.guideSeen !== "boolean") s.guideSeen = false;
        if (!s.markerRedHex) s.markerRedHex = "#c82828";
        if (!s.markerBlueHex) s.markerBlueHex = "#1e5ac8";
        if (!s.markerGreenHex) s.markerGreenHex = "#288c46";
        if (!isDrawTool(s.drawTool)) s.drawTool = "marker";
        if (typeof s.drawMode !== "boolean") s.drawMode = false;
        if (typeof s.grandmaAlmanac !== "boolean") s.grandmaAlmanac = false;
        if (s.uiLanguage !== "es" && s.uiLanguage !== "en") s.uiLanguage = "auto";
        return s;
      }),
    () => {
      const s = lsGet<Settings>("dayflow.settings", {
        themeId: "minimal",
        soundEnabled: true,
        defaultView: "week",
        markerColor: "red",
        markerRedHex: "#c82828",
        markerBlueHex: "#1e5ac8",
        markerGreenHex: "#288c46",
        autoCapitalize: true,
        guideSeen: false,
        windowWidth: 1180,
        windowHeight: 780,
        drawTool: "marker",
        drawMode: false,
        grandmaAlmanac: false,
        uiLanguage: "auto",
      });
      if (typeof s.autoCapitalize !== "boolean") s.autoCapitalize = true;
      if (typeof s.guideSeen !== "boolean") s.guideSeen = false;
      if (!s.markerRedHex) s.markerRedHex = "#c82828";
      if (!s.markerBlueHex) s.markerBlueHex = "#1e5ac8";
      if (!s.markerGreenHex) s.markerGreenHex = "#288c46";
      if (!isDrawTool(s.drawTool)) s.drawTool = "marker";
      if (typeof s.drawMode !== "boolean") s.drawMode = false;
      if (typeof s.grandmaAlmanac !== "boolean") s.grandmaAlmanac = false;
      if (s.uiLanguage !== "es" && s.uiLanguage !== "en") s.uiLanguage = "auto";
      return s;
    },
  );
}

export async function hideToTray(): Promise<void> {
  const mod = await loadApp();
  try {
    await mod.HideToTray();
  } catch {
    window.close();
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  const next = coerceGrandmaTheme(settings);
  const mod = await loadApp();
  return bindWrite(
    () => mod.SaveSettings(next as never),
    () => {
      lsSet("dayflow.settings", next);
    },
  );
}

export async function currentWeekId(): Promise<string> {
  const mod = await loadApp();
  return bindRead(() => mod.CurrentWeekID(), () => isoWeekId());
}

export async function currentMonthId(): Promise<string> {
  const mod = await loadApp();
  return bindRead(() => mod.CurrentMonthID(), () => monthId());
}

export async function getWeek(weekId: string): Promise<WeekPlan> {
  const mod = await loadApp();
  return bindRead(
    () => mod.GetWeek(weekId).then(asJSON<WeekPlan>),
    async () => {
      const settings = await getSettings();
      return normalizeWeek(
        lsGet<WeekPlan | null>(`dayflow.week.${weekId}`, null),
        weekId,
        settings.themeId,
      );
    },
  );
}

export async function saveWeek(plan: WeekPlan): Promise<void> {
  const mod = await loadApp();
  return bindWrite(
    () => mod.SaveWeek(plan as never),
    () => {
      lsSet(`dayflow.week.${plan.weekId}`, plan);
    },
  );
}

export async function getMonth(monthIdValue: string): Promise<MonthPlan> {
  const mod = await loadApp();
  return bindRead(
    () => mod.GetMonth(monthIdValue).then(asJSON<MonthPlan>),
    () => normalizeMonth(lsGet<MonthPlan | null>(`dayflow.month.${monthIdValue}`, null), monthIdValue),
  );
}

export async function saveMonth(plan: MonthPlan): Promise<void> {
  const mod = await loadApp();
  return bindWrite(
    () => mod.SaveMonth(plan as never),
    () => {
      lsSet(`dayflow.month.${plan.monthId}`, plan);
    },
  );
}

export async function shiftWeek(weekId: string, delta: number): Promise<string> {
  const mod = await loadApp();
  return bindRead(
    () => mod.ShiftWeek(weekId, delta),
    () => {
      const monday = parseWeekIdStart(weekId);
      monday.setDate(monday.getDate() + delta * 7);
      return isoWeekId(monday);
    },
  );
}

export async function shiftMonth(id: string, delta: number): Promise<string> {
  const mod = await loadApp();
  return bindRead(
    () => mod.ShiftMonth(id, delta),
    () => {
      const [y, m] = id.split("-").map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      return monthId(d);
    },
  );
}

/** Where JSON files live when running under Wails. */
export async function configDir(): Promise<string> {
  if (!hasWails()) return "(localStorage — modo browser)";
  const mod = await loadApp();
  return mod.ConfigDir();
}

/**
 * Importa un CSV/XLSX a la semana indicada (diálogo nativo bajo Wails).
 * En browser: CSV con selector de archivos; XLSX pide la app de escritorio.
 */
export async function importWeekDialog(weekId: string): Promise<WeekPlan | null> {
  if (!hasWails()) {
    const file = await pickBrowserFile(".csv,text/csv");
    if (!file) return null;
    const { importWeekCsv } = await import("./browserWeekImport");
    const settings = await getSettings();
    const current = await getWeek(weekId);
    const plan = await importWeekCsv(file, weekId, settings.themeId);
    plan.strokes = current.strokes || [];
    return plan;
  }
  const mod = await loadApp();
  const plan = await mod.ImportWeekDialog(weekId).then(asJSON<WeekPlan>);
  if (!plan?.weekId) {
    return null; // cancelado
  }
  return plan;
}

function pickBrowserFile(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}
