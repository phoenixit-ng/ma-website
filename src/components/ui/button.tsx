import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/cn";
import { isExternal } from "@/lib/links";

const base =
  "group/btn inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold " +
  "transition-[transform,background-color,box-shadow,color,border-color] duration-200 ease-soft active:scale-[0.97] " +
  "disabled:pointer-events-none disabled:opacity-60";

const variants = {
  primary:
    "bg-gold text-ink shadow-[0_10px_30px_rgba(254,197,1,0.35)] hover:bg-secondary-hover hover:shadow-[0_14px_36px_rgba(254,197,1,0.45)]",
  brand: "bg-brand text-white hover:bg-primary-hover",
  ghost: "border border-glass-border bg-glass text-ink backdrop-blur-md hover:border-brand hover:text-brand",
} as const;

const sizes = {
  sm: "h-10 px-4 text-[0.9375rem]",
  md: "h-12 px-6 text-base",
  lg: "h-14 px-8 text-lg",
} as const;

type Common = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

type LinkButtonProps = Common & { href: string };
type NativeButtonProps = Common & { href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button(props: LinkButtonProps | NativeButtonProps) {
  const { variant = "primary", size = "md", arrow, className, children, ...rest } = props;
  const classes = cn(base, variants[variant], sizes[size], className);
  const content = (
    <>
      {children}
      {arrow ? (
        <ArrowUpRightIcon
          aria-hidden
          weight="bold"
          className="size-[1.05em] transition-transform duration-200 ease-soft group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
        />
      ) : null}
    </>
  );
  if (typeof rest.href === "string") {
    return isExternal(rest.href) ? (
      <a href={rest.href} className={classes}>
        {content}
      </a>
    ) : (
      <Link href={rest.href} className={classes}>
        {content}
      </Link>
    );
  }
  const { href: _unused, ...buttonProps } = rest;
  return (
    <button type="button" {...buttonProps} className={classes}>
      {content}
    </button>
  );
}
