import { useState, type FormEvent } from "react";
import AuthContainer from "../components/AuthContainer";

export default function LoginPage() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg("");

    if (!password || !userName) {
      setErrorMsg("A jelszó vagy az email mező üres");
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
        <div className="mb-3 form-floating">
          <input
            type="password"
            id="password"
            value={password}
            className="form-control"
            onChange={(p) => setPassword(p.target.value)}
            placeholder=""
          />
          <label htmlFor="password" className="form-label">
            Jelszó
          </label>
        </div>

        {errorMsg && <div className="alert-danger alert mb-3">{errorMsg}</div>}

        <button type="submit" className="btn btn-primary w-100">
          Bejelentkezés
        </button>
        <div className="text-center small pt-2 text-decoration-underline">
          <a href="#" className="text-secondary text-decoration-none">
            Elfelejtetted a jelszavadat?
          </a>
        </div>
      </form>
    </AuthContainer>
  );
}
