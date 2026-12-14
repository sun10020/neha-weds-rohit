import type { EventId, EventTheme } from "@/types/wedding";
import { cn } from "@/lib/utils";
import { Leaf, Marigold, Rose, Sprig } from "./botanicals";

function Sparkle({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <path
      d="M0,-8 C1,-2 2,-1 8,0 C2,1 1,2 0,8 C-1,2 -2,1 -8,0 C-2,-1 -1,-2 0,-8Z"
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={color}
    />
  );
}

function Note({ x, y, color, s = 1 }: { x: number; y: number; color: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} stroke={color}>
      <ellipse cx="0" cy="0" rx="5" ry="3.6" transform="rotate(-20)" stroke="none" />
      <path d="M4.5,-1 V-22 C9,-20 12,-16 12,-11" fill="none" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function Mehndi({ t }: { t: EventTheme }) {
  const henna = "#7a4a2c";
  const petals = (n: number, r: number, d: string) =>
    Array.from({ length: n }, (_, i) => (
      <path key={`${r}-${i}`} d={d} transform={`rotate(${(360 / n) * i}) translate(0 ${-r})`} />
    ));
  return (
    <>
      <circle cx="100" cy="80" r="62" fill="url(#g-wash-green)" filter="url(#wc-soft)" />
      <Leaf x={40} y={118} rotate={-150} length={44} />
      <Leaf x={160} y={118} rotate={-30} length={44} light />
      <Leaf x={52} y={40} rotate={-120} length={34} light />
      <Leaf x={150} y={36} rotate={-60} length={34} />
      <Sprig x={26} y={96} rotate={-40} />
      <g transform="translate(100 80)" fill="none" stroke={henna} strokeWidth="1.2" opacity="0.9">
        <circle r="38" stroke={t.primary} strokeDasharray="2 3" />
        <circle r="30" />
        <circle r="17" />
        <circle r="6" fill={henna} />
        {petals(12, 17, "M0,0 C-5,-5 -4,-11 0,-13 C4,-11 5,-5 0,0Z")}
        {petals(16, 30, "M0,0 C-3,-3 -3,-6 0,-8 C3,-6 3,-3 0,0Z")}
        {petals(24, 38, "M0,0 L0,-4")}
      </g>
      <g transform="translate(152 104) rotate(38)">
        <path d="M0,0 L-9,-46 L9,-46Z" fill="#c99b62" stroke={henna} strokeWidth="1" />
        <path d="M-7,-36 L7,-36 M-5,-26 L5,-26 M-3,-16 L3,-16" stroke={henna} strokeWidth="1" />
        <path d="M-9,-46 L-6,-54 L6,-54 L9,-46" fill={t.primary} />
      </g>
      <path d="M140,118 C132,128 120,130 110,126" fill="none" stroke={henna} strokeWidth="1.6" strokeDasharray="1 4" strokeLinecap="round" />
    </>
  );
}

function Haldi({ t }: { t: EventTheme }) {
  return (
    <>
      <circle cx="100" cy="90" r="64" fill="url(#g-marigold-light)" opacity="0.35" filter="url(#wc-soft)" />
      <path d="M20,40 Q100,82 180,40" fill="none" stroke="#62694d" strokeWidth="1.2" />
      {[30, 52, 76, 100, 124, 148, 170].map((x, i) => (
        <Marigold key={x} x={x} y={40 + Math.round(Math.sin((i / 6) * Math.PI) * 21)} scale={i % 2 ? 0.34 : 0.42} />
      ))}
      <Leaf x={40} y={128} rotate={-160} length={40} />
      <Leaf x={160} y={128} rotate={-20} length={40} light />
      <ellipse cx="100" cy="138" rx="58" ry="6" fill="#5a3a07" opacity="0.12" />
      <path d="M44,100 Q100,160 156,100Z" fill="url(#g-gold)" filter="url(#wc)" />
      <ellipse cx="100" cy="100" rx="56" ry="9" fill="#a88a51" />
      <ellipse cx="100" cy="100" rx="50" ry="6.5" fill={t.secondary} />
      <Marigold x={80} y={98} scale={0.32} />
      <Marigold x={116} y={97} scale={0.28} />
      <g fill={t.secondary} opacity="0.8">
        <circle cx="34" cy="78" r="3" />
        <circle cx="168" cy="72" r="2.4" />
        <circle cx="176" cy="96" r="1.8" />
        <circle cx="26" cy="104" r="2" />
      </g>
    </>
  );
}

function Sangeet({ t }: { t: EventTheme }) {
  return (
    <>
      <circle cx="100" cy="88" r="64" fill="url(#g-wash)" filter="url(#wc-soft)" />
      <g filter="url(#wc)">
        <path d="M50,70 Q100,58 150,70 L150,112 Q100,124 50,112Z" fill={t.primary} opacity="0.88" />
      </g>
      <g fill="none" stroke={t.secondary} strokeWidth="1.4">
        <path d="M58,70 L70,113 L82,67 L94,116 L106,66 L118,116 L130,67 L142,113" />
        <path d="M50,76 Q100,64 150,76" opacity="0.7" />
        <path d="M50,106 Q100,118 150,106" opacity="0.7" />
      </g>
      <ellipse cx="50" cy="91" rx="10" ry="21" fill="#f6e0e6" stroke={t.secondary} strokeWidth="1.5" />
      <ellipse cx="150" cy="91" rx="10" ry="21" fill="#f6e0e6" stroke={t.secondary} strokeWidth="1.5" />
      <Note x={40} y={44} color={t.secondary} />
      <Note x={154} y={40} color={t.primary} s={1.15} />
      <Note x={176} y={86} color={t.secondary} s={0.8} />
      <Sparkle x={24} y={78} s={0.8} color={t.secondary} />
      <Sparkle x={112} y={30} s={0.6} color={t.secondary} />
      <Sparkle x={182} y={128} s={0.7} color={t.primary} />
      <Rose x={34} y={136} scale={0.55} variant="blush" />
      <Leaf x={48} y={140} rotate={-20} length={26} />
      <Rose x={168} y={140} scale={0.5} />
    </>
  );
}

function WeddingMandap({ t }: { t: EventTheme }) {
  return (
    <>
      <circle cx="100" cy="86" r="66" fill="url(#g-wash)" filter="url(#wc-soft)" />
      <path d="M40,62 Q100,6 160,62Z" fill={t.primary} opacity="0.85" filter="url(#wc)" />
      <path d="M40,62 Q100,6 160,62" fill="none" stroke={t.secondary} strokeWidth="1.6" />
      <path d="M58,62 Q100,24 142,62" fill="none" stroke={t.secondary} strokeWidth="0.9" opacity="0.8" />
      {/* kalash */}
      <g transform="translate(100 18)">
        <path d="M-7,0 Q-10,8 0,10 Q10,8 7,0Z" fill="url(#g-gold)" />
        <path d="M-4,0 C-6,-6 6,-6 4,0" fill="#62694d" />
        <circle cx="0" cy="-6" r="3.4" fill="#e7a33e" />
      </g>
      <rect x="36" y="60" width="128" height="6" rx="2" fill="url(#g-gold)" />
      <rect x="46" y="66" width="7" height="64" fill="url(#g-gold)" />
      <rect x="147" y="66" width="7" height="64" fill="url(#g-gold)" />
      {/* garland */}
      <path d="M53,70 Q100,100 147,70" fill="none" stroke="#62694d" strokeWidth="1" />
      {[60, 72, 86, 100, 114, 128, 140].map((x, i) => (
        <circle key={x} cx={x} cy={70 + Math.round(Math.sin((i / 6) * Math.PI) * 15)} r="3.6" fill={i % 2 ? "#e7a33e" : "#c94f5a"} />
      ))}
      {/* sacred fire */}
      <rect x="84" y="118" width="32" height="12" fill={t.secondary} opacity="0.9" />
      <path d="M100,92 C88,104 92,116 100,119 C108,116 112,104 100,92Z" fill="#e7a33e" filter="url(#wc)" />
      <path d="M100,102 C95,108 96,114 100,116 C104,114 105,108 100,102Z" fill="#ffd98a" />
      <rect x="30" y="130" width="140" height="7" rx="2" fill={t.secondary} />
      <Marigold x={34} y={124} scale={0.3} />
      <Marigold x={166} y={124} scale={0.3} />
      <Leaf x={24} y={136} rotate={-170} length={26} />
      <Leaf x={176} y={136} rotate={-10} length={26} light />
    </>
  );
}

function Reception({ t }: { t: EventTheme }) {
  const glass = (flip: boolean) => (
    <g transform={flip ? "translate(200 0) scale(-1 1)" : undefined}>
      <g transform="rotate(-14 88 92)">
        <path d="M70,34 L100,34 L94,78 Q85,90 76,78Z" fill="#fff8ec" stroke={t.primary} strokeWidth="1.5" />
        <path d="M73,52 L97,52 L94,78 Q85,88 76,78Z" fill="#f3d9a8" opacity="0.85" />
        <path d="M85,86 L85,118" stroke={t.primary} strokeWidth="1.8" />
        <ellipse cx="85" cy="120" rx="13" ry="3.5" fill="none" stroke={t.primary} strokeWidth="1.5" />
        <circle cx="82" cy="66" r="1.4" fill="#fff" />
        <circle cx="88" cy="60" r="1" fill="#fff" />
      </g>
    </g>
  );
  return (
    <>
      <circle cx="100" cy="84" r="64" fill="url(#g-wash)" filter="url(#wc-soft)" />
      {glass(false)}
      {glass(true)}
      <Sparkle x={100} y={26} s={1.1} color={t.secondary} />
      <Sparkle x={80} y={18} s={0.55} color={t.primary} />
      <Sparkle x={122} y={16} s={0.6} color={t.secondary} />
      <Rose x={46} y={138} scale={0.6} variant="blush" />
      <Rose x={154} y={138} scale={0.6} variant="blush" />
      <Rose x={100} y={146} scale={0.45} />
      <Leaf x={62} y={146} rotate={-10} length={28} light />
      <Leaf x={138} y={146} rotate={-170} length={28} />
    </>
  );
}

function Engagement({ t }: { t: EventTheme }) {
  return (
    <>
      <circle cx="100" cy="84" r="64" fill="url(#g-wash)" filter="url(#wc-soft)" />
      <circle cx="84" cy="92" r="26" fill="none" stroke="url(#g-gold)" strokeWidth="6" />
      <circle cx="116" cy="92" r="26" fill="none" stroke="url(#g-gold)" strokeWidth="6" />
      <path d="M108,62 L116,52 L124,62 L116,70Z" fill="#fff8ec" stroke={t.primary} strokeWidth="1.4" />
      <path d="M110,58 L122,58" stroke={t.primary} strokeWidth="0.8" />
      <Sparkle x={140} y={44} s={0.8} color={t.secondary} />
      <Sparkle x={58} y={50} s={0.6} color={t.primary} />
      <Rose x={46} y={136} scale={0.55} variant="blush" />
      <Rose x={154} y={136} scale={0.55} />
      <Leaf x={60} y={142} rotate={-10} length={26} light />
      <Leaf x={140} y={142} rotate={-170} length={26} />
    </>
  );
}

export function EventIllustration({ id, theme, className }: { id: EventId; theme: EventTheme; className?: string }) {
  return (
    <svg viewBox="0 0 200 160" aria-hidden="true" className={cn("overflow-visible", className)}>
      {id === "engagement" && <Engagement t={theme} />}
      {id === "mehndi" && <Mehndi t={theme} />}
      {id === "haldi" && <Haldi t={theme} />}
      {id === "sangeet" && <Sangeet t={theme} />}
      {id === "wedding" && <WeddingMandap t={theme} />}
      {id === "reception" && <Reception t={theme} />}
    </svg>
  );
}
