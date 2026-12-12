import { cn } from "@/lib/utils";
import { Lotus } from "./botanicals";

/**
 * Stylised gold line-art of Lord Ganesha (head, crown, ears and curling trunk)
 * seated above a lotus — drawn as respectful, minimal ornament.
 */
export function Ganesha({ className, title = "Lord Ganesha" }: { className?: string; title?: string }) {
  const line = "#a2844c";
  return (
    <svg viewBox="0 0 200 236" role="img" aria-label={title} className={cn("overflow-visible", className)}>
      <title>{title}</title>
      {/* halo */}
      <circle cx="100" cy="100" r="84" fill="url(#g-wash)" opacity="0.7" />
      <circle cx="100" cy="100" r="80" fill="none" stroke={line} strokeWidth="0.8" strokeDasharray="1.5 4" opacity="0.6" />
      <circle cx="100" cy="100" r="72" fill="none" stroke={line} strokeWidth="0.6" opacity="0.35" />

      {/* ears */}
      <g stroke={line} strokeWidth="1.5" strokeLinejoin="round">
        <path d="M72,82 C48,66 22,72 19,100 C16,128 40,146 64,132 C70,128 74,120 76,110Z" fill="#fbefe8" />
        <path d="M128,82 C152,66 178,72 181,100 C184,128 160,146 136,132 C130,128 126,120 124,110Z" fill="#fbefe8" />
        <path d="M66,92 C50,84 34,92 33,105 C32,118 46,127 62,121" fill="none" opacity="0.55" />
        <path d="M134,92 C150,84 166,92 167,105 C168,118 154,127 138,121" fill="none" opacity="0.55" />
      </g>
      <g fill="#d99c9c" opacity="0.35">
        <path d="M60,96 C48,92 40,98 40,106 C40,114 48,118 58,116Z" />
        <path d="M140,96 C152,92 160,98 160,106 C160,114 152,118 142,116Z" />
      </g>

      {/* head */}
      <path
        d="M70,76 C64,96 68,116 84,128 L116,128 C132,116 136,96 130,76 Q100,68 70,76Z"
        fill="#fffaf0"
        stroke={line}
        strokeWidth="1.5"
      />
      {/* necklace */}
      <path d="M74,124 Q100,146 126,124" fill="none" stroke={line} strokeWidth="1.2" opacity="0.8" />
      <g fill="#b69a62">
        <circle cx="80" cy="130" r="1.6" />
        <circle cx="120" cy="130" r="1.6" />
      </g>

      {/* crown */}
      <path d="M72,72 C70,50 84,32 100,20 C116,32 130,50 128,72Z" fill="#f6ead0" stroke={line} strokeWidth="1.5" strokeLinejoin="round" />
      <g fill="none" stroke={line} strokeWidth="1" opacity="0.8">
        <path d="M78,58 Q100,50 122,58" />
        <path d="M85,44 Q100,38 115,44" />
        <path d="M100,24 L100,36" />
      </g>
      <path d="M66,70 Q100,62 134,70 L132,80 Q100,72 68,80Z" fill="url(#g-gold)" opacity="0.9" />
      <circle cx="100" cy="52" r="3.2" fill="#c9727a" />
      <circle cx="88" cy="62" r="1.6" fill="#b69a62" />
      <circle cx="112" cy="62" r="1.6" fill="#b69a62" />
      <path d="M100,20 C96,14 96,9 100,5 C104,9 104,14 100,20Z" fill="url(#g-gold)" />

      {/* tilak */}
      <path d="M95,82 Q100,92 105,82" fill="none" stroke="#b5464f" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="100" cy="89" r="1.8" fill="#b5464f" />

      {/* brows + eyes */}
      <g fill="none" stroke={line} strokeWidth="1.3" strokeLinecap="round">
        <path d="M79,92 Q87,87 95,91" />
        <path d="M105,91 Q113,87 121,92" />
      </g>
      <g stroke={line} strokeWidth="1.2">
        <path d="M80,99 Q87,93 94,99 Q87,103 80,99Z" fill="#fff" />
        <path d="M106,99 Q113,93 120,99 Q113,103 106,99Z" fill="#fff" />
      </g>
      <circle cx="88" cy="99" r="1.9" fill="#342a22" />
      <circle cx="112" cy="99" r="1.9" fill="#342a22" />

      {/* tusks */}
      <path d="M114,114 C125,118 129,128 125,137 C121,130 117,124 112,122Z" fill="#fffdf7" stroke={line} strokeWidth="1.2" />
      <path d="M86,114 C80,116 78,120 80,123 L86,121Z" fill="#fffdf7" stroke={line} strokeWidth="1.2" />

      {/* trunk: outline pass then fill pass hides internal seams */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M100,104 C99,130 104,152 116,163" stroke={line} strokeWidth="23" />
        <path d="M116,163 C127,171 141,166 139,154 C137,146 128,147 127,154" stroke={line} strokeWidth="14" />
        <path d="M100,104 C99,130 104,152 116,163" stroke="#fffaf0" strokeWidth="20" />
        <path d="M116,163 C127,171 141,166 139,154 C137,146 128,147 127,154" stroke="#fffaf0" strokeWidth="11" />
      </g>
      <g fill="none" stroke={line} strokeWidth="1" strokeLinecap="round" opacity="0.7">
        <path d="M91,120 Q100,124 109,120" />
        <path d="M92,132 Q101,136 110,131" />
        <path d="M95,144 Q104,147 112,141" />
        <path d="M101,155 Q109,157 115,150" />
      </g>

      {/* lotus seat */}
      <Lotus x={100} y={222} scale={0.62} />
      <Lotus x={70} y={224} scale={0.38} rotate={-28} />
      <Lotus x={130} y={224} scale={0.38} rotate={28} />
    </svg>
  );
}
