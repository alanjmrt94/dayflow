import {
  CatFace,
  CactusPot,
  DogFace,
  GoGopher,
  LlamaHead,
  MonsteraLeaf,
  RainbowCloud,
  UnicornHead,
  YarnBall,
} from "../themes/HeaderMascots";

type Props = { themeId: string };

const CAT_FILLS = ["#fff", "#2a2a2a", "#fff", "#c8c8c8", "#fff", "#3a3a3a", "#fff", "#f5f0e8"];
const DOG_FILLS = ["#f0c8a0", "#b8d4e8", "#c8c8c8", "#a8d4a0", "#f0b0c0", "#fffaf0", "#f0e080"];
const LLAMA_BG = ["#f5a0b8", "#9fd4f0", "#b8e08a", "#f0c070", "#f5a0b8", "#9fd4f0", "#b8e08a"];
const CACTUS_POTS = ["#c4a574", "#e8c8a0", "#d0a878", "#b8956a", "#e0b888", "#c4a574", "#d8b890"];
const GOPHER_SHIRTS = ["#fff", "#ce3262", "#00add8", "#f6e27a", "#fff", "#7dd3e8"];

export function ThemeDecor({ themeId }: Props) {
  switch (themeId) {
    case "cats":
      return (
        <div className="decor-row decor-cats" aria-hidden>
          {CAT_FILLS.map((fill, i) => (
            <CatFace
              key={i}
              className="decor-icon decor-icon--lg"
              fill={fill}
              stroke={fill === "#2a2a2a" || fill === "#3a3a3a" ? "#111" : "#2a2a2a"}
              variant={i}
            />
          ))}
          <YarnBall className="decor-icon decor-yarn" />
          <CatFace className="decor-icon decor-icon--hero" fill="#7ec8a0" stroke="#2a4a30" variant={2} />
        </div>
      );

    case "cacti":
      return (
        <div className="decor-band decor-band--pink" aria-hidden>
          {CACTUS_POTS.map((pot, i) => (
            <CactusPot
              key={i}
              className="decor-icon decor-icon--lg"
              pot={pot}
              plant={i % 2 === 0 ? "#5aaa5a" : "#6bbf6b"}
              kind={i}
            />
          ))}
        </div>
      );

    case "llamas":
      return (
        <div className="decor-row decor-llamas" aria-hidden>
          {LLAMA_BG.map((bg, i) => (
            <LlamaHead key={i} className="decor-llama" bg={bg} accessory={i % 6} />
          ))}
        </div>
      );

    case "dogs":
      return (
        <div className="decor-row decor-dogs" aria-hidden>
          {DOG_FILLS.map((fill, i) => (
            <DogFace key={i} className="decor-icon decor-icon--lg" fill={fill} />
          ))}
          <div className="speech-bubble">HOLA PICHICHOS</div>
        </div>
      );

    case "botanical":
      return (
        <div className="decor-botanical" aria-hidden>
          <MonsteraLeaf className="leaf leaf-tl" />
          <MonsteraLeaf className="leaf leaf-tr" flip />
        </div>
      );

    case "unicorn":
      return (
        <div className="decor-row decor-unicorn" aria-hidden>
          <RainbowCloud className="decor-icon decor-icon--wide" />
          <UnicornHead className="decor-icon decor-icon--hero" />
          <span className="sparkle" />
          <span className="sparkle sparkle--2" />
        </div>
      );

    case "gopher":
      return (
        <div className="decor-row decor-gopher" aria-hidden>
          {GOPHER_SHIRTS.map((shirt, i) => (
            <GoGopher key={i} className="decor-gopher-icon" shirt={shirt} pose={i % 3} />
          ))}
          <div className="gopher-badge">
            <span className="gopher-mark">Go</span>
            <span>DayFlow</span>
          </div>
        </div>
      );

    case "minimal":
      return (
        <div className="decor-row decor-minimal" aria-hidden>
          <svg viewBox="0 0 120 20" className="decor-minimal-line">
            <circle cx="10" cy="10" r="3" fill="#e878a8" />
            <circle cx="28" cy="10" r="3" fill="#7ec8e0" />
            <circle cx="46" cy="10" r="3" fill="#f0c870" />
            <path d="M60 10h50" stroke="#d0c8d0" strokeWidth="1.5" strokeDasharray="3 4" />
          </svg>
        </div>
      );

    default:
      return null;
  }
}
