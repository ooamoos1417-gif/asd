import React from "react";

const variants = {
  primary: "btn-primary",
  gold: "btn-gold",
  outline: "btn-outline",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  className = "",
  loading = false,
  children,
  ...props
}) {
  return (
    <Component className={`${variants[variant] || variants.primary} ${className}`} {...props}>
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      ) : null}
      {children}
    </Component>
  );
}
