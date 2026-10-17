import { useState } from "react";
import AuthContainer from "../components/AuthContainer";

export default function ResetPasswordPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const passwordStrength = checkPasswordStrength(password);

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!password || !password2) {
      setErrorMsg("Kérjük töltse ki mind a két mezőt");
      return;
    }

    if (password !== password2) {
      setErrorMsg("A megadott jelszavak nem egyeznek");
      return;
    }
    if (passwordStrength.strengthText === "Gyenge") {
      setErrorMsg("A megadott jelszó túl gyenge");
      return;
    }

    // POST reset password
  }

  function checkPasswordStrength(password: string) {
    let strength = 0;

    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    if (password.length > 10) strength++;
    if (password.length > 12) strength++;
    if (password.length > 16) strength++;

    if (strength < 3) return { strengthText: "Gyenge", color: "danger" };
    if (strength < 5) return { strengthText: "Közepes", color: "warning" };
    return { strengthText: "Erős", color: "success" };
  }

  return (
    <AuthContainer title="Új jelszó beállítása">
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <div className="form-floating">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              value={password}
              className="form-control mb-3"
              onChange={(p) => setPassword(p.target.value)}
              placeholder="Jelszó"
            />
            <label htmlFor="password" className="form-label">
              Jelszó
            </label>
          </div>
          <button
            type="button"
            className="input-group-text bg-white mb-3"
            onClick={() => setShowPassword(!showPassword)}
          >
            <i className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
          </button>
        </div>
        <div>
          {password && (
            <div
              className={`small mt-1 fw-semibold text-${passwordStrength.color}`}
            >
              Jelszó erőssége: {passwordStrength.strengthText}
            </div>
          )}
        </div>
        <div className="form-floating">
          <input
            type={showPassword ? "text" : "password"}
            id="password2"
            value={password2}
            className="form-control mb-3"
            onChange={(p2) => setPassword2(p2.target.value)}
            placeholder=""
          />
          <label htmlFor="password2" className="form-label">
            Jelszó megerősítése
          </label>
        </div>
        {password2 && (
          <div
            className={`small mt-1 fw-semibold mt-n2 ${password === password2 ? "text-success" : "text-danger"}`}
          >
            {password === password2
              ? "A jelszavak egyeznek"
              : "A jelszavak nem egyeznek"}
          </div>
        )}

        {errorMsg && (
          <div className="alert-danger alert mb-3 text-center">{errorMsg}</div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-100 fw-bold"
          disabled={password !== password2}
        >
          Mentés
        </button>
      </form>
    </AuthContainer>
  );
}
