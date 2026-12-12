/**
 * Shared SVG gradients + watercolour filter. Rendered once in the root layout;
 * every illustration references these ids.
 */
export function SvgDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
    >
      <defs>
        <filter id="wc" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="0.45" />
        </filter>
        <filter id="wc-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="2.2" />
        </filter>

        <radialGradient id="g-rose" cx="45%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#f9dcd6" />
          <stop offset="55%" stopColor="#e7aca8" />
          <stop offset="100%" stopColor="#c98282" />
        </radialGradient>
        <radialGradient id="g-rose-deep" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#e9a7a3" />
          <stop offset="100%" stopColor="#b56a6c" />
        </radialGradient>
        <radialGradient id="g-blush" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#fff3ee" />
          <stop offset="60%" stopColor="#f5d4cc" />
          <stop offset="100%" stopColor="#e3b0a8" />
        </radialGradient>
        <linearGradient id="g-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a8b287" />
          <stop offset="100%" stopColor="#5d6648" />
        </linearGradient>
        <linearGradient id="g-leaf-light" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c9d0ad" />
          <stop offset="100%" stopColor="#87916a" />
        </linearGradient>
        <radialGradient id="g-marigold" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#ffd98a" />
          <stop offset="60%" stopColor="#f0ac43" />
          <stop offset="100%" stopColor="#cf7a1c" />
        </radialGradient>
        <radialGradient id="g-marigold-light" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#fff0b8" />
          <stop offset="100%" stopColor="#f5c45a" />
        </radialGradient>
        <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8f7543" />
          <stop offset="45%" stopColor="#d4bc86" />
          <stop offset="100%" stopColor="#9c814d" />
        </linearGradient>
        <radialGradient id="g-lotus" cx="50%" cy="85%" r="90%">
          <stop offset="0%" stopColor="#fff6f2" />
          <stop offset="55%" stopColor="#f2c3c3" />
          <stop offset="100%" stopColor="#d58e95" />
        </radialGradient>
        <radialGradient id="g-lotus-back" cx="50%" cy="85%" r="90%">
          <stop offset="0%" stopColor="#fbe6e4" />
          <stop offset="100%" stopColor="#c97f88" />
        </radialGradient>
        <radialGradient id="g-wash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f3dcd6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#f3dcd6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-wash-green" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c9d0ad" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#c9d0ad" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g-petal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6d0cb" />
          <stop offset="100%" stopColor="#d48f8f" />
        </linearGradient>
        <linearGradient id="g-petal-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe2a6" />
          <stop offset="100%" stopColor="#e7a33e" />
        </linearGradient>
      </defs>
    </svg>
  );
}
