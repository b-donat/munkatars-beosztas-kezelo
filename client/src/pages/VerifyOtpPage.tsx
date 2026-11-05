import { useState, useEffect, type SubmitEvent } from "react";

import { Navigate, useLocation, useNavigate } from "react-router-dom";

import AuthContainer from "../components/AuthContainer";
import ErrorMessage from "../components/ErrorMessage";

import { verifyOtp, forgotPassword } from "../api/authApi";

interface VerifyOtpLocationState {
  username?: string;
}

export default function VerifyOtpPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [emailSendCountDown, setEmailSendCountDown] = useState(30);
  const [otp, setOtp] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [isResending, setIsResending] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as VerifyOtpLocationState | null;

  const username = typeof state?.username === "string" ? state.username : "";

  useEffect(() => {
    if (emailSendCountDown <= 0) return;

    const timer = window.setTimeout(() => {
      setEmailSendCountDown((current) => current - 1);
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [emailSendCountDown]);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (isLoading || isResending) {
      return;
    }

    setErrorMsg("");

    const normalizedOtp = otp.trim();

    if (!/^\d{6}$/.test(normalizedOtp)) {
      setErrorMsg("A megadott kód nem 6 karakter hosszú");
      return;
    }

    setIsLoading(true);

    try {
      await verifyOtp(username, normalizedOtp);

      navigate("/reset-password", {
        state: {
          username,
          otp: normalizedOtp,
        },
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Nem sikerült ellenőrizni a megadott kódot.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (emailSendCountDown > 0 || isLoading || isResending) {
      return;
    }

    setErrorMsg("");
    setIsResending(true);

    try {
      await forgotPassword(username);

      setOtp("");
      setEmailSendCountDown(30);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Sikertelen új ellenőrző kód igénylés.",
      );
    } finally {
      setIsResending(false);
    }
  }

  if (!username) {
    return <Navigate to="/forgot-password" replace />;
  }

  return (
    <AuthContainer title="Ellenőrző kód">
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <input
            type="text"
            id="otp"
            value={otp}
            className="form-control otp-input"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            pattern="[0-9]{6}"
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "");
              setOtp(value);
            }}
            placeholder="••••••"
            disabled={isLoading || isResending}
            aria-label="Hatjegyű ellenőrző kód"
            required
          />
        </div>

        {errorMsg && <ErrorMessage message={errorMsg} />}

        <button
          type="submit"
          className="btn btn-primary w-100 fw-bold"
          disabled={isResending || isLoading || otp.length !== 6}
        >
          {isLoading ? "Ellenőrzés..." : "Ellenőrzés"}
        </button>

        <button
          type="button"
          className="btn btn-outline-eto-gold w-100 mt-3"
          disabled={isResending || isLoading || emailSendCountDown > 0}
          onClick={() => void handleResend()}
        >
          {isResending
            ? "Új kód küldése..."
            : emailSendCountDown > 0
              ? `Új kód küldése (${emailSendCountDown})`
              : "Új kód küldése"}
        </button>
        <p className="text-center small mt-3">
          Add meg az emailben kapott ellenőrző kódododat
        </p>
      </form>
    </AuthContainer>
  );
}
