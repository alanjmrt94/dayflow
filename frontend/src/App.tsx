import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as api from "./api";
import { AboutDialog } from "./components/AboutDialog";
import { GrandmaAlmanac } from "./components/GrandmaAlmanac";
import { GrandmaNudge } from "./components/GrandmaNudge";
import { HelpGuide } from "./components/HelpGuide";
import { MarkerCanvas } from "./components/MarkerCanvas";
import { MobileMonthBoard, MobileWeekBoard, type MobileWeekSection } from "./components/MobileBoard";
import { MonthAlmanac } from "./components/MonthAlmanac";
import { ResizeGrip } from "./components/ResizeGrip";
import { ThemePicker } from "./components/ThemePicker";
import { WeeklyBoard } from "./components/WeeklyBoard";
import { DESIGN_HEIGHT, DESIGN_WIDTH, useBoardScale } from "./hooks/useBoardScale";
import { useHistory } from "./hooks/useHistory";
import { useMarkerSound } from "./hooks/useMarkerSound";
import { useMobileLayout } from "./hooks/useMobileLayout";
import type {
  DayName,
  DrawTool,
  MarkerColor,
  MonthPlan,
  Settings,
  ThemeInfo,
  ViewMode,
  WeekPlan,
} from "./types";
import { DAY_ORDER } from "./types";
import { paletteHex } from "./types";
import { GRANDMA_THEME_ID } from "./grandmaAlmanac";
import "./App.css";

const HIDE_MS = 2800;
const SAVE_MS = 150;

function isDrawTool(value: unknown): value is DrawTool {
  return value === "marker" || value === "whiteboard" || value === "pencil" || value === "eraser";
}

function afterIdle(fn: () => void) {
  const ric = window.requestIdleCallback;
  if (typeof ric === "function") {
    ric(() => fn(), { timeout: 500 });
    return;
  }
  window.setTimeout(fn, 0);
}

async function windowMinimise() {
  try {
    const rt = await import("../wailsjs/runtime/runtime");
    rt.WindowMinimise();
  } catch {
    /* browser mock */
  }
}

const MARKER_SWATCHES: { id: MarkerColor; label: string }[] = [
  { id: "red", label: "Rojo" },
  { id: "blue", label: "Azul" },
  { id: "green", label: "Verde" },
  { id: "black", label: "Negro" },
];

function emptyWeekLike(plan: WeekPlan): WeekPlan {
  const days = { ...plan.days };
  for (const k of Object.keys(days) as (keyof typeof days)[]) {
    days[k] = days[k].map(() => "");
  }
  return {
    ...plan,
    days,
    important: plan.important.map(() => ""),
    mustDo: plan.mustDo.map(() => ""),
    goals: plan.goals.map(() => ({ text: "", checked: false })),
    birthdays: plan.birthdays.map(() => ""),
    shopping: plan.shopping.map(() => ({ text: "", checked: false })),
    dontForget: plan.dontForget.map(() => ({ text: "", checked: false })),
    notes: plan.notes.map(() => ""),
    strokes: [],
  };
}

