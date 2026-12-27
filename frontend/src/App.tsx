import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as api from "./api";
import { HelpGuide } from "./components/HelpGuide";
import { MarkerCanvas } from "./components/MarkerCanvas";
import { MonthAlmanac } from "./components/MonthAlmanac";
import { ResizeGrip } from "./components/ResizeGrip";
import { ThemePicker } from "./components/ThemePicker";
import { WeeklyBoard } from "./components/WeeklyBoard";
import { DESIGN_HEIGHT, DESIGN_WIDTH, useBoardScale } from "./hooks/useBoardScale";
import { useHistory } from "./hooks/useHistory";
import { useMarkerSound } from "./hooks/useMarkerSound";
import type {
  DrawTool,
  MarkerColor,
  MonthPlan,
  Settings,
  ThemeInfo,
  ViewMode,
  WeekPlan,
} from "./types";
import "./App.css";

const HIDE_MS = 2800;
const SAVE_MS = 150;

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
  const [helpOpen, setHelpOpen] = useState(false);
  const [status, setStatus] = useState("");

  const hideTimer = useRef<number | null>(null);
  const weekRef = useRef<WeekPlan | null>(null);
  const monthRef = useRef<MonthPlan | null>(null);
  const weekTimer = useRef<number | null>(null);
  const monthTimer = useRef<number | null>(null);
  const skipWeekSave = useRef(true);
  const skipMonthSave = useRef(true);
  const applyingHistory = useRef(false);

  const weekHistory = useHistory<WeekPlan>();
  const monthHistory = useHistory<MonthPlan>();
  const { scale, offsetX, offsetY } = useBoardScale();

  weekRef.current = week;
  monthRef.current = month;

  const playCap = useMarkerSound(!!settings?.soundEnabled);

  const bumpChrome = useCallback(() => {
    setChromeVisible(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      setChromeVisible(false);
      setPanelOpen(false);
    }, HIDE_MS);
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
      setStatus("…");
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
      setStatus("…");
    },
    [monthHistory],
  );

  useEffect(() => {
    bumpChrome();
    return () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [bumpChrome]);

  useEffect(() => {
    void (async () => {
      const [themeList, s, wId, mId] = await Promise.all([
        api.listThemes(),
        api.getSettings(),
        api.currentWeekId(),
        api.currentMonthId(),
      ]);
      setThemes(themeList);
      if (typeof s.autoCapitalize !== "boolean") s.autoCapitalize = true;
      if (typeof s.guideSeen !== "boolean") s.guideSeen = false;
      setSettings(s);
      if (!s.guideSeen) setHelpOpen(true);
      setView(s.defaultView || "week");
      setWeekId(wId);
      setMonthId(mId);
      const [w, m] = await Promise.all([api.getWeek(wId), api.getMonth(mId)]);
      if (!w.themeId) w.themeId = s.themeId;
      skipWeekSave.current = true;
      skipMonthSave.current = true;
      setWeek(w);
      setMonth(m);
      setReady(true);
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
      void flushWeek();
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
      void flushMonth();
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
    const onFocusOut = (e: FocusEvent) => {
      const t = e.target;
      if (!(t instanceof HTMLInputElement) && !(t instanceof HTMLTextAreaElement)) return;
      if (!t.classList.contains("ruled-input")) return;
      void flushAll();
    };
    document.addEventListener("focusout", onFocusOut);
    return () => document.removeEventListener("focusout", onFocusOut);
  }, [flushAll]);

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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const t = e.target;
      if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) {
        return; // undo nativo del renglón
      }
      const key = e.key.toLowerCase();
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
  }, [doUndo, doRedo]);

  const theme = useMemo(() => {
    const id = settings?.themeId || "minimal";
    return (
      themes.find((t) => t.id === id) ||
      themes[0] || {
        id: "minimal",
        name: "Minimal",
        description: "",
        layout: "standard",
      }
    );
  }, [themes, settings]);

  const persistSettings = async (next: Settings) => {
    setSettings(next);
    try {
      await api.saveSettings(next);
      setStatus("Ajustes guardados");
    } catch (e) {
      console.error(e);
      setStatus("Error ajustes");
    }
    if (weekRef.current && weekRef.current.themeId !== next.themeId) {
      commitWeek({ ...weekRef.current, themeId: next.themeId });
    }
    bumpChrome();
  };

  const setViewAndPersist = (next: ViewMode) => {
    setView(next);
    if (settings) {
      void persistSettings({ ...settings, defaultView: next });
    }
    bumpChrome();
  };

  const goWeek = async (delta: number) => {
    await flushWeek();
    weekHistory.clear();
    const next = await api.shiftWeek(weekId, delta);
    skipWeekSave.current = true;
    setWeekId(next);
    setWeek(await api.getWeek(next));
    bumpChrome();
  };

  const goMonth = async (delta: number) => {
    await flushMonth();
    monthHistory.clear();
    const next = await api.shiftMonth(monthId, delta);
    skipMonthSave.current = true;
    setMonthId(next);
    setMonth(await api.getMonth(next));
    bumpChrome();
  };

  const clearBoard = () => {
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
    if (view !== "week") {
      setStatus("Cambiá a vista Semana para importar");
      bumpChrome();
      return;
    }
    try {
      const plan = await api.importWeekDialog(weekId);
      if (!plan) {
        setStatus("Importación cancelada (solo app de escritorio)");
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

  const persistWindowSize = (w: number, h: number) => {
    if (!settings) return;
    const next = { ...settings, windowWidth: w, windowHeight: h };
    setSettings(next);
    void api.saveSettings(next).catch(console.error);
  };

  const closeHelp = () => {
    setHelpOpen(false);
    if (!settings || settings.guideSeen) return;
    const next = { ...settings, guideSeen: true };
    setSettings(next);
    void api.saveSettings(next).catch(console.error);
  };

  const openHelp = () => {
    setHelpOpen(true);
    setPanelOpen(false);
    setChromeVisible(true);
  };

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
    setDrawTool(tool);
    setDrawMode(true);
    setPanelOpen(true);
    setChromeVisible(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
  };

  if (!ready || !settings || !week || !month) {
    return (
      <div className="boot">
        <p>Cargando DayFlow…</p>
      </div>
    );
  }

  const markerColor = settings.markerColor as MarkerColor;
  const chromeShown = chromeVisible || panelOpen;
  const toolLabel =
    drawTool === "marker" ? "Fibrón" : drawTool === "pencil" ? "Lápiz" : "Borrador";

  return (
    <div className="viewport">
      <div
        className="scale-stage"
        style={{
          width: DESIGN_WIDTH,
          height: DESIGN_HEIGHT,
          transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
        }}
      >
        <div
          className="app-shell app-shell--sticky"
          onPointerMove={bumpChrome}
          onPointerDown={bumpChrome}
        >
      <div className="drag-strip" title="Arrastrar DayFlow" />

      <div
        className={`chrome-float${chromeShown ? " chrome-float--visible" : ""}`}
        onPointerEnter={() => {
          setChromeVisible(true);
          if (hideTimer.current) window.clearTimeout(hideTimer.current);
        }}
        onPointerLeave={() => {
          if (!panelOpen) bumpChrome();
        }}
      >
        <div className="chrome-bar" style={{ ["--wails-draggable" as string]: "no-drag" }}>
          <button
            type="button"
            className={`fibron-btn${drawMode ? " active" : ""}${panelOpen ? " open" : ""}`}
            onClick={togglePanel}
            title="Herramientas y opciones"
            aria-expanded={panelOpen}
          >
            <span className="fibron-swatch" style={{ background: markerColor }} />
            {toolLabel}
            <span className="fibron-caret">{panelOpen ? "▴" : "▾"}</span>
          </button>

          <button
            type="button"
            className={drawMode ? "active tool-btn" : "tool-btn"}
            onClick={() => {
              if (drawMode) setDrawMode(false);
              else enableDraw(drawTool);
            }}
            title={drawMode ? "Dejar de dibujar" : "Empezar a dibujar"}
          >
            {drawMode ? "ON" : "OFF"}
          </button>

          <span
            className="chrome-status"
            role="status"
            title="Estado del guardado y de las acciones"
          >
            {status}
          </span>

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
        </div>

        {panelOpen && (
          <div className="chrome-panel" style={{ ["--wails-draggable" as string]: "no-drag" }}>
            <div className="panel-row">
              <span className="panel-label">Herramienta</span>
              <div className="seg seg--tools">
                <button
                  type="button"
                  className={drawTool === "marker" && drawMode ? "active" : ""}
                  onClick={() => enableDraw("marker")}
                  title="Fibrón: remarcar refuerza el trazo (hasta 6)"
                >
                  Fibrón
                </button>
                <button
                  type="button"
                  className={drawTool === "pencil" && drawMode ? "active" : ""}
                  onClick={() => enableDraw("pencil")}
                  title="Lápiz: trazo fino para anotar"
                >
                  Lápiz
                </button>
                <button
                  type="button"
                  className={drawTool === "eraser" && drawMode ? "active" : ""}
                  onClick={() => enableDraw("eraser")}
                  title="Borrador: borra los trazos que toca"
                >
                  Borrador
                </button>
              </div>
            </div>

            <div className="panel-row">
              <span className="panel-label">Color</span>
              <div className="swatch-row">
                {MARKER_SWATCHES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`swatch${settings.markerColor === s.id ? " selected" : ""}`}
                    style={{ background: s.id }}
                    title={s.label}
                    aria-label={s.label}
                    onClick={() => void persistSettings({ ...settings, markerColor: s.id })}
                  />
                ))}
              </div>
            </div>

            <div className="panel-row">
              <span className="panel-label">Vista</span>
              <div className="seg">
                <button
                  type="button"
                  className={view === "week" ? "active" : ""}
                  onClick={() => setViewAndPersist("week")}
                  title="Pizarra semanal: días, metas y notas"
                >
                  Semana
                </button>
                <button
                  type="button"
                  className={view === "month" ? "active" : ""}
                  onClick={() => setViewAndPersist("month")}
                  title="Almanaque del mes y notas en el margen"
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
                themes={themes}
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
                Cómo se usa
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
                disabled={view !== "week"}
              >
                Adjuntar plan de la semana…
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={doUndo}
                title="Ctrl+Z — solo trazos y limpiar (el texto usa deshacer del campo)"
              >
                Deshacer
              </button>
              <button
                type="button"
                className="action-btn"
                onClick={doRedo}
                title="Ctrl+Y — solo trazos y limpiar"
              >
                Rehacer
              </button>
              <button
                type="button"
                className="action-btn action-btn--danger"
                onClick={clearBoard}
                title="Borra textos y trazos de esta vista; pide confirmación"
              >
                Limpiar todo
              </button>
            </div>
          </div>
        )}
      </div>

      <main className="stage">
        <div className="board-frame">
          {view === "week" ? (
            <WeeklyBoard
              plan={week}
              theme={theme}
              autoCapitalize={settings.autoCapitalize !== false}
              onChange={(p) => commitWeek(p, false) /* texto: undo nativo del input */}
            />
          ) : (
            <MonthAlmanac
              plan={month}
              autoCapitalize={settings.autoCapitalize !== false}
              onChange={(p) => commitMonth(p, false)}
            />
          )}
          <MarkerCanvas
            strokes={view === "week" ? week.strokes : month.strokes}
            color={markerColor}
            tool={drawTool}
            drawingEnabled={drawMode}
            onStrokeStart={playCap}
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
        </div>
      </div>
      <ResizeGrip onResizeEnd={persistWindowSize} />
      <HelpGuide open={helpOpen} onClose={closeHelp} />
    </div>
  );
}
