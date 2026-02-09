import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type Props = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "danger" | "ghost";
    size?: "sm" | "md";
  }
>;

const variants: Record<NonNullable<Props["variant"]>, string> = {
  primary:
    "bg-[#0000ff] hover:bg-[#0000cc] text-white ring-1 ring-[#0000ff]",
  secondary:
    "bg-[rgba(0,0,0,0.8)] hover:bg-[rgba(0,0,0,0.9)] text-[color:var(--foreground)] ring-1 ring-[color:var(--card-border)]",
  danger:
    "bg-[rgba(255,0,0,0.2)] hover:bg-[rgba(255,0,0,0.3)] text-white ring-1 ring-[#ff0000]",
  ghost:
    "bg-transparent hover:bg-[rgba(0,0,0,0.3)] text-[color:var(--foreground)]",
};

const sizes: Record<NonNullable<Props["size"]>, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
};

export default function Button({
  variant = "secondary",
  size = "md",
  className = "",
  children,
  ...rest
}: Props) {
  return (
    <button
      {...rest}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className,
      ].join(" ")}
    >
      {children}
    </button>
  );
}


