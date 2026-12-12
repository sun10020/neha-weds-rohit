import { Bud, GoldDots, Leaf, Marigold, Rose, Sprig } from "./botanicals";
import { cn } from "@/lib/utils";

type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

const flip: Record<Corner, string> = {
  "top-left": "",
  "top-right": "-scale-x-100",
  "bottom-left": "-scale-y-100",
  "bottom-right": "-scale-x-100 -scale-y-100",
};

/** Watercolour rose + marigold corner bouquet. Mirror with `corner`. */
export function FloralCorner({
  corner = "top-left",
  className,
  wash = true,
}: {
  corner?: Corner;
  className?: string;
  /** Soft watercolour background bloom. Disable for small decorations on coloured surfaces. */
  wash?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 320 320"
      aria-hidden="true"
      className={cn("pointer-events-none select-none overflow-visible", flip[corner], className)}
    >
      {wash && (
        <>
          <circle cx="70" cy="70" r="95" fill="url(#g-wash)" filter="url(#wc-soft)" />
          <circle cx="40" cy="170" r="60" fill="url(#g-wash-green)" filter="url(#wc-soft)" />
        </>
      )}

      <g fill="none" stroke="url(#g-gold)" strokeWidth="1.3" strokeLinecap="round">
        <path d="M0,46 C70,56 140,30 230,6" />
        <path d="M46,0 C56,70 30,140 6,230" />
        <path d="M120,40 C150,60 170,58 196,48" opacity="0.7" />
        <path d="M40,120 C60,150 58,170 48,196" opacity="0.7" />
      </g>

      <Leaf x={150} y={30} rotate={-18} length={48} />
      <Leaf x={182} y={20} rotate={-40} length={40} light />
      <Leaf x={210} y={12} rotate={8} length={34} />
      <Leaf x={30} y={150} rotate={108} length={48} />
      <Leaf x={20} y={182} rotate={130} length={40} light />
      <Leaf x={12} y={210} rotate={82} length={34} />
      <Leaf x={96} y={96} rotate={45} length={56} />
      <Leaf x={100} y={70} rotate={-5} length={44} light />
      <Leaf x={70} y={100} rotate={95} length={44} light />

      <Sprig x={150} y={60} rotate={10} />
      <Sprig x={60} y={150} rotate={80} scale={0.95} />

      <Marigold x={126} y={112} scale={0.62} />
      <Rose x={146} y={40} scale={0.9} variant="blush" />
      <Rose x={40} y={146} scale={0.95} variant="blush" />
      <Rose x={64} y={64} scale={1.55} />

      <Bud x={232} y={10} rotate={70} scale={0.9} />
      <Bud x={10} y={232} rotate={-160} scale={0.9} />
      <Bud x={196} y={52} rotate={110} scale={0.7} color="marigold" />
      <Bud x={52} y={196} rotate={-200} scale={0.7} color="marigold" />

      <GoldDots
        points={[
          [176, 70, 2],
          [188, 76],
          [70, 176, 2],
          [76, 188],
          [250, 20],
          [20, 250],
          [118, 150, 2.2],
          [150, 118, 2.2],
        ]}
      />
    </svg>
  );
}
