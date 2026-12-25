import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "gold" | "ghost" | "danger";
  size?: "md" | "lg";
  block?: boolean;
  icon?: IconName;
  children: ReactNode;
}

export function Button({ variant = "primary", size = "md", block, icon, children, className = "", type = "button", ...rest }: Props) {
  const cls = ["btn", `btn--${variant}`, size === "lg" && "btn--lg", block && "btn--block", className]
    .filter(Boolean)
    .join(" ");
  return (
    <button type={type} className={cls} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

/** Round button that shows only an icon; `label` is required for screen readers. */
export function IconButton({ icon, label, ...rest }: { icon: IconName; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
