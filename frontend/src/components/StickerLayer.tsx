import { useEffect, useState } from "react";
import type { Sticker } from "../types";
import { stickerDataUrl } from "../api";

type Props = {
  stickers: Sticker[];
  onChange: (stickers: Sticker[]) => void;
};

export function StickerLayer({ stickers, onChange }: Props) {
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const next: Record<string, string> = {};
      for (const s of stickers) {
        if (s.src.startsWith("data:")) {
          next[s.id] = s.src;
          continue;
        }
        try {
          next[s.id] = await stickerDataUrl(s.src);
        } catch {
          next[s.id] = "";
        }
      }
      if (!cancelled) setUrls(next);
    })();
    return () => {
      cancelled = true;
    };
  }, [stickers]);

  return (
    <div className="sticker-layer" aria-hidden={stickers.length === 0}>
      {stickers.map((s) => (
        <img
          key={s.id}
          className="sticker"
          src={urls[s.id] || ""}
          alt=""
          draggable
          style={{
            left: `${s.x * 100}%`,
            top: `${s.y * 100}%`,
            transform: `translate(-50%, -50%) scale(${s.scale || 1})`,
          }}
          onDragEnd={(e) => {
            const box = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
            const x = (e.clientX - box.left) / box.width;
            const y = (e.clientY - box.top) / box.height;
            onChange(stickers.map((item) => (item.id === s.id ? { ...item, x, y } : item)));
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            onChange(stickers.filter((item) => item.id !== s.id));
          }}
        />
      ))}
    </div>
  );
}
