package app

import (
	"log"
	"time"

	"github.com/alanjmrt94/dayflow/internal/i18n"
	"github.com/alanjmrt94/dayflow/internal/trayicon"
	"github.com/energye/systray"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

const frontendFlushWait = 1500 * time.Millisecond

// requestFrontendFlush pide a la UI que persista y espera dayflow:flushed.
func (a *App) requestFrontendFlush() {
	if a.ctx == nil {
		return
	}
	a.flushMu.Lock()
	defer a.flushMu.Unlock()
	select {
	case <-a.flushDone:
	default:
	}
	runtime.EventsEmit(a.ctx, "dayflow:flush")
	select {
	case <-a.flushDone:
	case <-time.After(frontendFlushWait):
	}
}

func (a *App) startTray() {
	start, end := systray.RunWithExternalLoop(a.onTrayReady, nil)
	a.trayEnd = end
	go func() {
		defer func() {
			if r := recover(); r != nil {
				log.Printf("dayflow: tray panic: %v", r)
			}
		}()
		start()
	}()
}

func (a *App) stopTray() {
	if a.trayEnd == nil {
		return
	}
	end := a.trayEnd
	a.trayEnd = nil
	end()
}

func (a *App) onTrayReady() {
	systray.SetIcon(trayicon.Data)
	systray.SetTitle("DayFlow")
	lang := "auto"
	if settings, err := a.store.LoadSettings(); err == nil {
		lang = settings.UILanguage
	}
	systray.SetTooltip(i18n.TrayTooltip(lang))

	systray.SetOnClick(func(_ systray.IMenu) {
		a.ShowWindow()
	})
	systray.SetOnDClick(func(_ systray.IMenu) {
		a.ShowWindow()
	})

	mShow := systray.AddMenuItem(i18n.TrayShow(lang), "DayFlow")
	mShow.Click(func() { a.ShowWindow() })

	mHide := systray.AddMenuItem(i18n.TrayHide(lang), "DayFlow")
	mHide.Click(func() { a.HideToTray() })

	systray.AddSeparator()

	mQuit := systray.AddMenuItem(i18n.TrayQuit(lang), "DayFlow")
	mQuit.Click(func() { a.QuitApp() })
}

// HideToTray hides the main window; the process keeps running with a tray icon.
func (a *App) HideToTray() {
	if a.ctx == nil {
		return
	}
	a.requestFrontendFlush()
	runtime.WindowHide(a.ctx)
}

// ShowWindow shows and focuses the main window.
func (a *App) ShowWindow() {
	if a.ctx == nil {
		return
	}
	runtime.WindowShow(a.ctx)
	runtime.WindowUnminimise(a.ctx)
}

// QuitApp exits the process (tray menu “Salir”).
func (a *App) QuitApp() {
	a.requestFrontendFlush()
	a.quitting = true
	if a.ctx != nil {
		runtime.Quit(a.ctx)
	}
}

// BeforeClose hides to tray instead of quitting (WM close / Alt+F4).
// Returns false when QuitApp requested a real exit.
func (a *App) BeforeClose() (prevent bool) {
	a.requestFrontendFlush()
	if a.quitting {
		return false
	}
	a.HideToTray()
	return true
}
