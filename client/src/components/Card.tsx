import type { ReactNode } from "react";

export default function Card({ children }: { children: ReactNode }) {
  return (
    <div className="card border-0 shadow">
      <div className="card-body">{children}</div>
    </div>
  );
}
