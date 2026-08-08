import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

const styles = {
  primary: "bg-[#2447d8] text-white hover:bg-[#1733ac] border-[#2447d8]",
  dark: "bg-[#111318] text-white hover:bg-[#292d35] border-[#111318]",
  outline: "bg-white text-[#111318] hover:bg-[#edf0f4] border-[#cfd5dd]",
  ghost: "bg-transparent text-[#111318] hover:bg-[#e7eaf0] border-transparent",
};

export function Button({ className, variant="primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof styles }) {
  return <button className={cn("focus-ring button-press inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border px-5 py-2.5 text-sm font-semibold transition", styles[variant], className)} {...props}/>;
}

export function ButtonLink({ href, children, className, variant="primary" }: {href:string; children:ReactNode; className?:string; variant?:keyof typeof styles}) {
  return <Link href={href} className={cn("focus-ring button-press inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border px-5 py-2.5 text-sm font-semibold transition", styles[variant], className)}>{children}</Link>;
}
