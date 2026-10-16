import { useState } from "react";
import AuthContainer from "../components/AuthContainer";

export default function ResetPasswordPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!password || !password2) {
      setErrorMsg("Kérjük töltse ki mind a két mezőt");
      return;
    }

    if (!password !== !password2) {
      setErrorMsg("A megadott jelszavak nem egyeznek");
    }

    // POST reset password
  }

  return (
    <AuthContainer title="Új jelszó beállítása">
      <form onSubmit={handleSubmit}>
        <div className="mb-3 form-floating">
          <input
            type="text"
            id="email"
            value={password}
            className="form-control"
            onChange={(u) => setPassword(u.target.value)}
            placeholder=""
          />
          <label htmlFor="email" className="form-label">
            Jelszó
          </label>
        </div>
        <div className="mb-3 form-floating">
          <input
            type="text"
            id="password2"
            value={password2}
            className="form-control"
            onChange={(u) => setPassword2(u.target.value)}
            placeholder=""
          />
          <label htmlFor="email" className="form-label">
            Emlékeztető jelszó
          </label>
        </div>
        {errorMsg && (
          <div className="alert-danger alert mb-3 text-center">{errorMsg}</div>
        )}

        <button type="submit" className="btn btn-primary w-100 fw-bold">
          Mentés
        </button>
      </form>
    </AuthContainer>
  );
}
