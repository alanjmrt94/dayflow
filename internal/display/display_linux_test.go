//go:build linux

package display

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
	"testing"
	"time"
)

func TestSilenceMediaDriverNoiseProcess(t *testing.T) {
	if os.Getenv("DAYFLOW_FILTER_HELPER") == "1" {
		silenceMediaDriverNoise()
		fmt.Fprintln(os.Stderr, "DRM_IOCTL_VERSION, unsupported drm device by media driver: nvid")
		fmt.Fprintln(os.Stderr, "keep-this-line")
		time.Sleep(150 * time.Millisecond)
		os.Exit(0)
	}

	cmd := exec.Command(os.Args[0], "-test.run=^TestSilenceMediaDriverNoiseProcess$")
	cmd.Env = append(os.Environ(), "DAYFLOW_FILTER_HELPER=1", "DAYFLOW_VERBOSE=")
	out, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("helper: %v\n%s", err, out)
	}
	got := string(out)
	if strings.Contains(got, mediaNoiseMarker) {
		t.Fatalf("el filtro dejó pasar el aviso DRM:\n%s", got)
	}
	if !strings.Contains(got, "keep-this-line") {
		t.Fatalf("el filtro se comió una línea útil:\n%s", got)
	}
}

func TestVerboseKeepsMediaNoiseProcess(t *testing.T) {
	if os.Getenv("DAYFLOW_FILTER_HELPER") == "verbose" {
		silenceMediaDriverNoise()
		fmt.Fprintln(os.Stderr, "DRM_IOCTL_VERSION, unsupported drm device by media driver: nvid")
		time.Sleep(50 * time.Millisecond)
		os.Exit(0)
	}

	cmd := exec.Command(os.Args[0], "-test.run=^TestVerboseKeepsMediaNoiseProcess$")
	cmd.Env = append(os.Environ(), "DAYFLOW_FILTER_HELPER=verbose", "DAYFLOW_VERBOSE=1")
	out, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("helper: %v\n%s", err, out)
	}
	if !strings.Contains(string(out), mediaNoiseMarker) {
		t.Fatalf("DAYFLOW_VERBOSE=1 debía mostrar el aviso DRM:\n%s", out)
	}
}

func TestDropMediaNoise(t *testing.T) {
	t.Parallel()

	drop := []string{
		"DRM_IOCTL_VERSION, unsupported drm device by media driver: nvid\n",
		"DRM_IOCTL_VERSION, unsupported drm device by media driver: nvidia",
	}
	for _, line := range drop {
		if !dropMediaNoise(line) {
			t.Errorf("quería silenciar %q", line)
		}
	}

	keep := []string{
		"dayflow: sesión=wayland → GDK_BACKEND=x11 (XWayland / frameless)\n",
		"Overriding existing handler for signal 10. Set JSC_SIGNAL_FOR_GC if you want WebKit to use a different signal\n",
		"libva error: /usr/lib/x86_64-linux-gnu/dri/iHD_drv_video.so init failed\n",
		"",
	}
	for _, line := range keep {
		if dropMediaNoise(line) {
			t.Errorf("no debía silenciar %q", line)
		}
	}
}

func TestCopyFilteredStderr(t *testing.T) {
	t.Parallel()

	inR, inW, err := os.Pipe()
	if err != nil {
		t.Fatal(err)
	}
	outR, outW, err := os.Pipe()
	if err != nil {
		t.Fatal(err)
	}

	done := make(chan struct{})
	go func() {
		copyFilteredStderr(inR, outW)
		_ = outW.Close()
		close(done)
	}()

	_, _ = inW.WriteString("keep-before\n")
	_, _ = inW.WriteString("DRM_IOCTL_VERSION, unsupported drm device by media driver: nvid\n")
	_, _ = inW.WriteString("keep-after\n")
	_ = inW.Close()
	<-done

	buf := make([]byte, 256)
	n, _ := outR.Read(buf)
	got := string(buf[:n])
	want := "keep-before\nkeep-after\n"
	if got != want {
		t.Fatalf("stderr filtrado = %q, want %q", got, want)
	}
}

func TestApplyWebkitSafe(t *testing.T) {
	t.Setenv("DAYFLOW_WEBKIT_SAFE", "")
	t.Setenv("WEBKIT_DISABLE_DMABUF_RENDERER", "")
	applyWebkitSafe()
	if got := os.Getenv("WEBKIT_DISABLE_DMABUF_RENDERER"); got != "" {
		t.Fatalf("sin DAYFLOW_WEBKIT_SAFE no debía tocar DMABUF, quedó %q", got)
	}

	t.Setenv("DAYFLOW_WEBKIT_SAFE", "1")
	t.Setenv("WEBKIT_DISABLE_DMABUF_RENDERER", "")
	applyWebkitSafe()
	if got := os.Getenv("WEBKIT_DISABLE_DMABUF_RENDERER"); got != "1" {
		t.Fatalf("DAYFLOW_WEBKIT_SAFE=1 debía setear DMABUF=1, quedó %q", got)
	}

	t.Setenv("DAYFLOW_WEBKIT_SAFE", "1")
	t.Setenv("WEBKIT_DISABLE_DMABUF_RENDERER", "0")
	applyWebkitSafe()
	if got := os.Getenv("WEBKIT_DISABLE_DMABUF_RENDERER"); got != "0" {
		t.Fatalf("no debía pisar WEBKIT_DISABLE_DMABUF_RENDERER=0, quedó %q", got)
	}
}
