import { useEffect, useRef } from "react";
import { t } from "../i18n";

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
        <h2 id="help-title">{t("helpTitle")}</h2>
        <p>{t("helpBody1")}</p>
        <p>{t("helpBody2")}</p>
        <p>{t("helpBody3")}</p>

        <h3>{t("helpImport")}</h3>
        <p>{t("helpImportBody")}</p>
        <h3>{t("helpTemplates")}</h3>
        <p>{t("helpTemplatesBody")}</p>
        <h3>{t("helpMonthImport")}</h3>
        <p>{t("helpMonthImportBody")}</p>

        <h3>{t("helpShortcuts")}</h3>
        <ul>
          <li>{t("helpShortcutText")}</li>
          <li>{t("helpShortcutStrokes")}</li>
          <li>{t("helpShortcutView")}</li>
          <li>{t("helpShortcutNav")}</li>
          <li>{t("helpShortcutPanel")}</li>
          <li>{t("helpShortcutImport")}</li>
          <li>{t("helpShortcutSave")}</li>
          <li>{t("helpShortcutGuide")}</li>
          <li>{t("helpShortcutClose")}</li>
        </ul>

        <button
          ref={closeRef}
          type="button"
          className="help-close"
          onClick={onClose}
          title={t("helpClose")}
        >
          {t("done")}
        </button>
      </div>
    </div>
  );
}
