import { useEffect, useRef, useState } from "react";
import "./header.css";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../auth/authContext";

import { formatUserRole } from "../utils/roleFromat";

interface HeaderProps {
  pageTitle: string;
}

export default function Header({ pageTitle }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutErr, setLogoutErr] = useState<string | null>(null);

  const monogram = user
    ? `${user.lastName.charAt(0)}${user.firstName.charAt(0)}`.toUpperCase()
    : "?";

  function toggleMenu() {
    setMenuOpen((prev) => {
      const nextOpen = !prev;

      if (nextOpen) {
        setLogoutErr(null);
      }
      return nextOpen;
    });
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    if (loggingOut) {
      return;
    }

    setLoggingOut(true);
    setLogoutErr(null);

    try {
      await logout();
      closeMenu();

      navigate("/login", {
        replace: true,
      });
    } catch (err) {
      setLogoutErr(
        err instanceof Error ? err.message : "Sikertelen kijelentkezés.",
      );
    } finally {
      setLoggingOut(false);
    }
  }

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    function handleOutsideClick(event: MouseEvent) {
      const clickedElement = event.target as Node;

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(clickedElement)
      ) {
        closeMenu();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="bg-primary text-white shadow p-1">
      <div className="container-fluid px-3">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10 col-xl-9 col-xxl-8">
            <div className="d-flex align-items-center justify-content-between py-1">
              {/* Bal*/}
              <div className="d-flex align-items-center gap-2 gap-md-3">
                <img
                  src="/eto_logo.png"
                  alt="ETO logó"
                  className="header-logo"
                />
                <h1 className="header-title fw-bold mb-0">{pageTitle}</h1>
              </div>

              {/* Jobb*/}
              <div ref={dropdownRef} className="dropdown position-relative">
                <button
                  type="button"
                  className="btn border-0 p-0 text-white d-flex align-items-center gap-2"
                  onClick={toggleMenu}
                  aria-label={
                    menuOpen ? "Profilmenü bezárása" : "Profilmenü megnyitása"
                  }
                  aria-expanded={menuOpen}
                  aria-controls="profile-menu"
                  aria-haspopup="menu"
                >
                  <span className="avatar bg-white text-primary rounded-circle d-inline-flex align-items-center justify-content-center fw-bold">
                    {monogram}
                  </span>

                  <i
                    className={`bi bi-chevron-down fs-5 menu-arrow ${
                      menuOpen ? "menu-arrow-open" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {menuOpen && (
                  <div
                    id="profile-menu"
                    className={`profile-menu dropdown-menu position-absolute top-100 end-0 mt-3 p-0 border shadow-lg overflow-hidden ${
                      menuOpen ? "show" : ""
                    }`}
                    role="menu"
                  >
                    <div className="p-3 pb-2 border-bottom">
                      <div className="profile-name fw-bold text-break">
                        {user && (
                          <>
                            {user?.lastName} {user?.firstName}
                          </>
                        )}
                      </div>

                      <div className="small text-secondary fw-bold mt-1">
                        {user ? formatUserRole(user.role) : ""}
                      </div>
                    </div>

                    {logoutErr && (
                      <div
                        className="alert alert-danger small m-2 p-2"
                        role="alert"
                      >
                        {logoutErr}
                      </div>
                    )}

                    <button
                      type="button"
                      className="dropdown-item text-danger fw-bold px-3 py-2"
                      onClick={() => void handleLogout()}
                      role="menuitem"
                      disabled={loggingOut}
                    >
                      <i
                        className="bi bi-box-arrow-right me-2"
                        aria-hidden="true"
                      />
                      {loggingOut ? "Kijelentkezés..." : "Kijelentkezés"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
