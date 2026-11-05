import { useState, useEffect, type SubmitEvent } from "react";

import AuthContainer from "../components/AuthContainer";
import ErrorMessage from "../components/ErrorMessage";

import { Link, useNavigate, useLocation } from "react-router-dom";

import { useAuth } from "../auth/authContext";
import { getHomeRoute } from "../auth/authRoutes";

export default function LoginPage() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const passwordResetSuccessful = location.state?.passwordReset === true;

  const [showResetSuccess, setShowResetSuccess] = useState(
    passwordResetSuccessful,
  );

  useEffect(() => {
    if (!passwordResetSuccessful) {
      return;
    }

    navigate("/login", {
      replace: true,
      state: null,
    });
  }, [navigate, passwordResetSuccessful]);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (isLoading) {
      return;
    }

    setErrorMsg("");
    const normalizedUsername = userName.trim();

    if (!password || !normalizedUsername) {
      setErrorMsg("A felhasználónév vagy a jelszó mező üres.");
      return;
    }

    try {
      setIsloading(true);

      //Bejelentkezés kérés küldése
      const user = await login(normalizedUsername, password);

      navigate(getHomeRoute(user.role), {
        replace: true,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "A bejelentkezés sikertelen.",
      );
    } finally {
      setIsloading(false);
    }
  }

  return (
    <AuthContainer title="Bejelentkezés">
      <form onSubmit={handleSubmit}>
        <div className="mb-3 form-floating">
          <input
            type="text"
            id="userName"
            value={userName}
            className="form-control"
            onChange={(e) => setUserName(e.target.value)}
            disabled={isLoading}
            placeholder=""
            autoComplete="username"
            required
          />
          <label htmlFor="userName" className="form-label">
            Felhasználónév
          </label>
        </div>

        <div className="input-group">
          <div className="form-floating">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              value={password}
              className="form-control mb-3 password-dots"
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Jelszó"
              autoComplete="current-password"
              disabled={isLoading}
              required
            />
            <label htmlFor="password" className="form-label">
              Jelszó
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
            ></i>
          </button>
        </div>

        {errorMsg && <ErrorMessage message={errorMsg} />}
        {showResetSuccess && (
          <div
            className="alert alert-success alert-dismissible text-center mb-3 py-2 px-3 position-relative"
            role="status"
          >
            A jelszó sikeresen megváltozott.
            <button
              type="button"
              className="btn-close"
              aria-label="Üzenet bezárása"
              onClick={() => setShowResetSuccess(false)}
            ></button>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-100 fw-bold"
          disabled={isLoading}
        >
          {isLoading ? "Bejelentkezés..." : "Bejelentkezés"}
        </button>
        <div className="text-center small pt-2">
          <Link
            to="/forgot-password"
            className="text-secondary text-decoration-underline"
          >
            Elfelejtetted a jelszavadat?
          </Link>
        </div>
      </form>
    </AuthContainer>
  );
}
