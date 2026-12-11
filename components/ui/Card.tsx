import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-[8px] border border-rule bg-surface p-6 shadow-xs ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