function emptyMonthLike(plan: MonthPlan): MonthPlan {
  return {
    ...plan,
    cells: [],
    marginNotes: plan.marginNotes.map(() => ""),
    strokes: [],
  };
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [themes, setThemes] = useState<ThemeInfo[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [view, setView] = useState<ViewMode>("week");
  const [weekId, setWeekId] = useState("");
  const [monthId, setMonthId] = useState("");
  const [week, setWeek] = useState<WeekPlan | null>(null);
  const [month, setMonth] = useState<MonthPlan | null>(null);
  const [drawMode, setDrawMode] = useState(false);
  const [drawTool, setDrawTool] = useState<DrawTool>("marker");
  const [panelOpen, setPanelOpen] = useState(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [boardWriting, setBoardWriting] = useState(false);
  const [chromeNear, setChromeNear] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [grandmaNudge, setGrandmaNudge] = useState(false);
  const [status, setStatus] = useState("");
  const [bootError, setBootError] = useState("");
  const [mobileDay, setMobileDay] = useState<DayName>(() => DAY_ORDER[(new Date().getDay() + 6) % 7]);
  const [mobilePane, setMobilePane] = useState<"day" | "section">("day");
  const [mobileSection, setMobileSection] = useState<MobileWeekSection>("important");
  const [mobileMonthDate, setMobileMonthDate] = useState("");

  const hideTimer = useRef<number | null>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const writingRef = useRef(false);
  const colorInputRef = useRef<HTMLInputElement>(null);
  const weekRef = useRef<WeekPlan | null>(null);
  const monthRef = useRef<MonthPlan | null>(null);
  const settingsRef = useRef<Settings | null>(null);
  const weekTimer = useRef<number | null>(null);
  const monthTimer = useRef<number | null>(null);
  const skipWeekSave = useRef(true);
  const skipMonthSave = useRef(true);
  const applyingHistory = useRef(false);

  const weekHistory = useHistory<WeekPlan>();
  const monthHistory = useHistory<MonthPlan>();
  const { scale, offsetX, offsetY } = useBoardScale();
  const mobile = useMobileLayout();
  const desktopApp = api.hasWails();

  weekRef.current = week;
  monthRef.current = month;
  settingsRef.current = settings;
  writingRef.current = boardWriting || drawMode;

  const playCap = useMarkerSound(!!settings?.soundEnabled);

  const bumpChrome = useCallback(() => {
    setChromeVisible(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      setChromeVisible(false);
      setPanelOpen(false);
    }, HIDE_MS);
  }, []);

  const fadeChrome = useCallback(() => {
    if (hideTimer.current) {
      window.clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
    setChromeVisible(false);
    setPanelOpen(false);
  }, []);

  const flushWeek = useCallback(async () => {
    if (weekTimer.current) {
      window.clearTimeout(weekTimer.current);
      weekTimer.current = null;
    }
    const plan = weekRef.current;
    if (!plan) return;
    try {
      await api.saveWeek(plan);
      setStatus("Guardado");
    } catch (e) {
      console.error(e);
      setStatus("Error al guardar");
    }
  }, []);

  const flushMonth = useCallback(async () => {
    if (monthTimer.current) {
      window.clearTimeout(monthTimer.current);
      monthTimer.current = null;
    }
    const plan = monthRef.current;
    if (!plan) return;
    try {
      await api.saveMonth(plan);
      setStatus("Guardado");
    } catch (e) {
      console.error(e);
      setStatus("Error al guardar");
    }
  }, []);

  const flushAll = useCallback(async () => {
    await flushWeek();
    await flushMonth();
  }, [flushWeek, flushMonth]);

  const commitWeek = useCallback(
    (next: WeekPlan, recordHistory = true) => {
      if (recordHistory && weekRef.current && !applyingHistory.current) {
        weekHistory.push(weekRef.current);
      }
      weekRef.current = next; // sync para flush inmediato (blur / cierre)
      setWeek(next);
    },
    [weekHistory],
  );

  const commitMonth = useCallback(
    (next: MonthPlan, recordHistory = true) => {
      if (recordHistory && monthRef.current && !applyingHistory.current) {
        monthHistory.push(monthRef.current);
      }
      monthRef.current = next;
      setMonth(next);
    },
    [monthHistory],
  );

  useEffect(() => {
    bumpChrome();
    const onWindowBlur = () => fadeChrome();
    window.addEventListener("blur", onWindowBlur);
    return () => {
      window.removeEventListener("blur", onWindowBlur);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [bumpChrome, fadeChrome]);

  useEffect(() => {
    void (async () => {
      try {
        const [themeList, s, wId, mId] = await Promise.all([
          api.listThemes(),
          api.getSettings(),
          api.currentWeekId(),
          api.currentMonthId(),
        ]);
        setThemes(themeList);
        if (typeof s.autoCapitalize !== "boolean") s.autoCapitalize = true;
        if (typeof s.guideSeen !== "boolean") s.guideSeen = false;
        if (typeof s.grandmaAlmanac !== "boolean") s.grandmaAlmanac = false;
        let settingsDirty = false;
        if (!s.grandmaAlmanac && s.themeId === GRANDMA_THEME_ID) {
          s.themeId = "minimal";
          settingsDirty = true;
        }
        setSettings(s);
        if (settingsDirty) {
          void api.saveSettings(s).catch(console.error);
        }
        setDrawTool(isDrawTool(s.drawTool) ? s.drawTool : "marker");
        setDrawMode(s.drawMode === true);
        if (!s.guideSeen) setHelpOpen(true);
        const initialView = s.defaultView || "week";
        setView(initialView);
        setWeekId(wId);
        setMonthId(mId);
        const [w, m] = await Promise.all([api.getWeek(wId), api.getMonth(mId)]);
        if (!w.themeId) w.themeId = s.themeId;
        skipWeekSave.current = true;
        skipMonthSave.current = true;
        setWeek(w);
        setMonth(m);
        setReady(true);
        const today = new Date();
        const jsDay = today.getDay();
        setMobileDay(DAY_ORDER[jsDay === 0 ? 6 : jsDay - 1]);
      } catch (e) {
        console.error(e);
        setBootError("No se pudo abrir DayFlow");
      }
    })();
  }, []);

  useEffect(() => {
    if (!week) return;
    if (skipWeekSave.current) {
      skipWeekSave.current = false;
      return;
    }
    if (weekTimer.current) window.clearTimeout(weekTimer.current);
    weekTimer.current = window.setTimeout(() => {
      weekTimer.current = null;
      afterIdle(() => {
        void flushWeek();
      });
    }, SAVE_MS);
    return () => {
      if (weekTimer.current) {
        window.clearTimeout(weekTimer.current);
        weekTimer.current = null;
      }
    };
  }, [week, flushWeek]);

  useEffect(() => {
    if (!month) return;
    if (skipMonthSave.current) {
      skipMonthSave.current = false;
      return;
    }
    if (monthTimer.current) window.clearTimeout(monthTimer.current);
    monthTimer.current = window.setTimeout(() => {
      monthTimer.current = null;
      afterIdle(() => {
        void flushMonth();
      });
    }, SAVE_MS);
    return () => {
      if (monthTimer.current) {
        window.clearTimeout(monthTimer.current);
        monthTimer.current = null;
      }
    };
  }, [month, flushMonth]);

  useEffect(() => {
    const onLeave = () => {
      void flushAll();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") void flushAll();
    };
    window.addEventListener("beforeunload", onLeave);
    window.addEventListener("pagehide", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("beforeunload", onLeave);
      window.removeEventListener("pagehide", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      void flushAll();
    };
  }, [flushAll]);

  // Go emite dayflow:flush antes de ocultar/salir.
  useEffect(() => {
    let off: (() => void) | undefined;
    void (async () => {
      try {
        const rt = await import("../wailsjs/runtime/runtime");
        off = rt.EventsOn("dayflow:flush", () => {
          void flushAll().finally(() => {
            rt.EventsEmit("dayflow:flushed");
          });
        });
      } catch {
        /* browser mock */
      }
    })();
    return () => {
      off?.();
    };
  }, [flushAll]);

  // Blur de un campo de texto → guardar ya (cubre Ctrl+C poco después de escribir).
  useEffect(() => {
    const isBoardField = (el: EventTarget | null) => {
      if (!(el instanceof Element)) return false;
      if (el.closest(".chrome-float, .help-overlay, .about-card")) return false;
      return !!el.closest("input.ruled-input, textarea");
    };
    const syncWriting = () => setBoardWriting(isBoardField(document.activeElement));
    const beginWriting = (el: EventTarget | null, resetNear = false) => {
      if (!isBoardField(el) && !isBoardField(document.activeElement)) return;
      setBoardWriting(true);
      if (resetNear) setChromeNear(false);
      fadeChrome();
    };
    const onFocusIn = (e: FocusEvent) => {
      beginWriting(e.target, true);
      syncWriting();
    };
    const onFocusOut = (e: FocusEvent) => {
      const t = e.target;
      if (t instanceof Element && t.closest("input.ruled-input")) void flushAll();
      window.setTimeout(syncWriting, 0);
    };
    const onPointerDown = (e: Event) => {
      if (isBoardField(e.target)) beginWriting(e.target, true);
      else window.setTimeout(syncWriting, 0);
    };
    const onKeyOrInput = (e: Event) => {
      beginWriting(e.target);
      window.setTimeout(syncWriting, 0);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyOrInput);
    document.addEventListener("input", onKeyOrInput);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyOrInput);
      document.removeEventListener("input", onKeyOrInput);
    };
  }, [flushAll, fadeChrome]);

  useEffect(() => {
    if (mobile) {
      setChromeNear(false);
      return;
    }
    const onMove = (e: PointerEvent | MouseEvent) => {
      const box = chromeRef.current?.getBoundingClientRect();
      if (!box) return;
      const pad = writingRef.current ? 56 : 28;
      setChromeNear(
        e.clientX >= box.left - pad &&
          e.clientX <= box.right + pad &&
          e.clientY >= box.top - pad &&
          e.clientY <= box.bottom + pad,
      );
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mousemove", onMove);
    };
  }, [mobile]);

  const doUndo = useCallback(() => {
    if (view === "week" && weekRef.current) {
      const prev = weekHistory.undo(weekRef.current);
      if (!prev) return;
      applyingHistory.current = true;
      setWeek(prev);
      applyingHistory.current = false;
      setStatus("Deshacer");
      return;
    }
    if (view === "month" && monthRef.current) {
      const prev = monthHistory.undo(monthRef.current);
      if (!prev) return;
      applyingHistory.current = true;
      setMonth(prev);
      applyingHistory.current = false;
      setStatus("Deshacer");
    }
  }, [view, weekHistory, monthHistory]);

  const doRedo = useCallback(() => {
    if (view === "week" && weekRef.current) {
      const next = weekHistory.redo(weekRef.current);
      if (!next) return;
      applyingHistory.current = true;
      setWeek(next);
      applyingHistory.current = false;
      setStatus("Rehacer");
      return;
    }
    if (view === "month" && monthRef.current) {
      const next = monthHistory.redo(monthRef.current);
      if (!next) return;
      applyingHistory.current = true;
      setMonth(next);
      applyingHistory.current = false;
      setStatus("Rehacer");
    }
  }, [view, weekHistory, monthHistory]);

  const visibleThemes = useMemo(() => {
    if (settings?.grandmaAlmanac) return themes;
    return themes.filter((t) => t.id !== GRANDMA_THEME_ID);
  }, [themes, settings?.grandmaAlmanac]);

  const theme = useMemo(() => {
    const id = settings?.themeId || "minimal";
    return (
      visibleThemes.find((t) => t.id === id) ||
      visibleThemes[0] || {
        id: "minimal",
        name: "Minimal",
        description: "",
        layout: "standard",
      }
    );
  }, [visibleThemes, settings]);

  const grandmaMode = theme.id === GRANDMA_THEME_ID;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        const t = e.target;
        const inField = t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement;
        if (!inField) {
          setChromeVisible(true);
          if (hideTimer.current) window.clearTimeout(hideTimer.current);
        }
      }

      if (e.key === "Escape") {
        if (helpOpen || aboutOpen) return;
        if (grandmaNudge) {
          e.preventDefault();
          setGrandmaNudge(false);
          return;
        }
        if (panelOpen) {
          e.preventDefault();
          setPanelOpen(false);
          bumpChrome();
          return;
        }
        if (drawMode) {
          e.preventDefault();
          persistDraw(drawTool, false);
        }
        return;
      }

      if (e.key === "F1") {
        e.preventDefault();
        setHelpOpen(true);
        setPanelOpen(false);
        setChromeVisible(true);
        return;
      }

      if (grandmaMode && !helpOpen && !aboutOpen && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const writing =
          e.key.length === 1 || e.key === "Backspace" || e.key === "Enter" || e.key === "Delete";
        if (writing) {
          e.preventDefault();
          setGrandmaNudge(true);
          return;
        }
      }

      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const t = e.target;
      const inField = t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement;
      const key = e.key.toLowerCase();

      if (key === "s") {
        e.preventDefault();
        void flushAll();
        return;
      }
      if (key === "," || key === ".") {
        e.preventDefault();
        togglePanel();
        return;
      }
      if (key === "1") {
        e.preventDefault();
        if (!grandmaMode) setViewAndPersist("week");
        return;
      }
      if (key === "2") {
        e.preventDefault();
        if (!grandmaMode) setViewAndPersist("month");
        return;
      }
      if (key === "i") {
        e.preventDefault();
        if (!grandmaMode) void importWeekPlan();
        return;
      }
      if (!inField && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        if (grandmaMode) return;
        const delta = e.key === "ArrowLeft" ? -1 : 1;
        if (view === "week") void goWeek(delta);
        else void goMonth(delta);
        return;
      }
      if (inField) {
        return; // undo nativo del renglón
      }
      if (grandmaMode) return;
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        doUndo();
      } else if (key === "y" || (key === "z" && e.shiftKey)) {
        e.preventDefault();
        doRedo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doUndo, doRedo, helpOpen, aboutOpen, grandmaNudge, grandmaMode, panelOpen, drawMode, view, weekId, monthId, bumpChrome, flushAll]);

  const persistDraw = (tool: DrawTool, mode: boolean) => {
    setDrawTool(tool);
    setDrawMode(mode);
    const current = settingsRef.current;
    if (!current) return;
    if (current.drawTool === tool && current.drawMode === mode) return;
    void persistSettings({ ...current, drawTool: tool, drawMode: mode });
  };

  const persistSettings = async (next: Settings) => {
    const prev = settingsRef.current;
    setSettings(next);
    try {
      await api.saveSettings(next);
      setStatus("Ajustes guardados");
    } catch (e) {
      console.error(e);
      if (prev) setSettings(prev);
      setStatus("Error ajustes");
      bumpChrome();
      return;
    }
    if (weekRef.current && weekRef.current.themeId !== next.themeId) {
      commitWeek({ ...weekRef.current, themeId: next.themeId });
    }
    bumpChrome();
  };

  const setViewAndPersist = (next: ViewMode) => {
    setView(next);
    setMobilePane("day");
    if (settings) {
      void persistSettings({ ...settings, defaultView: next });
    }
    bumpChrome();
  };

  const goWeek = async (delta: number) => {
    if (grandmaMode) return;
    try {
      await flushWeek();
      const next = await api.shiftWeek(weekId, delta);
      const plan = await api.getWeek(next);
      weekHistory.clear();
      skipWeekSave.current = true;
      setWeekId(next);
      setWeek(plan);
      bumpChrome();
    } catch (e) {
      console.error(e);
      setStatus("No se pudo cambiar de semana");
      bumpChrome();
    }
  };

  const goMonth = async (delta: number) => {
    if (grandmaMode) return;
    try {
      await flushMonth();
      const next = await api.shiftMonth(monthId, delta);
      const plan = await api.getMonth(next);
      monthHistory.clear();
      skipMonthSave.current = true;
      setMonthId(next);
      setMonth(plan);
      bumpChrome();
    } catch (e) {
      console.error(e);
      setStatus("No se pudo cambiar de mes");
      bumpChrome();
    }
  };

  const clearBoard = () => {
    if (grandmaMode) return;
    const ok = window.confirm(
      view === "week"
        ? "¿Limpiar toda la pizarra de esta semana (textos y trazos)?"
        : "¿Limpiar todo el almanaque de este mes (notas y trazos)?",
    );
    if (!ok) return;
    if (view === "week" && weekRef.current) {
      commitWeek(emptyWeekLike(weekRef.current));
      setStatus("Pizarra limpia");
    } else if (view === "month" && monthRef.current) {
      commitMonth(emptyMonthLike(monthRef.current));
      setStatus("Mes limpio");
    }
    bumpChrome();
  };

  const importWeekPlan = async () => {
    if (grandmaMode) return;
    if (view !== "week") {
      setStatus("Cambiá a vista Semana para importar");
      bumpChrome();
      return;
    }
    try {
      setStatus("Importando…");
      const plan = await api.importWeekDialog(weekId);
      if (!plan) {
        setStatus("Importación cancelada");
        bumpChrome();
        return;
      }
      commitWeek(plan, true);
      setStatus("Plan de la semana importado");
      bumpChrome();
    } catch (err) {
      console.error(err);
      setStatus("No se pudo importar el archivo");
      bumpChrome();
    }
  };

  const hideToTray = async () => {
    await flushAll();
    await api.hideToTray();
  };

  const onWeekText = useCallback((p: WeekPlan) => commitWeek(p, false), [commitWeek]);
  const onMonthText = useCallback((p: MonthPlan) => commitMonth(p, false), [commitMonth]);

  const persistWindowSize = (w: number, h: number) => {
    if (!settings) return;
    const next = { ...settings, windowWidth: w, windowHeight: h };
    setSettings(next);
    void api.saveSettings(next).catch(console.error);
  };

  const closeHelp = useCallback(() => {
    setHelpOpen(false);
    setSettings((prev) => {
      if (!prev || prev.guideSeen) return prev;
      const next = { ...prev, guideSeen: true };
      void api.saveSettings(next).catch(console.error);
      return next;
    });
  }, []);

  const openHelp = () => {
    setHelpOpen(true);
    setAboutOpen(false);
    setPanelOpen(false);
    setChromeVisible(true);
  };

  const openAbout = () => {
    setAboutOpen(true);
    setHelpOpen(false);
    setPanelOpen(false);
    setChromeVisible(true);
  };

  const closeAbout = useCallback(() => setAboutOpen(false), []);

  const togglePanel = () => {
    setPanelOpen((open) => {
      const next = !open;
      if (next) {
        setChromeVisible(true);
        if (hideTimer.current) window.clearTimeout(hideTimer.current);
      } else {
        bumpChrome();
      }
      return next;
    });
  };

  const enableDraw = (tool: DrawTool) => {
    persistDraw(tool, true);
    setPanelOpen(true);
    setChromeVisible(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
  };

  const beginBoardDraw = () => {
    if (panelOpen) setPanelOpen(false);
    if (!drawMode) persistDraw(drawTool, true);
    bumpChrome();
  };

  const pinSlotColor = (hex: string) => {
    if (!settings) return;
    const slot = settings.markerColor === "black" ? "red" : settings.markerColor;
    const next = { ...settings, markerColor: slot as MarkerColor };
    if (slot === "red") next.markerRedHex = hex;
    if (slot === "blue") next.markerBlueHex = hex;
    if (slot === "green") next.markerGreenHex = hex;
    void persistSettings(next);
  };

  if (bootError) {
    return (
      <div className="boot">
        <p>{bootError}</p>
      </div>
    );
  }

  if (!ready || !settings || !week || !month) {
    return (
      <div className="boot">
        <p>Cargando DayFlow…</p>
      </div>
    );
  }

  const markerColor = settings.markerColor as MarkerColor;
  const markerInk = paletteHex(settings, markerColor);
  const chromeBusy = boardWriting || drawMode;
  const chromeCompact = !mobile && chromeBusy && !panelOpen && !chromeNear;
  const chromeShown =
    mobile || chromeNear || ((chromeVisible || panelOpen) && !chromeBusy);
  const todayIso = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();
  const monthDate =
    mobileMonthDate && mobileMonthDate.startsWith(monthId)
      ? mobileMonthDate
      : todayIso.startsWith(monthId)
        ? todayIso
        : `${monthId}-01`;
  const drawArmed = mobile ? drawMode : drawMode || panelOpen;
  const toolLabel =
    drawTool === "marker"
      ? "Fibrón"
      : drawTool === "whiteboard"
        ? "Marcador"
        : drawTool === "pencil"
          ? "Lápiz"
          : "Borrador";

  return (
    <div className={`viewport${mobile ? " viewport--mobile" : ""}${grandmaMode ? " viewport--grandma" : ""}`}>
      <div
        className={mobile ? "mobile-stage" : "scale-stage"}
        style={
          mobile
            ? undefined
            : {
                width: DESIGN_WIDTH,
                height: DESIGN_HEIGHT,
                transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
              }
        }
      >
        <div
          className={`app-shell app-shell--sticky${mobile ? " app-shell--mobile" : ""}`}
        >
      {!mobile && <div className="drag-strip" title="Arrastrar DayFlow" />}

      <div
        ref={chromeRef}
        className={`chrome-float${chromeShown ? " chrome-float--visible" : ""}${chromeCompact ? " chrome-float--compact" : ""}${chromeBusy && !mobile ? " chrome-float--busy" : ""}${mobile ? " chrome-float--mobile" : ""}`}
        onPointerEnter={() => {
          setChromeNear(true);
          bumpChrome();
        }}
        onPointerLeave={() => {
          if (!panelOpen) fadeChrome();
        }}
        onFocusCapture={() => {
          bumpChrome();
        }}
      >
        <div className="chrome-bar" style={{ ["--wails-draggable" as string]: "no-drag" }}>
          <button
            type="button"
            className={`fibron-btn${drawMode ? " active" : ""}${panelOpen ? " open" : ""}`}
            onClick={togglePanel}
            title="Herramientas y opciones (Ctrl+,)"
            aria-expanded={panelOpen}
            aria-controls="dayflow-panel"
          >
            <span className="fibron-swatch" style={{ background: markerInk }} />
            <span className="fibron-label">{toolLabel}</span>
            <span className="fibron-caret">{panelOpen ? "▴" : "▾"}</span>
          </button>

          <button
            type="button"
            className={drawMode ? "active tool-btn" : "tool-btn"}
            onClick={() => {
              if (drawMode) persistDraw(drawTool, false);
              else enableDraw(drawTool);
            }}
            title={drawMode ? "Dejar de dibujar" : "Empezar a dibujar"}
            aria-pressed={drawMode}
          >
            {drawMode ? "ON" : "OFF"}
          </button>

          <span
            className="chrome-status"
            role="status"
            aria-live="polite"
            title="Estado del guardado y de las acciones"
          >
            {status}
          </span>

          {desktopApp && (
            <>
              <button type="button" className="win-btn" onClick={() => void windowMinimise()} title="Minimizar">
                −
              </button>
              <button
                type="button"
                className="win-btn win-btn--close"
                onClick={() => void hideToTray()}
                title="Cerrar a la bandeja"
              >
                ×
              </button>
            </>
          )}
        </div>

        {panelOpen && (
          <div
            id="dayflow-panel"
            className="chrome-panel"
            role="region"
            aria-label="Herramientas y opciones"
            style={{ ["--wails-draggable" as string]: "no-drag" }}
          >
            <div className="panel-row panel-row--tools">
              <span className="panel-label">Herramienta</span>
              <div className="seg seg--tools">
                <button
                  type="button"
                  className={drawTool === "marker" && drawMode ? "active" : ""}
                  onClick={() => enableDraw("marker")}
                  title="Fibrón: pasar encima oscurece solo el cruce"
                  aria-pressed={drawTool === "marker" && drawMode}
                >
                  Fibrón
                </button>
                <button
                  type="button"
                  className={drawTool === "whiteboard" && drawMode ? "active" : ""}
                  onClick={() => enableDraw("whiteboard")}
                  title="Marcador de pizarra: negro, se borra fácil"
                  aria-pressed={drawTool === "whiteboard" && drawMode}
                >
                  Marcador
                </button>
                <button
                  type="button"
                  className={drawTool === "pencil" && drawMode ? "active" : ""}
                  onClick={() => enableDraw("pencil")}
                  title="Lápiz: gris oscuro, trazo fino"
                  aria-pressed={drawTool === "pencil" && drawMode}
                >
                  Lápiz
                </button>
                <button
                  type="button"
                  className={drawTool === "eraser" && drawMode ? "active" : ""}
                  onClick={() => enableDraw("eraser")}
                  title="Borrador: paño grande en el marcador; más justo en fibrón y lápiz"
                  aria-pressed={drawTool === "eraser" && drawMode}
                >
                  Borrador
                </button>
              </div>
            </div>

            {drawTool === "marker" && (
              <div className="panel-row">
                <span className="panel-label">Color</span>
                <div className="swatch-row">
                  {MARKER_SWATCHES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`swatch${settings.markerColor === s.id ? " selected" : ""}`}
                      style={{ background: paletteHex(settings, s.id) }}
                      title={s.id === "black" ? "Negro (fijo)" : `${s.label}: doble clic para personalizar`}
                      aria-label={s.label}
                      onClick={() => void persistSettings({ ...settings, markerColor: s.id })}
                      onDoubleClick={() => {
                        if (s.id === "black") return;
                        void persistSettings({ ...settings, markerColor: s.id });
                        colorInputRef.current?.click();
                      }}
                    />
                  ))}
                  <button
                    type="button"
                    className="swatch swatch--wheel"
                    title="Selector de colores: pinea el tono en el color elegido (el negro no cambia)"
                    aria-label="Selector de colores"
                    onClick={() => colorInputRef.current?.click()}
                  />
                  <input
                    ref={colorInputRef}
                    className="swatch-picker"
                    type="color"
                    value={markerColor === "black" ? paletteHex(settings, "red") : markerInk}
                    onChange={(e) => pinSlotColor(e.target.value)}
                    aria-label="Elegir color del fibrón"
                  />
                </div>
              </div>
            )}

            {mobile && view === "week" && (
              <div className="panel-row">
                <span className="panel-label">Ver</span>
                <div className="seg">
                  <button
                    type="button"
                    className={mobilePane === "day" ? "active" : ""}
                    onClick={() => setMobilePane("day")}
                    aria-pressed={mobilePane === "day"}
                  >
                    Día
                  </button>
                  <button
                    type="button"
                    className={mobilePane === "section" ? "active" : ""}
                    onClick={() => setMobilePane("section")}
                    aria-pressed={mobilePane === "section"}
                  >
                    Sección
                  </button>
                </div>
              </div>
            )}
            {mobile && view === "month" && (
              <div className="panel-row">
                <span className="panel-label">Ver</span>
                <div className="seg">
                  <button
                    type="button"
                    className={mobilePane === "day" ? "active" : ""}
                    onClick={() => setMobilePane("day")}
                    aria-pressed={mobilePane === "day"}
                  >
                    Día
                  </button>
                  <button
                    type="button"
                    className={mobilePane === "section" ? "active" : ""}
                    onClick={() => setMobilePane("section")}
                    aria-pressed={mobilePane === "section"}
                  >
                    Margen
                  </button>
                </div>
              </div>
            )}

            <div className="panel-row">
              <span className="panel-label">Vista</span>
              <div className="seg">
                <button
                  type="button"
                  className={view === "week" ? "active" : ""}
                  onClick={() => setViewAndPersist("week")}
                  title="Pizarra semanal: días, metas y notas (Ctrl+1)"
                  aria-pressed={view === "week"}
                  disabled={grandmaMode}
                >
                  Semana
                </button>
                <button
                  type="button"
                  className={view === "month" ? "active" : ""}
                  onClick={() => setViewAndPersist("month")}
                  title="Almanaque del mes y notas en el margen (Ctrl+2)"
                  aria-pressed={view === "month"}
                  disabled={grandmaMode}
                >
                  Mes
                </button>
              </div>
            </div>

            <div className="panel-row">
              <span className="panel-label">{view === "week" ? "Semana" : "Mes"}</span>
              <div className="chrome-nav">
                {view === "week" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void goWeek(-1)}
                      aria-label="Anterior"
                      title="Semana anterior"
                      disabled={grandmaMode}
                    >
                      ‹
                    </button>
                    <span className="chrome-id" title="Semana ISO actual (lunes a domingo)">
                      {weekId}
                    </span>
                    <button
                      type="button"
                      onClick={() => void goWeek(1)}
                      aria-label="Siguiente"
                      title="Semana siguiente"
                      disabled={grandmaMode}
                    >
                      ›
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => void goMonth(-1)}
                      aria-label="Anterior"
                      title="Mes anterior"
                      disabled={grandmaMode}
                    >
                      ‹
                    </button>
                    <span className="chrome-id" title="Mes visible">
                      {monthId}
                    </span>
                    <button
                      type="button"
                      onClick={() => void goMonth(1)}
                      aria-label="Siguiente"
                      title="Mes siguiente"
                      disabled={grandmaMode}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="panel-row panel-row--theme">
              <span className="panel-label">Tema</span>
              <ThemePicker
                themes={visibleThemes}
                value={settings.themeId}
                onChange={(themeId) => void persistSettings({ ...settings, themeId })}
              />
            </div>

            <label
              className="panel-row panel-check"
              title="Suena un clic al apoyar el fibrón o el lápiz"
            >
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => void persistSettings({ ...settings, soundEnabled: e.target.checked })}
              />
              Sonido de tapita
            </label>

            <label
              className="panel-row panel-check"
              title="Pone en mayúscula la primera letra de cada renglón"
            >
              <input
                type="checkbox"
                checked={settings.autoCapitalize !== false}
                onChange={(e) => void persistSettings({ ...settings, autoCapitalize: e.target.checked })}
              />
              Autocapitalizar al escribir
            </label>

            <div className="panel-row panel-actions">
              <button
                type="button"
                className="action-btn"
                onClick={openHelp}
                title="Abrir, escribir, importar y atajos"
              >
                Ayuda
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={openAbout}
                title="Desarrollador, Discord y GitHub"
              >
                Acerca de…
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={() => void importWeekPlan()}
                title={
                  view === "week"
                    ? "Cargar un .csv o .xlsx: pisa el texto de esta semana y deja los trazos"
                    : "Cambiá a vista Semana para importar"
                }
                disabled={view !== "week" || grandmaMode}
              >
                Adjuntar plan de la semana…
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={doUndo}
                title="Ctrl+Z — solo trazos y limpiar (el texto usa deshacer del campo)"
                disabled={grandmaMode}
              >
                Deshacer
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={doRedo}
                title="Ctrl+Y — solo trazos y limpiar"
                disabled={grandmaMode}
              >
                Rehacer
              </button>
              <button
                type="button"
                className="action-btn action-btn--danger"
                onClick={clearBoard}
                title="Borra textos y trazos de esta vista; pide confirmación"
                disabled={grandmaMode}
              >
                Limpiar todo
              </button>
            </div>
          </div>
        )}
      </div>

      <main className="stage">
        <div className="board-frame">
          {grandmaMode ? null : view === "week" && week ? (
            mobile ? (
              <MobileWeekBoard
                plan={week}
                theme={theme}
                autoCapitalize={settings.autoCapitalize !== false}
                day={mobileDay}
                section={mobileSection}
                pane={mobilePane}
                onDay={setMobileDay}
                onSection={setMobileSection}
                onPane={setMobilePane}
                onChange={onWeekText}
              />
            ) : (
              <WeeklyBoard
                plan={week}
                theme={theme}
                autoCapitalize={settings.autoCapitalize !== false}
                onChange={onWeekText /* texto: undo nativo del input */}
              />
            )
          ) : month ? (
            mobile ? (
              <MobileMonthBoard
                plan={month}
                autoCapitalize={settings.autoCapitalize !== false}
                date={monthDate}
                pane={mobilePane}
                onDate={setMobileMonthDate}
                onPane={setMobilePane}
                onChange={onMonthText}
              />
            ) : (
              <MonthAlmanac
                plan={month}
                autoCapitalize={settings.autoCapitalize !== false}
                onChange={onMonthText}
              />
            )
          ) : null}
          <MarkerCanvas
            strokes={view === "week" ? week?.strokes || [] : month?.strokes || []}
            color={markerColor}
            ink={markerInk}
            tool={drawTool}
            drawingEnabled={drawArmed && !grandmaMode}
            eraseEnabled={!grandmaMode}
            palette={{
              red: paletteHex(settings, "red"),
              blue: paletteHex(settings, "blue"),
              green: paletteHex(settings, "green"),
              black: paletteHex(settings, "black"),
            }}
            onStrokeStart={() => {
              beginBoardDraw();
              playCap();
            }}
            onChange={(strokes) => {
              if (view === "week" && weekRef.current) {
                commitWeek({ ...weekRef.current, strokes }, true);
              } else if (monthRef.current) {
                commitMonth({ ...monthRef.current, strokes }, true);
              }
            }}
          />
        </div>
      </main>
      {grandmaMode && <GrandmaAlmanac onWriteAttempt={() => setGrandmaNudge(true)} />}
        </div>
      </div>
      {desktopApp && !mobile && <ResizeGrip onResizeEnd={persistWindowSize} />}
      <HelpGuide open={helpOpen} onClose={closeHelp} />
      <AboutDialog
        open={aboutOpen}
        onClose={closeAbout}
        grandmaAlmanac={settings.grandmaAlmanac === true}
        onGrandmaAlmanac={(enabled) => {
          const next = { ...settings, grandmaAlmanac: enabled };
          if (!enabled && next.themeId === GRANDMA_THEME_ID) next.themeId = "minimal";
          void persistSettings(next);
        }}
      />
      <GrandmaNudge open={grandmaNudge} onClose={() => setGrandmaNudge(false)} />
    </div>
  );
}
