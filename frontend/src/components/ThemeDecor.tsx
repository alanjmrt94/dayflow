import cactiHeader from "../assets/themes/cacti-header.png";
import cactiJar from "../assets/themes/cacti-jar.png";
import catsHeader from "../assets/themes/cats-header.png";
import catsSit from "../assets/themes/cats-sit.png";
import cats2Header from "../assets/themes/cats2-header.png";
import cats2Sit from "../assets/themes/cats2-sit.png";
import dogsHeader from "../assets/themes/dogs-header.png";
import dogsPup from "../assets/themes/dogs-pup.png";
import dogs2Header from "../assets/themes/dogs2-header.png";
import dogs2Pup from "../assets/themes/dogs2-pup.png";
import gopherHeader from "../assets/themes/gopher-header.png";
import llamasHeader from "../assets/themes/llamas-header.png";
import botanicalLeft from "../assets/themes/botanical-left.png";
import botanicalRight from "../assets/themes/botanical-right.png";
import unicornHero from "../assets/themes/unicorn-hero.png";
import unicornRainbow from "../assets/themes/unicorn-rainbow.png";
import unicornStickers from "../assets/themes/unicorn-stickers.png";

type Props = { themeId: string };

export function themeCornerArt(themeId: string): string | null {
  switch (themeId) {
    case "cats":
      return catsSit;
    case "cats2":
      return cats2Sit;
    case "dogs":
      return dogsPup;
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
      return <img className="decor-strip decor-strip--cats" src={catsHeader} alt="" />;

    case "cats2":
      return <img className="decor-strip decor-strip--cats2" src={cats2Header} alt="" />;

    case "cacti":
      return <img className="decor-strip decor-strip--cacti" src={cactiHeader} alt="" />;

    case "llamas":
      return <img className="decor-strip decor-strip--llamas" src={llamasHeader} alt="" />;

    case "dogs":
      return <img className="decor-strip decor-strip--dogs" src={dogsHeader} alt="" />;

    case "dogs2":
      return <img className="decor-strip decor-strip--dogs2" src={dogs2Header} alt="" />;

    case "botanical":
      return (
        <div className="decor-botanical" aria-hidden>
          <img className="leaf leaf-tl" src={botanicalLeft} alt="" />
          <img className="leaf leaf-tr" src={botanicalRight} alt="" />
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
