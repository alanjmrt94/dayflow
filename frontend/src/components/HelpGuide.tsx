import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function HelpGuide({ open, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lastFocus.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="help-overlay" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div className="help-card">
        <h2 id="help-title">Cómo se usa</h2>
        <p>
          Escribí en cualquier renglón. Enter baja de línea y Tab pasa al día o al ítem
          siguiente. El fibrón se prende con ON, arriba a la derecha. En el panel
          también están el marcador de pizarra, el lápiz y el borrador. Si el menú
          está abierto, un clic en la pizarra lo cierra y ya podés trazar. Si
          volvés a pasar el fibrón por el mismo lugar, solo se oscurece esa parte.
          El click derecho borra lo que tocás, según la herramienta; sobre un
          renglón abre el menú de copiar y pegar.
        </p>
        <p>
          DayFlow guarda solo. En la app de escritorio, la × manda la ventana a la
          bandeja; un clic en el icono la vuelve a abrir. En el navegador no hay bandeja:
          los datos quedan en este dispositivo.
        </p>
        <p>
          En el teléfono la vista es por día o por sección. Tocá un renglón y
          escribí con el teclado del sistema. Prendé ON para dibujar con el dedo.
          El menú se adapta; en la computadora el tablero semanal se ve completo.
        </p>

        <h3>Importar la semana</h3>
        <p>
          En vista Semana, abrí el panel y tocá «Adjuntar plan de la semana…». Sirve un
          .csv o .xlsx con columnas lunes a domingo, importante, de esta semana, metas,
          cumpleaños y compras. Pisa el texto de esta semana y deja los trazos. En el
          navegador se importa CSV; el XLSX queda para la app de escritorio.
        </p>

        <h3>Atajos</h3>
        <ul>
          <li>Ctrl+Z / Ctrl+Y en un renglón: deshacer o rehacer el texto</li>
          <li>Ctrl+Z / Ctrl+Y fuera de un renglón: trazos y limpiar</li>
          <li>Ctrl+1 / Ctrl+2: vista Semana o Mes</li>
          <li>Ctrl+← / Ctrl+→: semana o mes anterior / siguiente</li>
          <li>Ctrl+,: abrir o cerrar el panel</li>
          <li>Ctrl+I: adjuntar plan de la semana</li>
          <li>Ctrl+S: guardar ahora</li>
          <li>F1: esta guía · Escape: cerrar guía, panel o fibrón</li>
          <li>Cerrar: a la bandeja; Salir está en el menú del icono</li>
        </ul>

        <button
          ref={closeRef}
          type="button"
          className="help-close"
          onClick={onClose}
          title="Cerrar esta guía"
        >
          Listo
        </button>
      </div>
    </div>
  );
}
