import React from "react";

export function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" }) {
  return <span className={`pill pill--${tone}`}>{children}</span>;
}
