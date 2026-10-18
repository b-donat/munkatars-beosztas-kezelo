import type { ReactNode } from "react";
import "../index.css";

export default function PageContainer({ children }: { children: ReactNode }) {
  return (
    <main className="container-lg flex-grow-1 py-3 py-md-4 d-flex flex-column gap-3">
      {children}
    </main>
  );
}
