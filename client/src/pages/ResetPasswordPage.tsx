import { useState, type SubmitEvent } from "react";

import { Navigate, useLocation, useNavigate } from "react-router-dom";

import AuthContainer from "../components/AuthContainer";
import ErrorMessage from "../components/ErrorMessage";

import { resetPassword } from "../api/authApi";

interface ResetPasswordLocationState {
  username?: string;
  otp?: string;
}

function checkPasswordStrength(password: string) {
  let strength = 0;

  if (/[a-z]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^a-zA-Z0-9]/.test(password)) strength++;

  if (password.length >= 12) strength++;
  if (password.length >= 16) strength++;
  if (password.length >= 20) strength++;

  if (strength < 3) return { strengthText: "Gyenge", color: "danger" };
  if (strength < 5) return { strengthText: "Közepes", color: "warning" };
  return { strengthText: "Erős", color: "success" };
}

export default function ResetPasswordPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const passwordStrength = checkPasswordStrength(password);

  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as ResetPasswordLocationState | null;

  const username = typeof state?.username === "string" ? state.username : "";
  const otp = typeof state?.otp === "string" ? state.otp : "";

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (isLoading) {
      return;
    }

    setErrorMsg("");

    if (!password || !password2) {
      setErrorMsg("Töltsd ki mind a két mezőt.");
      return;
    }

    if (password.length < 12) {
      setErrorMsg(
        "Az új jelszónak legalább 12 karakter hosszúnak kell lennie.",
      );
      return;
    }

    if (password !== password2) {
      setErrorMsg("A megadott jelszavak nem egyeznek.");
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword(username, otp, password);

      navigate("/login", {
        replace: true,
        state: {
          passwordReset: true,
        },
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "A jelszó módosítása sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (!username || !/^\d{6}$/.test(otp)) {
    return <Navigate to="/forgot-password" replace />;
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
              className="form-control mb-3 password-dots"
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Jelszó"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              disabled={isLoading}
              required
            />
            <label htmlFor="password" className="form-label">
              Új jelszó
            </label>
          </div>
          <button
            type="button"
            className="input-group-text bg-white mb-3"
            onClick={() => setShowPassword((c) => !c)}
            disabled={isLoading}
            aria-label={
              showPassword ? "Jelszó elrejtése" : "Jelszó megjelenítése"
            }
            aria-pressed={showPassword}
          >
            <i
              className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}
              aria-hidden="true"
            />
          </button>
        </div>
        <div>
          {password && (
            <div
              className={`small mb-3 fw-semibold text-${passwordStrength.color}`}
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
            className="form-control mb-3 password-dots"
            onChange={(e) => setPassword2(e.target.value)}
            placeholder="Új jelszó megerősítése"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            disabled={isLoading}
            required
          />
          <label htmlFor="password2" className="form-label">
            Jelszó megerősítése
          </label>
        </div>
        {password2 && (
          <div
            className={`small mb-3 fw-semibold mt-n2 ${password === password2 ? "text-success" : "text-danger"}`}
          >
            {password === password2
              ? "A jelszavak egyeznek"
              : "A jelszavak nem egyeznek"}
          </div>
        )}

        {errorMsg && <ErrorMessage message={errorMsg} />}

        <button
          type="submit"
          className="btn btn-primary w-100 fw-bold"
          disabled={password !== password2 || isLoading || password.length < 12}
        >
          {isLoading ? "Mentés..." : "Mentés"}
        </button>
      </form>
    </AuthContainer>
  );
}
