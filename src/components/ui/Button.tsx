import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "gold" | "outline" | "ghost" | "whatsapp" | "light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-sans font-bold tracking-wide transition-all duration-300 select-none disabled:pointer-events-none disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-3 active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary:
    "bg-olive text-ivory shadow-[0_10px_24px_-12px_rgb(74_80_57/0.8)] hover:bg-olive-dark hover:shadow-[0_14px_28px_-12px_rgb(74_80_57/0.9)]",
  gold: "bg-linear-to-br from-[#c8ad73] via-gold to-gold-dark text-ivory shadow-[0_10px_24px_-12px_rgb(143_117_67/0.9)] hover:brightness-105 hover:shadow-[0_14px_30px_-12px_rgb(143_117_67/0.9)]",
  outline: "border border-gold/70 bg-ivory/70 text-ink-dark hover:border-gold hover:bg-ivory backdrop-blur-sm",
  ghost: "text-ink hover:bg-gold/10",
  whatsapp:
    "bg-[#1f7a4d] text-white shadow-[0_10px_24px_-12px_rgb(31_122_77/0.9)] hover:bg-[#186640]",
  light: "border border-ivory/70 bg-ivory/15 text-ivory backdrop-blur-sm hover:bg-ivory/25",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-12 px-6 text-[0.95rem]",
  lg: "min-h-14 px-8 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  children: ReactNode;
}

export function Button({
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  type = "button",
  ...props
}: CommonProps & ComponentProps<"button">) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
      {icon}
      {children}
      {iconRight}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  href,
  external,
  ...props
}: CommonProps & Omit<ComponentProps<"a">, "href"> & { href: string; external?: boolean }) {
  const classes = buttonClasses(variant, size, className);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...props}>
        {icon}
        {children}
        {iconRight}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...props}>
      {icon}
      {children}
      {iconRight}
    </Link>
  );
}
