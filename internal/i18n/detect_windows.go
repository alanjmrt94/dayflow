//go:build windows

package i18n

import "golang.org/x/sys/windows"

func detectOSLanguagePlatform() string {
	id := windows.GetUserDefaultUILanguage()
	switch id & 0x3ff {
	case 0x0a:
		return "es"
	case 0x09:
		return "en"
	default:
		return ""
	}
}
