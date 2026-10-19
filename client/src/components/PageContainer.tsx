import type { ReactNode } from "react";
import "../index.css";

export default function PageContainer({ children }: { children: ReactNode }) {
  return (
    <main className="container-md flex-grow-1 py-3 py-md-4 d-flex flex-column gap-3">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-10 col-xl-9 col-xxl-8">
          <div className="d-flex flex-column gap-3">{children}</div>
        </div>
      </div>
    </main>
  );
}
