import { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import AuthContainer from "../components/AuthContainer";
import axios from "axios";
import ErrorMessage from "../components/ErrorMessage";

export default function LoginPage() {
  //Űrlap mezők állítása
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!password.trim() || !userName.trim()) {
      setErrorMsg("A felhasználónév vagy a jelszó mező üres");
      return;
    }

    try {
      setIsloading(true);

      //Bejelentkezés kérés küldése
      const response = await axios.post(
        "api/auth/login",
        {
          userName: userName.trim(),
          password,
        },
        {
          withCredentials: true,
        },
      );
      console.log("Sikeres bejelentkezés", response.data);
    } catch (err) {
      console.log("Hibás felhasználónév vagy jelszó", err);
      setErrorMsg("Hibás felhasználónév vagy jelszó");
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
            onChange={(u) => setUserName(u.target.value)}
            placeholder=""
            autoComplete="username"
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
              className="form-control mb-3 password-input"
              onChange={(p) => setPassword(p.target.value)}
              placeholder="Jelszó"
              autoComplete="current-password"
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

        {errorMsg && <ErrorMessage message={errorMsg} />}

        <button
          type="submit"
          className="btn btn-primary w-100 fw-bold"
          disabled={isLoading}
        >
          {isLoading ? "Bejelentkezés..." : "Bejelentkezés"}
        </button>
        <div className="text-center small pt-2 text-decoration-underline">
          <Link
            to="/forgot-password"
            className="text-secondary text-decoration-none"
          >
            Elfelejtetted a jelszavadat?
          </Link>
        </div>
      </form>
    </AuthContainer>
  );
}
