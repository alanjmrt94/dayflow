//go:build !windows

package trayicon

import _ "embed"

//go:embed trayicon.png
var Data []byte
