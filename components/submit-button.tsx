"use client";

import { useFormStatus } from "react-dom";

const variants = {
  primary: "bg-foreground text-background hover:opacity-85",
  secondary: "border border-border text-foreground hover:bg-muted",
};

export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  size = "sm",
}: {
  children: React.ReactNode;
  pendingLabel: string;
  variant?: keyof typeof variants;
  size?: "sm" | "lg";
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`${variants[variant]} ${size === "lg" ? "h-12 px-6 text-base" : "h-9 px-4 text-sm"} inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap transition disabled:cursor-wait disabled:opacity-60`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
