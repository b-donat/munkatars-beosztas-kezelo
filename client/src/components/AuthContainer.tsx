import type { ReactNode } from "react";

type AuthContainerProps = {
  title?: string;
  children?: ReactNode;
};

function AuthContainer({ title, children }: AuthContainerProps) {
  return (
    <div className="container-fluid min-vh-100 d-flex justify-content-center bg-grad align-items-center px-0">
      <div className="row justify-content-center w-100 mx-0">
        <div className="col-12 col-md-5 col-lg-4 col-sm-7 mx-auto">
          <div className="text-center mb-3">
            <img
              src="/eto_logo.png"
              alt="ETO Logo"
              className="img-fluid w-25"
            />
          </div>

          <h1 className="mb-1 mb-3 text-white fs-4 text-center">
            Beosztáskezelő rendszer
          </h1>

          <div className="card p-4 shadow w-100 my-5">
            <h2 className="mb-3 fs-4 text-center">{title}</h2>

            {children}
          </div>

          <p className="mt-3 text-center text-white small">
            © {new Date().getFullYear()} ETO FC - Minden jog fenntartva
          </p>
        </div>
      </div>
    </div>
  );
}

export default AuthContainer;
