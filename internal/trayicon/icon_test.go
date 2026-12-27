package trayicon

import (
	"bytes"
	"runtime"
	"testing"
)

func TestEmbeddedIconFormat(t *testing.T) {
	if len(Data) < 8 {
		t.Fatalf("icono embebido vacío o demasiado corto: %d bytes", len(Data))
	}

	pngMagic := []byte{0x89, 'P', 'N', 'G', '\r', '\n', 0x1a, '\n'}
	icoMagic := []byte{0x00, 0x00, 0x01, 0x00}

	if runtime.GOOS == "windows" {
		if !bytes.HasPrefix(Data, icoMagic) {
			t.Fatalf("en Windows la bandeja necesita ICO, magic=%x", Data[:4])
		}
		return
	}

	if !bytes.HasPrefix(Data, pngMagic) {
		t.Fatalf("fuera de Windows la bandeja usa PNG, magic=%x", Data[:8])
	}
}
