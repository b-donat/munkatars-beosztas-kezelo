import { useState } from "react";
import AuthContainer from "../components/AuthContainer";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!email) {
      setErrorMsg("Kérjük adja meg az email-címét");
      return;
    }

    //Egyedi email hiba üzenet ide
  }

  return (
    <AuthContainer title="Elfelejtett jelszó">
      <form onSubmit={handleSubmit}>
        <div className="mb-3 form-floating">
          <input
            type="email"
            id="email"
            value={email}
            className="form-control"
            onChange={(u) => setEmail(u.target.value)}
            placeholder=""
          />
          <label htmlFor="email" className="form-label">
            Felhasználónév vagy email
          </label>
        </div>

        {errorMsg && (
          <div className="alert-danger alert mb-3 text-center">{errorMsg}</div>
        )}

        <button type="submit" className="btn btn-primary w-100 fw-bold">
          Folytatás
        </button>
      </form>
    </AuthContainer>
  );
}
