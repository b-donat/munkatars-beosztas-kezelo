import type { ReactNode } from "react";

interface PageContainerProps {
  children: ReactNode;
  wide?: boolean;
}

export default function PageContainer({
  children,
  wide = false,
}: PageContainerProps) {
  return (
    <main className="container-md flex-grow-1 py-3 d-flex flex-column gap-3">
      <div className="row justify-content-center">
        <div
          className={
            wide
              ? "col-12 col-xl-11 col-xxl-10"
              : "col-12 col-lg-10 col-xl-9 col-xxl-8"
          }
        >
          <div className="d-flex flex-column gap-3">{children}</div>
        </div>
      </div>
    </main>
  );
}
