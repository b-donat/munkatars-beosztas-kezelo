import { useState } from "react";

import Modal from "../common/Modal";
import ErrorMessage from "../ErrorMessage";

import { createAdminUser, type AdminUser } from "../../api/adminApi";

import type { UserRole } from "../../types/auth";

import { formatUserRole, USER_ROLES } from "../../utils/roleFormat";

interface AdminUserCreatePopupProps {
  open: boolean;
  onClose: () => void;
  onCreated: (user: AdminUser) => void;
}

export default function AdminUserCreatePopup({
  open,
  onClose,
  onCreated,
}: AdminUserCreatePopupProps) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");

  const [role, setRole] = useState<UserRole>("MAINTENANCE_WORKER");

  const [errorMsg, setErrMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function resetForm() {
    setUsername("");
    setLastName("");
    setFirstName("");
    setEmail("");
    setRole("MAINTENANCE_WORKER");
    setErrMsg("");
  }

  function handleClose() {
    if (isLoading) {
      return;
    }

    resetForm();
    onClose();
  }

  async function handleCreate() {
    if (isLoading) {
      return;
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const normalizedLastName = lastName.trim();
    const normalizedFirstName = firstName.trim();

    if (
      !normalizedUsername ||
      !normalizedEmail ||
      !normalizedLastName ||
      !normalizedFirstName
    ) {
      setErrMsg("Tölts ki az összes mezőt.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrMsg("Érvénytelen e-mail-cím.");
      return;
    }

    setIsLoading(true);
    setErrMsg("");

    try {
      const createdUser = await createAdminUser({
        username: normalizedUsername,
        lastName: normalizedLastName,
        firstName: normalizedFirstName,
        email: normalizedEmail,
        role,
      });

      resetForm();
      onCreated(createdUser);
    } catch (err) {
      setErrMsg(
        err instanceof Error
          ? err.message
          : "A felhasználó létrehozása sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <Modal
      id="create-user"
      open={open}
      title="Új felhasználó"
      confirmText="Létrehozás"
      isLoading={isLoading}
      confirmDisabled={
        !username.trim() ||
        !lastName.trim() ||
        !firstName.trim() ||
        !email.trim()
      }
      onConfirm={() => void handleCreate()}
      onClose={handleClose}
    >
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrMsg("")} />
      )}

      <div className="form-floating mb-3">
        <input
          type="text"
          id="create-user-username"
          className="form-control"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Felhasználónév"
          minLength={3}
          maxLength={32}
          disabled={isLoading}
          required
        />
        <label htmlFor="create-user-username">Felhasználónév</label>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-6">
          <div className="form-floating">
            <input
              type="text"
              id="create-user-last-name"
              className="form-control"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Vezetéknév"
              maxLength={100}
              disabled={isLoading}
              required
            />
            <label htmlFor="create-user-last-name">Vezetéknév</label>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="form-floating">
            <input
              type="text"
              id="create-user-first-name"
              className="form-control"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Keresztnév"
              maxLength={100}
              disabled={isLoading}
              required
            />
            <label htmlFor="create-user-first-name">Keresztnév</label>
          </div>
        </div>
      </div>

      <div className="form-floating mb-3">
        <input
          type="email"
          id="create-user-email"
          className="form-control"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-mail"
          disabled={isLoading}
          required
        />
        <label htmlFor="create-user-email">E-mail</label>
      </div>

      <div className="form-floating">
        <select
          id="create-user-role"
          className="form-select"
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          disabled={isLoading}
        >
          {USER_ROLES.map((userRole) => (
            <option key={userRole} value={userRole}>
              {formatUserRole(userRole)}
            </option>
          ))}
        </select>
        <label htmlFor="create-user-role">Szerepkör</label>
      </div>
    </Modal>
  );
}
