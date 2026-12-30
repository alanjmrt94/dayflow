import type {
  DrawTool,
  MonthPlan,
  Settings,
  ThemeInfo,
  WeekPlan,
} from "./types";
import { emptyMonthLines, emptyWeekLines, newLine, newLineId, normalizeMonthPlan, normalizeWeekPlan } from "./lineItems";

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

function emptyWeek(weekId: string, themeId: string): WeekPlan {
  return emptyWeekLines(weekId, themeId);
}

function emptyMonth(monthId: string): MonthPlan {
  return emptyMonthLines(monthId);
}

function normalizeWeek(plan: WeekPlan | null | undefined, weekId: string, themeId: string): WeekPlan {
  return normalizeWeekPlan(plan, weekId, themeId);
}

function normalizeMonth(plan: MonthPlan | null | undefined, monthIdValue: string): MonthPlan {
  return normalizeMonthPlan(plan, monthIdValue);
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

async function profilePrefix(): Promise<string> {
  const s = await getSettings();
  return s.activeProfile || "casa";
}

type BirthdayArchiveItem = { id: string; name: string; month: number; day: number; checkedYear?: number };

function parseBirthdayLine(text: string): BirthdayArchiveItem | null {
  const raw = text.trim();
  if (!raw) return null;
  const m = raw.match(/(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?/);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const name = raw.replace(m[0], "").replace(/^[\s\-–,]+|[\s\-–,]+$/g, "") || raw;
  return { id: newLineId(), name, month, day };
}

function formatBirthdayLine(b: BirthdayArchiveItem): string {
  return `${b.name} ${String(b.day).padStart(2, "0")}/${String(b.month).padStart(2, "0")}`;
}

function birthdayDateInYear(b: BirthdayArchiveItem, year: number): Date {
  let day = b.day;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  if (b.month === 2 && day === 29 && !leap) day = 28;
  return new Date(year, b.month - 1, day);
}

function birthdaysInWeek(weekId: string, items: BirthdayArchiveItem[]): BirthdayArchiveItem[] {
  const start = parseWeekIdStart(weekId);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return items.filter((b) => {
    for (const year of [start.getFullYear(), end.getFullYear()]) {
      const d = birthdayDateInYear(b, year);
      if (d >= start && d < end) return true;
    }
    return false;
  });
}

function applyBirthdaysToWeek(plan: WeekPlan, items: BirthdayArchiveItem[]): WeekPlan {
  const due = birthdaysInWeek(plan.weekId, items);
  if (due.length === 0) return plan;
  const have = new Set(plan.birthdays.map((line) => line.text.trim().toLowerCase()));
  const next = plan.birthdays.map((line) => ({ ...line }));
  for (const b of due) {
    const text = formatBirthdayLine(b);
    if (have.has(text.toLowerCase())) continue;
    const empty = next.findIndex((line) => !line.text.trim());
    if (empty >= 0) next[empty] = { ...next[empty], text };
    else next.push(newLine(text));
  }
  return { ...plan, birthdays: next };
}

async function browserBirthdays(): Promise<BirthdayArchiveItem[]> {
  const prefix = await profilePrefix();
  return lsGet<BirthdayArchiveItem[]>(`dayflow.${prefix}.birthdays`, []);
}

async function saveBrowserBirthdays(items: BirthdayArchiveItem[]): Promise<void> {
  const prefix = await profilePrefix();
  lsSet(`dayflow.${prefix}.birthdays`, items);
}

async function upsertBrowserBirthdays(plan: WeekPlan): Promise<void> {
  const items = await browserBirthdays();
  for (const line of plan.birthdays) {
    const parsed = parseBirthdayLine(line.text);
    if (!parsed) continue;
    const i = items.findIndex(
      (existing) =>
        existing.name.toLowerCase() === parsed.name.toLowerCase() &&
        existing.month === parsed.month &&
        existing.day === parsed.day,
    );
    if (i >= 0) items[i] = { ...items[i], name: parsed.name };
    else items.push(parsed);
  }
  await saveBrowserBirthdays(items);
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
        if (typeof s.fridgeMode !== "boolean") s.fridgeMode = false;
        if (typeof s.calendarIcsUrl !== "string") s.calendarIcsUrl = "";
        if (!s.activeProfile) s.activeProfile = "casa";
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
        fridgeMode: false,
        calendarIcsUrl: "",
        activeProfile: "casa",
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
      if (typeof s.fridgeMode !== "boolean") s.fridgeMode = false;
      if (typeof s.calendarIcsUrl !== "string") s.calendarIcsUrl = "";
      if (!s.activeProfile) s.activeProfile = "casa";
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
      const prefix = settings.activeProfile || "casa";
      const plan = normalizeWeek(
        lsGet<WeekPlan | null>(`dayflow.${prefix}.week.${weekId}`, null) ||
          lsGet<WeekPlan | null>(`dayflow.week.${weekId}`, null),
        weekId,
        settings.themeId,
      );
      return applyBirthdaysToWeek(plan, await browserBirthdays());
    },
  );
}

