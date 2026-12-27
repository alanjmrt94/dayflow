//go:build windows

package trayicon

import (
	"os"
	"path/filepath"
	"syscall"
	"testing"
	"unsafe"
)

func TestWindowsLoadImageFromTrayICO(t *testing.T) {
	path := filepath.Join(t.TempDir(), "tray.ico")
	if err := os.WriteFile(path, Data, 0o644); err != nil {
		t.Fatal(err)
	}

	user32 := syscall.NewLazyDLL("user32.dll")
	loadImage := user32.NewProc("LoadImageW")
	pathPtr, err := syscall.UTF16PtrFromString(path)
	if err != nil {
		t.Fatal(err)
	}

	const imageIcon = 1
	const lrLoadFromFile = 0x00000010
	const lrDefaultSize = 0x00000040

	handle, _, callErr := loadImage.Call(
		0,
		uintptr(unsafe.Pointer(pathPtr)),
		imageIcon,
		0,
		0,
		lrLoadFromFile|lrDefaultSize,
	)
	if handle == 0 {
		t.Fatalf("LoadImage no pudo cargar el ICO de bandeja: %v", callErr)
	}
}
