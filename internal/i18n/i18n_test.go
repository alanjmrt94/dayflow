package i18n

import "testing"

func TestLocaleToUI(t *testing.T) {
	if localeToUI("es_AR.UTF-8") != "es" {
		t.Fatal("expected es")
	}
	if localeToUI("en_US.UTF-8") != "en" {
		t.Fatal("expected en")
	}
	if localeToUI("C") != "" {
		t.Fatal("C should be skipped")
	}
}

func TestResolveAuto(t *testing.T) {
	t.Setenv("LANGUAGE", "")
	t.Setenv("LC_ALL", "es_AR.UTF-8")
	t.Setenv("LC_MESSAGES", "")
	t.Setenv("LANG", "en_US.UTF-8")
	if ResolveUILang("auto") != "es" {
		t.Fatalf("got %s", ResolveUILang("auto"))
	}
	if ResolveUILang("en") != "en" {
		t.Fatal("override en")
	}
}

func TestTrayEnglish(t *testing.T) {
	if TrayQuit("en") != "Quit" {
		t.Fatalf("got %s", TrayQuit("en"))
	}
}
