/** SVG botanical primitives (render inside an <svg>). Deterministic — safe for SSR. */

interface Placed {
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
}

function place({ x, y, rotate = 0, scale = 1 }: Placed): string {
  return `translate(${x} ${y}) rotate(${rotate}) scale(${scale})`;
}

export function Rose({ variant = "rose", ...p }: Placed & { variant?: "rose" | "blush" }) {
  const petal = variant === "blush" ? "url(#g-blush)" : "url(#g-rose)";
  const heart = variant === "blush" ? "#e8b9b0" : "url(#g-rose-deep)";
  const line = variant === "blush" ? "#c99088" : "#a85f62";
  return (
    <g transform={place(p)}>
      <g filter="url(#wc)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path
            key={a}
            d="M0,-4 C-14,-10 -16,-26 0,-30 C16,-26 14,-10 0,-4Z"
            transform={`rotate(${a})`}
            fill={petal}
            opacity={0.92}
          />
        ))}
        {[30, 150, 270].map((a) => (
          <path
            key={a}
            d="M0,-2 C-10,-7 -11,-19 0,-21 C11,-19 10,-7 0,-2Z"
            transform={`rotate(${a})`}
            fill={petal}
          />
        ))}
        <circle r="12" fill={heart} />
      </g>
      <g fill="none" stroke={line} strokeLinecap="round" opacity="0.75">
        <path d="M-5,2 C-8,-5 1,-10 6,-5 C10,0 4,7 -2,5 C-6,3 -4,-3 1,-2" strokeWidth="1.4" />
        <path d="M-14,4 C-11,13 9,15 14,4" strokeWidth="1.1" />
        <path d="M-16,-6 C-18,-16 -8,-22 -2,-20" strokeWidth="0.9" opacity="0.6" />
      </g>
    </g>
  );
}

export function Leaf({ length = 40, light = false, ...p }: Placed & { length?: number; light?: boolean }) {
  const l = length;
  return (
    <g transform={place(p)}>
      <path
        d={`M0,0 C${l * 0.3},${-l * 0.3} ${l * 0.75},${-l * 0.26} ${l},0 C${l * 0.75},${l * 0.24} ${l * 0.3},${l * 0.28} 0,0Z`}
        fill={light ? "url(#g-leaf-light)" : "url(#g-leaf)"}
        filter="url(#wc)"
        opacity="0.92"
      />
      <path d={`M2,0 Q${l * 0.5},${-l * 0.04} ${l * 0.92},0`} stroke="#4a5039" strokeWidth="0.8" fill="none" opacity="0.45" />
    </g>
  );
}

export function Marigold({ ...p }: Placed) {
  const ring = (r: number, n: number, size: number, fill: string, offset = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i * 360) / n + offset) * (Math.PI / 180);
      // Rounded so server and browser produce identical attribute strings.
      const cx = Math.round(Math.cos(a) * r * 100) / 100;
      const cy = Math.round(Math.sin(a) * r * 100) / 100;
      return <circle key={`${r}-${i}`} cx={cx} cy={cy} r={size} fill={fill} />;
    });
  return (
    <g transform={place(p)} filter="url(#wc)">
      <circle r="24" fill="url(#g-marigold)" />
      {ring(20, 18, 7, "#e39a33")}
      {ring(14, 14, 6, "#f0b04a", 10)}
      {ring(8, 10, 5, "#f7c766", 5)}
      <circle r="5" fill="url(#g-marigold-light)" />
    </g>
  );
}

export function Bud({ color = "rose", ...p }: Placed & { color?: "rose" | "marigold" }) {
  return (
    <g transform={place(p)} filter="url(#wc)">
      <path d="M0,0 C-6,-6 -5,-16 0,-20 C5,-16 6,-6 0,0Z" fill={color === "rose" ? "url(#g-rose)" : "url(#g-marigold)"} />
      <path d="M0,0 C-4,-3 -6,-7 -5,-10 M0,0 C4,-3 6,-7 5,-10" stroke="#62694d" strokeWidth="1.4" fill="none" />
    </g>
  );
}

export function Lotus({ ...p }: Placed) {
  const petal = "M0,0 C-13,-18 -10,-42 0,-58 C10,-42 13,-18 0,0Z";
  return (
    <g transform={place(p)}>
      <g filter="url(#wc)">
        {[-72, -48, 48, 72].map((a) => (
          <path key={a} d={petal} transform={`rotate(${a}) scale(0.78)`} fill="url(#g-lotus-back)" opacity="0.9" />
        ))}
        {[-26, 26].map((a) => (
          <path key={a} d={petal} transform={`rotate(${a}) scale(0.95)`} fill="url(#g-lotus)" />
        ))}
        <path d={petal} fill="url(#g-lotus)" />
        <path d="M-30,2 C-14,10 14,10 30,2 C14,6 -14,6 -30,2Z" fill="url(#g-leaf)" />
      </g>
      <g stroke="#c27a83" strokeWidth="0.8" fill="none" opacity="0.6">
        <path d="M0,-4 L0,-50" />
        <path d="M-4,-6 C-8,-20 -6,-34 -2,-44" />
        <path d="M4,-6 C8,-20 6,-34 2,-44" />
      </g>
    </g>
  );
}

export function GoldDots({ points }: { points: Array<[number, number, number?]> }) {
  return (
    <g fill="#b69a62">
      {points.map(([x, y, r = 1.6], i) => (
        <circle key={i} cx={x} cy={y} r={r} opacity="0.85" />
      ))}
    </g>
  );
}

/** Small cluster of tiny leaves along a stem. */
export function Sprig({ ...p }: Placed) {
  return (
    <g transform={place(p)}>
      <path d="M0,0 C10,-12 24,-20 44,-24" stroke="#62694d" strokeWidth="1.2" fill="none" opacity="0.8" />
      {[
        [10, -9, -70],
        [18, -15, 40],
        [26, -18, -60],
        [34, -21, 30],
        [42, -23, -20],
      ].map(([x, y, r], i) => (
        <Leaf key={i} x={x} y={y} rotate={r} length={12} light={i % 2 === 0} />
      ))}
    </g>
  );
}
