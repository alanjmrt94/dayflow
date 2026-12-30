import grandmaKnitting from "../assets/themes/grandma-knitting.jpg";
import { t } from "../i18n";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function GrandmaNudge({ open, onClose }: Props) {
  if (!open) return null;
  return (
    <div className="grandma-nudge" role="dialog" aria-modal="true" aria-labelledby="grandma-nudge-text">
      <button type="button" className="grandma-nudge-card" onClick={onClose}>
        <img src={grandmaKnitting} alt={t("grandmaAlt")} />
        <p id="grandma-nudge-text">{t("grandmaNudge")}</p>
      </button>
    </div>
  );
}
