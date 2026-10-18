import { useState } from "react";
import { useEffect } from "react";
import AuthContainer from "../components/AuthContainer";
import ErrorMessage from "../components/ErrorMessage";

export default function VerifyOtpPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [emailSendCountDown, setEmailSendCountDown] = useState(30);
  const [otp, setOtp] = useState("");

  useEffect(() => {
    if (emailSendCountDown <= 0) return;

    const timer = setInterval(() => {
      setEmailSendCountDown((t) => t - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [emailSendCountDown]);

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!otp.trim()) {
      setErrorMsg("Kérjük adja meg az ellenőrző kódot");
      return;
    }

    if (otp.length < 6) {
      setErrorMsg("A megadott kód nem 6 karakter hosszú");
      return;
    }

    console.log("ok", otp);
    // POST auth otp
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
            maxLength={6}
            onChange={(o) => {
              const v = o.target.value.replace(/\D/g, "");
              setOtp(v);

              if (otp.length === 6) {
                o.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="••••••"
          />
        </div>
        {errorMsg && <ErrorMessage message={errorMsg} />}
        <button type="submit" className="btn btn-primary w-100 fw-bold">
          Ellenőrzés
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary w-100 mt-3"
          disabled={emailSendCountDown > 0}
        >
          {emailSendCountDown > 0 ? (
            <>
              Új kód küldése (
              <span className="countdown">{emailSendCountDown}</span>)
            </>
          ) : (
            "Új kód küldése"
          )}
        </button>
        <p className="text-center small mt-3">
          Add meg az emailben kapott ellenőrző kódododat
        </p>
      </form>
    </AuthContainer>
  );
}
