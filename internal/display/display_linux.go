//go:build linux

package display

import (
	"bufio"
	"fmt"
	"os"
	"strings"
	"syscall"
)

// El driver Intel iHD escribe esto directo a stderr; LIBVA_MESSAGING_LEVEL no lo tapa.
const mediaNoiseMarker = "DRM_IOCTL_VERSION, unsupported drm device"

// Mantener vivos los fds del filtro: si el GC cierra el pipe, WebKit se bloquea.
var (
	stderrOrig  *os.File
	stderrPipeR *os.File
	stderrPipeW *os.File
)

// Configure prepara GDK, workarounds de WebKit y el filtro de stderr antes del webview.
func Configure() {
	ConfigureBackend()
	applyWebkitSafe()
	silenceMediaDriverNoise()
}

// ConfigureBackend sets GDK_BACKEND before the Wails/GTK webview starts.
//
// On GNOME Wayland, inherited GDK_BACKEND=wayland (from Cursor/VS Code) makes
// gdk_wayland_window_set_dbus_properties_libgtk_only assert. Prefer XWayland
// (x11) for frameless windows.
//
// Overrides:
//  1. DAYFLOW_GDK_BACKEND=x11|wayland
//  2. DAYFLOW_WAYLAND=1
//  3. DAYFLOW_X11=1
func ConfigureBackend() {
	inherited := os.Getenv("GDK_BACKEND")
	server := detectServer()

	if v := strings.TrimSpace(os.Getenv("DAYFLOW_GDK_BACKEND")); v != "" {
		_ = os.Setenv("GDK_BACKEND", v)
		logChoice(server, v, "DAYFLOW_GDK_BACKEND", inherited)
		return
	}
	if os.Getenv("DAYFLOW_WAYLAND") == "1" {
		_ = os.Setenv("GDK_BACKEND", "wayland")
		logChoice(server, "wayland", "DAYFLOW_WAYLAND=1", inherited)
		return
	}
	if os.Getenv("DAYFLOW_X11") == "1" {
		_ = os.Setenv("GDK_BACKEND", "x11")
		logChoice(server, "x11", "DAYFLOW_X11=1", inherited)
		return
	}

	switch server {
	case "wayland":
		_ = os.Setenv("GDK_BACKEND", "x11")
		logChoice(server, "x11", "XWayland / frameless", inherited)
	case "x11":
		if inherited == "" {
			_ = os.Setenv("GDK_BACKEND", "x11")
		}
		logChoice(server, os.Getenv("GDK_BACKEND"), "sesión X11", inherited)
	default:
		if os.Getenv("DISPLAY") != "" {
			_ = os.Setenv("GDK_BACKEND", "x11")
			logChoice(server, "x11", "DISPLAY presente", inherited)
		}
	}
}

func detectServer() string {
	switch strings.ToLower(strings.TrimSpace(os.Getenv("XDG_SESSION_TYPE"))) {
	case "wayland":
		return "wayland"
	case "x11":
		return "x11"
	}
	if os.Getenv("WAYLAND_DISPLAY") != "" {
		return "wayland"
	}
	if os.Getenv("DISPLAY") != "" {
		return "x11"
	}
	return "unknown"
}

func logChoice(server, backend, reason, inherited string) {
	if inherited == "" {
		fmt.Fprintf(os.Stderr, "dayflow: sesión=%s → GDK_BACKEND=%s (%s)\n", server, backend, reason)
		return
	}
	fmt.Fprintf(os.Stderr, "dayflow: sesión=%s → GDK_BACKEND=%s (%s; heredado era %q)\n",
		server, backend, reason, inherited)
}

// applyWebkitSafe activa el workaround de Ubuntu si DAYFLOW_WEBKIT_SAFE=1.
// No pisa WEBKIT_DISABLE_DMABUF_RENDERER si el usuario ya lo definió.
func applyWebkitSafe() {
	if os.Getenv("DAYFLOW_WEBKIT_SAFE") != "1" {
		return
	}
	if strings.TrimSpace(os.Getenv("WEBKIT_DISABLE_DMABUF_RENDERER")) != "" {
		return
	}
	_ = os.Setenv("WEBKIT_DISABLE_DMABUF_RENDERER", "1")
}

// silenceMediaDriverNoise oculta los avisos DRM del driver de medios, salvo DAYFLOW_VERBOSE=1.
func silenceMediaDriverNoise() {
	if os.Getenv("DAYFLOW_VERBOSE") == "1" {
		return
	}
	if stderrPipeW != nil {
		return
	}

	origFD, err := syscall.Dup(syscall.Stderr)
	if err != nil {
		return
	}
	syscall.CloseOnExec(origFD)

	r, w, err := os.Pipe()
	if err != nil {
		_ = syscall.Close(origFD)
		return
	}
	if err := syscall.Dup2(int(w.Fd()), syscall.Stderr); err != nil {
		_ = r.Close()
		_ = w.Close()
		_ = syscall.Close(origFD)
		return
	}

	stderrOrig = os.NewFile(uintptr(origFD), "stderr-orig")
	stderrPipeR = r
	stderrPipeW = w
	os.Stderr = w
	go copyFilteredStderr(r, stderrOrig)
}

func copyFilteredStderr(r, orig *os.File) {
	reader := bufio.NewReader(r)
	for {
		line, err := reader.ReadString('\n')
		if line != "" && !dropMediaNoise(line) {
			_, _ = orig.WriteString(line)
		}
		if err != nil {
			return
		}
	}
}

func dropMediaNoise(line string) bool {
	return strings.Contains(line, mediaNoiseMarker)
}
