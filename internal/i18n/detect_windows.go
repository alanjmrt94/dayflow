//go:build windows

package i18n

import "golang.org/x/sys/windows"

func detectOSLanguagePlatform() string {
	langs, err := windows.GetUserPreferredUILanguages(windows.MUI_LANGUAGE_NAME)
	if err != nil {
		return ""
	}
	for _, lang := range langs {
		if code := localeToUI(lang); code != "" {
			return code
		}
	}
	return ""
}
