import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-[6px] border border-rule bg-paper p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