export async function saveWeek(plan: WeekPlan): Promise<void> {
  const mod = await loadApp();
  return bindWrite(
    () => mod.SaveWeek(plan as never),
    () => {
      void profilePrefix().then((prefix) => {
        lsSet(`dayflow.${prefix}.week.${plan.weekId}`, plan);
        void upsertBrowserBirthdays(plan);
      });
    },
  );
}

export async function getMonth(monthIdValue: string): Promise<MonthPlan> {
  const mod = await loadApp();
  return bindRead(
    () => mod.GetMonth(monthIdValue).then(asJSON<MonthPlan>),
    async () => {
      const prefix = (await getSettings()).activeProfile || "casa";
      return normalizeMonth(
        lsGet<MonthPlan | null>(`dayflow.${prefix}.month.${monthIdValue}`, null) ||
          lsGet<MonthPlan | null>(`dayflow.month.${monthIdValue}`, null),
        monthIdValue,
      );
    },
  );
}

export async function saveMonth(plan: MonthPlan): Promise<void> {
  const mod = await loadApp();
  return bindWrite(
    () => mod.SaveMonth(plan as never),
    () => {
      void profilePrefix().then((prefix) => lsSet(`dayflow.${prefix}.month.${plan.monthId}`, plan));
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

export type ProfileIndex = { active: string; profiles: { id: string; name: string }[] };

function browserProfiles(): ProfileIndex {
  return lsGet<ProfileIndex>("dayflow.profiles", {
    active: "casa",
    profiles: [{ id: "casa", name: "Casa" }],
  });
}

function profileIdFromName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "hogar";
}

export async function listProfiles(): Promise<ProfileIndex> {
  const mod = await loadApp();
  return bindRead(
    () => mod.ListProfiles().then(asJSON<ProfileIndex>),
    async () => {
      const idx = browserProfiles();
      const s = await getSettings();
      return { ...idx, active: s.activeProfile || idx.active || "casa" };
    },
  );
}

export async function addProfile(name: string): Promise<ProfileIndex> {
  const mod = await loadApp();
  if (!hasWails()) {
    const idx = browserProfiles();
    let id = profileIdFromName(name);
    if (idx.profiles.some((p) => p.id === id)) id = `${id}-${idx.profiles.length + 1}`;
    idx.profiles.push({ id, name: name.trim() || id });
    idx.active = id;
    lsSet("dayflow.profiles", idx);
    const s = await getSettings();
    await saveSettings({ ...s, activeProfile: id });
    return idx;
  }
  return mod.AddProfile(name).then(asJSON<ProfileIndex>);
}

export async function switchProfile(id: string): Promise<ProfileIndex> {
  const mod = await loadApp();
  if (!hasWails()) {
    const idx = browserProfiles();
    if (idx.profiles.some((p) => p.id === id)) idx.active = id;
    lsSet("dayflow.profiles", idx);
    const s = await getSettings();
    await saveSettings({ ...s, activeProfile: idx.active });
    return idx;
  }
  return mod.SwitchProfile(id).then(asJSON<ProfileIndex>);
}

export async function exportWeekDialog(plan: WeekPlan): Promise<string | null> {
  if (!hasWails()) {
    const { weekToCsv } = await import("./browserWeekExport");
    const blob = new Blob([weekToCsv(plan)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `semana-${plan.weekId}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    return a.download;
  }
  const mod = await loadApp();
  const path = await mod.ExportWeekDialog(plan as never);
  return path || null;
}

export async function importMonthDialog(monthId: string): Promise<MonthPlan | null> {
  if (!hasWails()) return null;
  const mod = await loadApp();
  const plan = await mod.ImportMonthDialog(monthId).then(asJSON<MonthPlan>);
  if (!plan?.monthId) return null;
  return normalizeMonth(plan, monthId);
}

export async function saveWeekTemplate(name: string, plan: WeekPlan): Promise<void> {
  const mod = await loadApp();
  if (!hasWails()) {
    const prefix = (await getSettings()).activeProfile || "casa";
    lsSet(`dayflow.${prefix}.template.${name}`, plan);
    return;
  }
  await mod.SaveWeekTemplate(name, plan as never);
}

export async function listWeekTemplates(): Promise<string[]> {
  const mod = await loadApp();
  return bindRead(
    () => mod.ListWeekTemplates(),
    async () => {
      const prefix = (await getSettings()).activeProfile || "casa";
      return Object.keys(localStorage)
        .filter((k) => k.startsWith(`dayflow.${prefix}.template.`))
        .map((k) => k.slice(`dayflow.${prefix}.template.`.length));
    },
  );
}

export async function applyWeekTemplate(name: string, weekId: string): Promise<WeekPlan> {
  const mod = await loadApp();
  if (!hasWails()) {
    const prefix = (await getSettings()).activeProfile || "casa";
    const raw = lsGet<WeekPlan | null>(`dayflow.${prefix}.template.${name}`, null);
    const current = await getWeek(weekId);
    const next = normalizeWeek(raw, weekId, current.themeId);
    next.strokes = current.strokes;
    next.stickers = current.stickers;
    return next;
  }
  return normalizeWeek(await mod.ApplyWeekTemplate(name, weekId).then(asJSON<WeekPlan>), weekId, "minimal");
}

export async function exportIcsDialog(plan: WeekPlan): Promise<string | null> {
  if (!hasWails()) return null;
  const mod = await loadApp();
  const path = await mod.ExportICSDialog(plan as never);
  return path || null;
}

export async function importIcsDialog(weekId: string): Promise<WeekPlan | null> {
  if (!hasWails()) return null;
  const mod = await loadApp();
  const plan = await mod.ImportICSDialog(weekId).then(asJSON<WeekPlan>);
  if (!plan?.weekId) return null;
  return plan;
}

export async function pullCalendar(weekId: string): Promise<WeekPlan> {
  const mod = await loadApp();
  if (!hasWails()) throw new Error("el calendario remoto pide la app de escritorio");
  return mod.PullCalendarHTTPS(weekId).then(asJSON<WeekPlan>);
}

export async function importStickerDialog(): Promise<string | null> {
  if (!hasWails()) return null;
  const mod = await loadApp();
  const name = await mod.ImportStickerDialog();
  return name || null;
}

export async function stickerDataUrl(name: string): Promise<string> {
  if (!hasWails()) return "";
  const mod = await loadApp();
  return mod.StickerDataURL(name);
}

export async function setFridgeMode(enabled: boolean): Promise<void> {
  if (!hasWails()) return;
  const mod = await loadApp();
  await mod.SetFridgeMode(enabled);
}

export async function listBirthdays(): Promise<{ id: string; name: string; month: number; day: number; checkedYear?: number }[]> {
  if (!hasWails()) return browserBirthdays();
  const mod = await loadApp();
  return mod.ListBirthdays().then(asJSON<{ id: string; name: string; month: number; day: number; checkedYear?: number }[]>);
}

export async function toggleBirthdayCheck(id: string, year: number) {
  if (!hasWails()) {
    const items = await browserBirthdays();
    for (const item of items) {
      if (item.id !== id) continue;
      item.checkedYear = item.checkedYear === year ? 0 : year;
    }
    await saveBrowserBirthdays(items);
    return items;
  }
  const mod = await loadApp();
  return mod.ToggleBirthdayCheck(id, year).then(asJSON<{ id: string; name: string; month: number; day: number; checkedYear?: number }[]>);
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
