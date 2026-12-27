/** SVG mascots for weekly board headers — hand-drawn fridge-board style. */

type IconProps = { className?: string };

function CatWhiskers({ stroke }: { stroke: string }) {
  return (
    <g stroke={stroke} strokeWidth="1" strokeLinecap="round" fill="none">
      <path d="M4 21.5h8M4.5 24.5h7.5M28 21.5h8M28 24.5h7.5" />
    </g>
  );
}

export function CatFace({
  className,
  fill = "#fff",
  stroke = "#2a2a2a",
  variant = 0,
}: IconProps & { fill?: string; stroke?: string; variant?: number }) {
  const look = ((variant % 8) + 8) % 8;
  return (
    <svg viewBox="0 0 40 38" className={className} aria-hidden>
      <path d="M9 16 L11 4 L17 14" fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M23 14 L29 4 L31 16" fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
      <ellipse cx="20" cy="22" rx="13" ry="11" fill={fill} stroke={stroke} strokeWidth="1.4" />

      {look === 3 && (
        <g opacity="0.95">
          <path d="M16 12.5 L18.2 17 L14.2 16.2Z" fill="#c46a28" />
          <path d="M20 12 L21.4 17.2 L18.6 17.2Z" fill="#c46a28" />
          <path d="M24 12.5 L25.8 16.2 L21.8 17Z" fill="#c46a28" />
          <path d="M9.5 20.5h5.2M9.2 23.2h5M25.3 20.5h5.2M25.8 23.2h5" fill="none" stroke="#c46a28" strokeWidth="1.15" strokeLinecap="round" />
        </g>
      )}
      {look === 4 && (
        <g fill="#c4a06a">
          <circle cx="12.5" cy="18" r="1.5" />
          <circle cx="27.2" cy="19.2" r="1.7" />
          <circle cx="16.5" cy="27.5" r="1.3" />
        </g>
      )}
      {look === 5 && (
        <>
          <path d="M9 16 L11 4 L17 14" fill="#3a3a3a" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M23 14 L29 4 L31 16" fill="#3a3a3a" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
          <ellipse cx="20" cy="24.5" rx="7.5" ry="6.2" fill="#fff8f0" />
        </>
      )}
      {look === 6 && (
        <g>
          <path d="M9 16 L11 4 L17 14" fill="#e8a04a" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
          <ellipse cx="12.2" cy="20" rx="4.2" ry="5" fill="#e8a04a" />
          <ellipse cx="27.5" cy="24" rx="4" ry="4.4" fill="#2a2a2a" />
        </g>
      )}
      {look === 7 && (
        <g stroke="#6a6a6a" strokeWidth="1.15" strokeLinecap="round" fill="none">
          <path d="M15 13.5 L16.4 17.5 M20 12.8 L20 17.2 M25 13.5 L23.6 17.5" />
          <path d="M9.4 21h5.2M9.2 23.6h5.4M25.4 21h5.2M25.4 23.6h5.4" />
        </g>
      )}

      {look === 1 ? (
        <>
          <ellipse cx="14" cy="20" rx="2.3" ry="2.7" fill="#3dcc62" />
          <ellipse cx="26" cy="20" rx="2.3" ry="2.7" fill="#3dcc62" />
          <ellipse cx="14" cy="20.2" rx="0.9" ry="1.5" fill="#1a1a1a" />
          <ellipse cx="26" cy="20.2" rx="0.9" ry="1.5" fill="#1a1a1a" />
          <path d="M17.6 23.6 L20 26.8 L22.4 23.6Z" fill="#a33d58" />
        </>
      ) : look === 2 ? (
        <>
          <circle cx="14" cy="20" r="1.6" fill={stroke} />
          <circle cx="26" cy="20" r="1.6" fill={stroke} />
          <path d="M18 24c1.2 1.4 2.8 1.4 4 0" fill="none" stroke={stroke} strokeWidth="1.2" />
          <CatWhiskers stroke={stroke} />
        </>
      ) : look === 5 ? (
        <>
          <ellipse cx="14.2" cy="20.2" rx="1.8" ry="2.1" fill="#5aa0d8" />
          <ellipse cx="25.8" cy="20.2" rx="1.8" ry="2.1" fill="#5aa0d8" />
          <circle cx="14.2" cy="20.4" r="0.8" fill="#1a1a1a" />
          <circle cx="25.8" cy="20.4" r="0.8" fill="#1a1a1a" />
          <path d="M18.6 25.2 L20 26.6 L21.4 25.2Z" fill="#d08090" />
        </>
      ) : look === 6 ? (
        <>
          <circle cx="14" cy="20" r="1.5" fill={stroke} />
          <circle cx="26" cy="20" r="1.5" fill={stroke} />
          <path d="M18.2 24.4c1.1 1.2 2.5 1.2 3.6 0" fill="none" stroke={stroke} strokeWidth="1.15" />
          <CatWhiskers stroke={stroke} />
        </>
      ) : (
        <>
          <circle cx="14" cy="20" r="1.5" fill={stroke} />
          <circle cx="26" cy="20" r="1.5" fill={stroke} />
          <path d="M19 24h2" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function YarnBall({ className }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden>
      <circle cx="14" cy="14" r="9" fill="#f0a0b0" stroke="#2a2a2a" strokeWidth="1.3" />
      <path
        d="M7 12c4 1 6-2 10 0M8 17c5 2 7-1 12 1M18 7c1 4-1 7 1 11"
        fill="none"
        stroke="#2a2a2a"
        strokeWidth="1"
        opacity="0.55"
      />
    </svg>
  );
}

export function CactusPot({
  className,
  pot = "#c4a574",
  plant = "#5aaa5a",
  kind = 0,
}: IconProps & { pot?: string; plant?: string; kind?: number }) {
  return (
    <svg viewBox="0 0 36 44" className={className} aria-hidden>
      {kind % 3 === 0 && (
        <>
          <rect x="14" y="6" width="8" height="24" rx="4" fill={plant} stroke="#2a4a2a" strokeWidth="1" />
          <rect x="6" y="14" width="7" height="12" rx="3.5" fill={plant} stroke="#2a4a2a" strokeWidth="1" />
          <rect x="23" y="16" width="7" height="10" rx="3.5" fill={plant} stroke="#2a4a2a" strokeWidth="1" />
        </>
      )}
      {kind % 3 === 1 && (
        <>
          <ellipse cx="18" cy="22" rx="10" ry="12" fill={plant} stroke="#2a4a2a" strokeWidth="1" />
          <circle cx="18" cy="14" r="3" fill="#e878a0" />
        </>
      )}
      {kind % 3 === 2 && (
        <>
          <path d="M18 8c-6 4-8 14-6 22h12c2-8 0-18-6-22z" fill={plant} stroke="#2a4a2a" strokeWidth="1" />
          <circle cx="14" cy="18" r="1.2" fill="#fff" opacity="0.5" />
        </>
      )}
      <path d="M8 30 h20 l-2 10 h-16z" fill={pot} stroke="#5a4030" strokeWidth="1" />
      <rect x="7" y="28" width="22" height="4" rx="1" fill={pot} stroke="#5a4030" strokeWidth="1" />
    </svg>
  );
}

export function LlamaHead({
  className,
  bg,
  accessory = 0,
}: IconProps & { bg: string; accessory?: number }) {
  return (
    <svg viewBox="0 0 48 52" className={className} aria-hidden>
      <rect width="48" height="52" fill={bg} rx="2" />
      <ellipse cx="24" cy="34" rx="12" ry="14" fill="#fff8f0" stroke="#3a3030" strokeWidth="1.3" />
      <ellipse cx="24" cy="22" rx="10" ry="11" fill="#fff8f0" stroke="#3a3030" strokeWidth="1.3" />
      <path d="M16 14 L14 4 L20 12" fill="#fff8f0" stroke="#3a3030" strokeWidth="1.2" />
      <path d="M32 14 L34 4 L28 12" fill="#fff8f0" stroke="#3a3030" strokeWidth="1.2" />
      <circle cx="20" cy="22" r="1.4" fill="#2a2a2a" />
      <circle cx="28" cy="22" r="1.4" fill="#2a2a2a" />
      <ellipse cx="24" cy="27" rx="2" ry="1.5" fill="#e8a0a0" />
      {accessory === 1 && (
        <path d="M12 10 Q24 2 36 10" fill="#f5c84a" stroke="#3a3030" strokeWidth="1" />
      )}
      {accessory === 2 && (
        <g>
          <rect x="16" y="8" width="16" height="5" rx="1" fill="#c45a5a" />
          <path d="M16 13h16v3H16z" fill="#8a3030" />
        </g>
      )}
      {accessory === 3 && (
        <g stroke="#2a2a2a" strokeWidth="1.3" fill="none">
          <circle cx="20" cy="22" r="4" />
          <circle cx="28" cy="22" r="4" />
          <path d="M24 22h0" />
        </g>
      )}
      {accessory === 4 && (
        <g>
          <circle cx="16" cy="12" r="3" fill="#f070a0" />
          <circle cx="24" cy="8" r="3" fill="#70c8f0" />
          <circle cx="32" cy="12" r="3" fill="#f0d050" />
        </g>
      )}
      {accessory === 5 && (
        <path d="M10 16 Q24 6 38 16 L34 20 Q24 12 14 20z" fill="#c45a2a" stroke="#3a3030" strokeWidth="1" />
      )}
    </svg>
  );
}

export function DogFace({
  className,
  fill,
  ear = "#e8a090",
}: IconProps & { fill: string; ear?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <ellipse cx="10" cy="14" rx="6" ry="8" fill={ear} stroke="#3a3a3a" strokeWidth="1.2" transform="rotate(-20 10 14)" />
      <ellipse cx="30" cy="14" rx="6" ry="8" fill={ear} stroke="#3a3a3a" strokeWidth="1.2" transform="rotate(20 30 14)" />
      <rect x="7" y="10" width="26" height="22" rx="8" fill={fill} stroke="#3a3a3a" strokeWidth="1.3" />
      <circle cx="15" cy="20" r="1.7" fill="#2a2a2a" />
      <circle cx="25" cy="20" r="1.7" fill="#2a2a2a" />
      <ellipse cx="20" cy="25" rx="3.2" ry="2.2" fill="#2a2a2a" />
      <path d="M18 27 Q20 31 22 27" fill="#f08090" stroke="#3a3a3a" strokeWidth="0.8" />
      <circle cx="11" cy="24" r="3" fill="#f0b0a0" opacity="0.45" />
      <circle cx="29" cy="24" r="3" fill="#f0b0a0" opacity="0.45" />
    </svg>
  );
}

export function MonsteraLeaf({ className, flip }: IconProps & { flip?: boolean }) {
  return (
    <svg viewBox="0 0 90 90" className={className} aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path
        d="M12 78 C18 40 38 18 78 10 C55 28 48 48 42 78 C32 55 22 70 12 78Z"
        fill="#3d6b4f"
      />
      <path
        d="M40 70 C44 48 55 30 72 18"
        fill="none"
        stroke="#2a4a35"
        strokeWidth="1.5"
        opacity="0.5"
      />
      <path d="M48 55c6-2 10 2 14 0M42 45c5-3 9 0 12-2" fill="none" stroke="#f7f3eb" strokeWidth="2.5" opacity="0.35" />
    </svg>
  );
}

export function RainbowCloud({ className }: IconProps) {
  return (
    <svg viewBox="0 0 72 40" className={className} aria-hidden>
      <path d="M8 28 Q20 6 36 28" fill="none" stroke="#f070a0" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M12 30 Q22 12 38 30" fill="none" stroke="#f0c050" strokeWidth="3" strokeLinecap="round" />
      <path d="M16 32 Q24 16 40 32" fill="none" stroke="#70c8e8" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="14" cy="30" rx="8" ry="6" fill="#c8e8f8" stroke="#8ab8d0" strokeWidth="1" />
      <ellipse cx="38" cy="30" rx="9" ry="6.5" fill="#c8e8f8" stroke="#8ab8d0" strokeWidth="1" />
    </svg>
  );
}

export function UnicornHead({ className }: IconProps) {
  return (
    <svg viewBox="0 0 56 52" className={className} aria-hidden>
      <path d="M28 4 L32 18 L24 18Z" fill="#f0c8e8" stroke="#c070a0" strokeWidth="1.2" />
      <ellipse cx="28" cy="30" rx="16" ry="14" fill="#fff" stroke="#3a3a3a" strokeWidth="1.3" />
      <path d="M14 22 Q10 10 18 16" fill="#f070c0" stroke="#3a3a3a" strokeWidth="1" />
      <path d="M42 22 Q48 8 38 16" fill="#80d0f0" stroke="#3a3a3a" strokeWidth="1" />
      <path d="M40 34 Q50 38 46 48" fill="#f0d050" stroke="#3a3a3a" strokeWidth="1" />
      <circle cx="22" cy="28" r="1.6" fill="#2a2a2a" />
      <circle cx="34" cy="28" r="1.6" fill="#2a2a2a" />
      <ellipse cx="28" cy="34" rx="2" ry="1.4" fill="#f0a0b0" />
      <path d="M24 38c2 2 6 2 8 0" fill="none" stroke="#3a3a3a" strokeWidth="1.1" />
    </svg>
  );
}

/** Classic Go gopher (simplified, inspired by Renée French mascot). */
export function GoGopher({
  className,
  shirt = "#fff",
  pose = 0,
}: IconProps & { shirt?: string; pose?: number }) {
  return (
    <svg viewBox="0 0 64 72" className={className} aria-hidden>
      {/* ears */}
      <ellipse cx="14" cy="22" rx="7" ry="9" fill="#7dd3e8" stroke="#3a8a9a" strokeWidth="1.2" />
      <ellipse cx="50" cy="22" rx="7" ry="9" fill="#7dd3e8" stroke="#3a8a9a" strokeWidth="1.2" />
      <ellipse cx="14" cy="22" rx="3.5" ry="4.5" fill="#f5a0b8" />
      <ellipse cx="50" cy="22" rx="3.5" ry="4.5" fill="#f5a0b8" />
      {/* body */}
      <ellipse cx="32" cy="40" rx="22" ry="24" fill="#7dd3e8" stroke="#3a8a9a" strokeWidth="1.3" />
      {/* belly / shirt */}
      <ellipse cx="32" cy="46" rx="14" ry="12" fill={shirt} stroke="#3a8a9a" strokeWidth="1" />
      {pose === 1 && (
        <text x="32" y="50" textAnchor="middle" fontSize="9" fontWeight="700" fill="#00add8" fontFamily="sans-serif">
          Go
        </text>
      )}
      {/* eyes */}
      <ellipse cx="24" cy="32" rx="5.5" ry="6.5" fill="#fff" stroke="#2a2a2a" strokeWidth="1.1" />
      <ellipse cx="40" cy="32" rx="5.5" ry="6.5" fill="#fff" stroke="#2a2a2a" strokeWidth="1.1" />
      <circle cx="25" cy="33" r="2.2" fill="#1a1a1a" />
      <circle cx="41" cy="33" r="2.2" fill="#1a1a1a" />
      <circle cx="26" cy="32" r="0.7" fill="#fff" />
      <circle cx="42" cy="32" r="0.7" fill="#fff" />
      {/* nose */}
      <ellipse cx="32" cy="40" rx="3" ry="2" fill="#f5a0b8" />
      {/* teeth */}
      <rect x="27" y="42" width="4.5" height="6" rx="0.8" fill="#fff" stroke="#2a2a2a" strokeWidth="0.9" />
      <rect x="32.5" y="42" width="4.5" height="6" rx="0.8" fill="#fff" stroke="#2a2a2a" strokeWidth="0.9" />
      {/* feet hint */}
      <ellipse cx="22" cy="64" rx="7" ry="3.5" fill="#7dd3e8" stroke="#3a8a9a" strokeWidth="1" />
      <ellipse cx="42" cy="64" rx="7" ry="3.5" fill="#7dd3e8" stroke="#3a8a9a" strokeWidth="1" />
      {/* arms */}
      {pose === 2 ? (
        <>
          <ellipse cx="10" cy="44" rx="5" ry="8" fill="#7dd3e8" stroke="#3a8a9a" strokeWidth="1" transform="rotate(-25 10 44)" />
          <ellipse cx="54" cy="44" rx="5" ry="8" fill="#7dd3e8" stroke="#3a8a9a" strokeWidth="1" transform="rotate(25 54 44)" />
        </>
      ) : (
        <>
          <ellipse cx="12" cy="48" rx="5" ry="7" fill="#7dd3e8" stroke="#3a8a9a" strokeWidth="1" />
          <ellipse cx="52" cy="48" rx="5" ry="7" fill="#7dd3e8" stroke="#3a8a9a" strokeWidth="1" />
        </>
      )}
    </svg>
  );
}
