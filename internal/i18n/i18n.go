package i18n

import (
	"os"
	"strings"
)

const UILangAuto = "auto"

func DetectOSLanguage() string {
	for _, key := range []string{"LANGUAGE", "LC_ALL", "LC_MESSAGES", "LANG"} {
		if code := localeToUI(os.Getenv(key)); code != "" {
			return code
		}
	}
	if code := detectOSLanguagePlatform(); code != "" {
		return code
	}
	return "en"
}

func NormalizeUIPref(lang string) string {
	switch strings.ToLower(strings.TrimSpace(lang)) {
	case "es", "es-es", "es_es", "es-ar", "es_ar", "spanish", "español":
		return "es"
	case "en", "en-us", "en_us", "english":
		return "en"
	default:
		return UILangAuto
	}
}

func ResolveUILang(pref string) string {
	switch NormalizeUIPref(pref) {
	case "es":
		return "es"
	case "en":
		return "en"
	default:
		return DetectOSLanguage()
	}
}

func localeToUI(raw string) string {
	raw = strings.TrimSpace(raw)
	if raw == "" || raw == "C" || raw == "POSIX" {
		return ""
	}
	first := raw
	if i := strings.IndexAny(raw, ":;"); i >= 0 {
		first = raw[:i]
	}
	first = strings.ToLower(first)
	if i := strings.IndexAny(first, "._@"); i >= 0 {
		first = first[:i]
	}
	switch first {
	case "es", "spa", "spanish":
		return "es"
	case "en", "eng", "english":
		return "en"
	default:
		return ""
	}
}

func TrayShow(lang string) string {
	if ResolveUILang(lang) == "es" {
		return "Mostrar"
	}
	return "Show"
}

func TrayHide(lang string) string {
	if ResolveUILang(lang) == "es" {
		return "Ocultar"
	}
	return "Hide"
}

func TrayQuit(lang string) string {
	if ResolveUILang(lang) == "es" {
		return "Salir"
	}
	return "Quit"
}

func TrayTooltip(lang string) string {
	if ResolveUILang(lang) == "es" {
		return "DayFlow — clic para mostrar la pizarra"
	}
	return "DayFlow — click to show the board"
}
