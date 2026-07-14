// components/ui/Button.tsx
// ---------------------------------------------------------------------------
// One button used across the site. Renders an <a> when `href` is provided
// (external links, tel:, wa.me) and a <button> otherwise (scroll triggers,
// form submit). Two visual variants keep the warm farm palette consistent.
// ---------------------------------------------------------------------------

"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold " +
  "transition-transform transition-colors duration-200 will-change-transform " +
  "hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none " +
  "focus-visible:ring-2 focus-visible:ring-yolk focus-visible:ring-offset-2 " +
  "focus-visible:ring-offset-cream disabled:opacity-60 disabled:pointer-events-none";

const sizes = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
} as const;

const variants: Record<Variant, string> = {
  primary:
    "bg-yolk text-forest-deep shadow-lg shadow-yolk/25 hover:bg-sun hover:shadow-yolk/40",
  secondary:
    "bg-white/10 text-cream ring-1 ring-cream/40 backdrop-blur-sm hover:bg-white/20",
};

interface CommonProps {
  variant?: Variant;
  size?: keyof typeof sizes;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}

type AsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type AsLink = CommonProps & {
  href: string;
  target?: string;
  rel?: string;
};

export function Button(props: AsButton | AsLink) {
  const {
    variant = "primary",
    size = "md",
    fullWidth = false,
    className = "",
    children,
  } = props;

  const cls = [
    base,
    sizes[size],
    variants[variant],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if ("href" in props && props.href !== undefined) {
    const { href, target, rel } = props;
    return (
      <a href={href} target={target} rel={rel} className={cls}>
        {children}
      </a>
    );
  }

  // Strip the custom keys so only valid <button> attributes are spread.
  const {
    variant: _v,
    size: _s,
    fullWidth: _f,
    className: _c,
    children: _ch,
    ...buttonProps
  } = props as AsButton;

  return (
    <button className={cls} {...buttonProps}>
      {children}
    </button>
  );
}
