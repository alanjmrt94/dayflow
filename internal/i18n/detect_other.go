//go:build !windows

package i18n

import (
	"os"
	"strings"
)

func detectOSLanguagePlatform() string {
	data, err := os.ReadFile("/etc/default/locale")
	if err != nil {
		return ""
	}
	for _, line := range strings.Split(string(data), "\n") {
		if strings.HasPrefix(line, "LANG=") {
			return localeToUI(strings.Trim(strings.TrimPrefix(line, "LANG="), `"`))
		}
	}
	return ""
}
