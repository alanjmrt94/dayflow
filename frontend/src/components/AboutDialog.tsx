import { useEffect, useRef } from "react";
import { t } from "../i18n";
import { openExternal } from "../openExternal";

type Props = {
  open: boolean;
  onClose: () => void;
  grandmaAlmanac: boolean;
  onGrandmaAlmanac: (enabled: boolean) => void;
};

const DISCORD_URL = "https://discord.com/invite/rycbB7FnP5";
const GITHUB_USER = "https://github.com/alanjmrt94";
const GITHUB_REPO = "https://github.com/alanjmrt94/dayflow";

export function AboutDialog({ open, onClose, grandmaAlmanac, onGrandmaAlmanac }: Props) {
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
    <div className="help-overlay" role="dialog" aria-modal="true" aria-labelledby="about-title">
      <div className="help-card about-card">
        <img className="about-icon" src="./dayflow.png" alt="" width={72} height={72} />
        <h2 id="about-title">{t("aboutTitle")}</h2>
        <p className="about-version">
          {t("version")} {__APP_VERSION__}
        </p>
        <p>{t("aboutBody")}</p>
        <p className="about-links">
          <button type="button" className="about-link" onClick={() => void openExternal(GITHUB_REPO)}>
            {t("githubRepo")}
          </button>
          <button type="button" className="about-link" onClick={() => void openExternal(GITHUB_USER)}>
            {t("githubUser")}
          </button>
          <button type="button" className="about-link" onClick={() => void openExternal(DISCORD_URL)}>
            Discord
          </button>
        </p>
        <div className="about-actions">
          <label className="about-classic">
            <input
              type="checkbox"
              checked={grandmaAlmanac}
              onChange={(e) => onGrandmaAlmanac(e.target.checked)}
            />
            {t("grandmaPref")}
          </label>
          <button ref={closeRef} type="button" className="help-close" onClick={onClose} title={t("helpClose")}>
            {t("done")}
          </button>
        </div>
      </div>
    </div>
  );
}
