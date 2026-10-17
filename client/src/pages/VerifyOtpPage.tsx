import { useState } from "react";
import AuthContainer from "../components/AuthContainer";

export default function VerifyOtpPage() {
  const [errorMsg, setErrorMsg] = useState("");
  const [countDown, setCountdown] = useState(30);
  const [otp, setOtp] = useState("");

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!otp.trim()) {
      setErrorMsg("Kérjük adja meg az ellenőrző kódot");
      return;
    }

    if (otp.length !== 6) {
      setErrorMsg("A megadott kód nem 6 karakter hosszú");
      return;
    }

    console.log("ok", otp);
    // POST auth otp
    setCountdown(30);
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
        {errorMsg && (
          <div className="alert-danger alert mb-3 text-center">{errorMsg}</div>
        )}

        <button type="submit" className="btn btn-primary w-100 fw-bold">
          Ellenőrzés
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary w-100 mt-3"
          disabled={countDown > 0}
        >
          {countDown > 0 ? `Új kód küldése (${countDown})` : "Új kód küldése"}
        </button>
        <p className="text-center small mt-3">
          Add meg az emailben kapott ellenőrző kódodat
        </p>
      </form>
    </AuthContainer>
  );
}
