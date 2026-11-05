import { useState } from "react";
import AuthContainer from "../components/AuthContainer";
import ErrorMessage from "../components/ErrorMessage";
import { useNavigate } from "react-router-dom";
import { forgotPassword } from "../api/authApi";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();

    if (isLoading) {
      return;
    }

    setErrorMsg("");

    const username = identifier.trim();

    if (!username) {
      setErrorMsg("Add meg a felhasználóneved.");

      return;
    }

    setIsLoading(true);

    try {
      await forgotPassword(username);

      navigate("/verify-otp", {
        state: {
          username,
        },
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Az ellenőrző kód igénylése sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthContainer title="Elfelejtett jelszó">
      <form onSubmit={handleSubmit}>
        <div className="mb-3 form-floating">
          <input
            type="text"
            id="username"
            value={identifier}
            className="form-control"
            onChange={(u) => setIdentifier(u.target.value)}
            placeholder=""
            disabled={isLoading}
            autoComplete="username"
            required
          />
          <label htmlFor="username" className="form-label">
            Felhasználónév
          </label>
        </div>

        {errorMsg && <ErrorMessage message={errorMsg} />}

        <button
          type="submit"
          className="btn btn-primary w-100 fw-bold"
          disabled={isLoading}
        >
          {isLoading ? "Kód igénylése..." : "Folytatás"}
        </button>
      </form>
    </AuthContainer>
  );
}
