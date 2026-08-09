import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

const styles = {
  primary: "btn--primary",
  dark: "btn--dark",
  outline: "btn--outline",
  ghost: "btn--ghost",
};

export function Button({ className, variant="primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof styles }) {
  return <button className={cn("btn focus-ring button-press", styles[variant], className)} {...props}/>;
}

export function ButtonLink({ href, children, className, variant="primary" }: {href:string; children:ReactNode; className?:string; variant?:keyof typeof styles}) {
  return <Link href={href} className={cn("btn focus-ring button-press", styles[variant], className)}>{children}</Link>;
}
