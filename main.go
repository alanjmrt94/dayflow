package main

import (
	"context"
	"embed"
	"log"

	"github.com/alanjmrt94/dayflow/internal/app"
	"github.com/alanjmrt94/dayflow/internal/display"
	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/linux"
)

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	display.ConfigureBackend()

	application, err := app.New()
	if err != nil {
		log.Fatal(err)
	}

	err = wails.Run(&options.App{
		Title:             "DayFlow",
		Width:             1180,
		Height:            780,
		MinWidth:          720,
		MinHeight:         480,
		Frameless:         true,
		AlwaysOnTop:       false,
		HideWindowOnClose: true,
		BackgroundColour:  &options.RGBA{R: 250, G: 248, B: 244, A: 255},
		AssetServer: &assetserver.Options{
			Assets: assets,
		},
		OnStartup:  application.Startup,
		OnShutdown: application.Shutdown,
		OnBeforeClose: func(ctx context.Context) (prevent bool) {
			_ = ctx
			return application.BeforeClose()
		},
		Bind: []interface{}{
			application,
		},
		Linux: &linux.Options{
			WebviewGpuPolicy: linux.WebviewGpuPolicyAlways,
		},
	})
	if err != nil {
		log.Fatal(err)
	}
}
