import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant: ButtonVariant;
  size?: ButtonSize;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-brand-primary text-white hover:bg-brand-primary-hover",
  secondary: "border-brand-line bg-white text-[#3f4759] hover:bg-[#f8f9fb]",
  ghost: "border-transparent bg-transparent text-ui-body hover:bg-brand-primary-soft",
  danger: "border-transparent bg-brand-danger text-white hover:opacity-90",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-8 px-3 text-xs",
  md: "min-h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

export function Button({ variant, size = "md", className = "", type = "button", ...props }: ButtonProps) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full border font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim();

  return <button className={classes} type={type} {...props} />;
}

