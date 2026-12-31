package themes

import "testing"

func TestCatalogAndValid(t *testing.T) {
	items := Catalog()
	if len(items) == 0 {
		t.Fatal("catálogo vacío")
	}
	seen := map[string]bool{}
	for _, item := range items {
		if item.ID == "" || item.Name == "" || item.Layout == "" {
			t.Fatalf("tema incompleto: %+v", item)
		}
		if seen[item.ID] {
			t.Fatalf("id duplicado %s", item.ID)
		}
		seen[item.ID] = true
		if !Valid(item.ID) {
			t.Fatalf("Valid(%s)=false", item.ID)
		}
		if LayoutOf(item.ID) != item.Layout {
			t.Fatalf("LayoutOf(%s)=%s want %s", item.ID, LayoutOf(item.ID), item.Layout)
		}
	}
	if Valid("no-existe") {
		t.Fatal("tema inventado no debe ser válido")
	}
	if LayoutOf("no-existe") != "standard" {
		t.Fatal("layout default standard")
	}
}
