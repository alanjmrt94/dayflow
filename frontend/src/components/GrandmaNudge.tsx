import grandmaKnitting from "../assets/themes/grandma-knitting.jpg";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function GrandmaNudge({ open, onClose }: Props) {
  if (!open) return null;
  return (
    <div className="grandma-nudge" role="dialog" aria-modal="true" aria-labelledby="grandma-nudge-text">
      <button type="button" className="grandma-nudge-card" onClick={onClose}>
        <img src={grandmaKnitting} alt="Una abuelita tejiendo" />
        <p id="grandma-nudge-text">La abuela usa lápiz y papel, deberías apagar la pantalla.</p>
      </button>
    </div>
  );
}
