import { useState } from "react";
import AuthContainer from "../components/AuthContainer";

export default function LoginPage() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!password || !userName) {
      setErrorMsg("A felhasználónév vagy a jelszó mező üres");
      return;
    }

    console.log("Bejelentkezés", { userName, password });
  }
  //login api

  return (
    <AuthContainer title="Bejelentkezés">
      <form onSubmit={handleSubmit}>
        <div className="mb-3 form-floating">
          <input
            type="text"
            id="userName"
            value={userName}
            className="form-control"
            onChange={(u) => setUserName(u.target.value)}
            placeholder=""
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

        {errorMsg && <div className="alert-danger alert mb-3">{errorMsg}</div>}

        <button type="submit" className="btn btn-primary w-100 fw-bold">
          Bejelentkezés
        </button>
        <div className="text-center small pt-2 text-decoration-underline">
          <a
            href="forgot-password"
            className="text-secondary text-decoration-none"
          >
            Elfelejtetted a jelszavadat?
          </a>
        </div>
      </form>
    </AuthContainer>
  );
}
