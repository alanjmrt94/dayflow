import {
  CatFace,
  DogFace,
  MonsteraLeaf,
  YarnBall,
} from "../themes/HeaderMascots";
import cactiHeader from "../assets/themes/cacti-header.png";
import cactiJar from "../assets/themes/cacti-jar.png";
import cats2Header from "../assets/themes/cats2-header.png";
import cats2Sit from "../assets/themes/cats2-sit.png";
import dogs2Header from "../assets/themes/dogs2-header.png";
import dogs2Pup from "../assets/themes/dogs2-pup.png";
import gopherHeader from "../assets/themes/gopher-header.png";
import llamasHeader from "../assets/themes/llamas-header.png";
import unicornHero from "../assets/themes/unicorn-hero.png";
import unicornRainbow from "../assets/themes/unicorn-rainbow.png";
import unicornStickers from "../assets/themes/unicorn-stickers.png";

type Props = { themeId: string };

const CAT_FILLS = ["#fff", "#2a2a2a", "#fff", "#f0a050", "#f3e0c0", "#f4efe6", "#fff", "#c8c8c8"];
const DOG_FILLS = ["#f0c8a0", "#b8d4e8", "#c8c8c8", "#a8d4a0", "#f0b0c0", "#fffaf0", "#f0e080"];

export function themeCornerArt(themeId: string): string | null {
  switch (themeId) {
    case "cats2":
      return cats2Sit;
    case "dogs2":
      return dogs2Pup;
    case "cacti":
      return cactiJar;
    case "unicorn":
      return unicornStickers;
    default:
      return null;
  }
}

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
              stroke={fill === "#2a2a2a" ? "#d8d8d8" : "#2a2a2a"}
              variant={i}
            />
          ))}
          <YarnBall className="decor-icon decor-yarn" />
          <CatFace className="decor-icon decor-icon--hero" fill="#3f9a62" stroke="#1e4a30" variant={2} />
        </div>
      );

    case "cats2":
      return <img className="decor-strip decor-strip--cats2" src={cats2Header} alt="" />;

    case "cacti":
      return <img className="decor-strip decor-strip--cacti" src={cactiHeader} alt="" />;

    case "llamas":
      return <img className="decor-strip decor-strip--llamas" src={llamasHeader} alt="" />;

    case "dogs":
      return (
        <div className="decor-row decor-dogs" aria-hidden>
          {DOG_FILLS.map((fill, i) => (
            <DogFace key={i} className="decor-icon decor-icon--lg" fill={fill} />
          ))}
          <div className="speech-bubble">HOLA PICHICHOS</div>
        </div>
      );

    case "dogs2":
      return <img className="decor-strip decor-strip--dogs2" src={dogs2Header} alt="" />;

    case "botanical":
      return (
        <div className="decor-botanical" aria-hidden>
          <MonsteraLeaf className="leaf leaf-tl" />
          <MonsteraLeaf className="leaf leaf-tr" flip />
        </div>
      );

    case "unicorn":
      return (
        <div className="decor-unicorn-ref" aria-hidden>
          <img className="decor-unicorn-rainbow" src={unicornRainbow} alt="" />
          <img className="decor-unicorn-hero" src={unicornHero} alt="" />
        </div>
      );

    case "gopher":
      return <img className="decor-strip decor-strip--gopher" src={gopherHeader} alt="" />;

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
