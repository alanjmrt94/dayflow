type Props = {
  open: boolean;
  onClose: () => void;
};

export function HelpGuide({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="help-overlay" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div className="help-card">
        <h2 id="help-title">Cómo se usa</h2>
        <p>
          Escribí en cualquier renglón. Enter baja de línea y Tab pasa al día o al ítem
          siguiente. El fibrón se prende con ON, arriba a la derecha.
        </p>
        <p>
          DayFlow guarda solo. La × manda la ventana a la bandeja; un clic en el icono
          la vuelve a abrir.
        </p>

        <h3>Importar la semana</h3>
        <p>
          En vista Semana, abrí el panel y tocá «Adjuntar plan de la semana…». Sirve un
          .csv o .xlsx con columnas lunes a domingo, importante, de esta semana, metas,
          cumpleaños y compras. Pisa el texto de esta semana y deja los trazos. Solo en
          la app de escritorio.
        </p>

        <h3>Atajos</h3>
        <ul>
          <li>Ctrl+Z / Ctrl+Y en un renglón: deshacer o rehacer el texto</li>
          <li>Deshacer y Rehacer del panel: trazos y limpiar</li>
          <li>Cerrar: a la bandeja; Salir está en el menú del icono</li>
        </ul>

        <button type="button" className="help-close" onClick={onClose} title="Cerrar esta guía">
          Listo
        </button>
      </div>
    </div>
  );
}
