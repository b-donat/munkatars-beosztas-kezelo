import { useState } from "react";

import Modal from "../common/Modal";
import ErrorMessage from "../ErrorMessage";

import {
  updateAdminUser,
  type AdminUser,
  setAdminUserStatus,
} from "../../api/adminApi";

import type { UserRole } from "../../types/auth";

import { formatUserRole, USER_ROLES } from "../../utils/roleFormat";

import ConfirmPopup from "../ConfirmPopup";

interface UpdateAdminUserPopupProps {
  open: boolean;
  user: AdminUser | null;
  onClose: () => void;
  onUpdated: (user: AdminUser) => void;
  isCurrentUser: boolean;
}

export default function UpdateAdminUserPopup({
  open,
  user,
  onClose,
  onUpdated,
  isCurrentUser,
}: UpdateAdminUserPopupProps) {
  if (!open || !user) {
    return null;
  }

  return (
    <EditAdminUserForm
      key={user.id}
      open={open}
      user={user}
      isCurrentUser={isCurrentUser}
      onClose={onClose}
      onUpdated={onUpdated}
    />
  );
}

interface EditAdminUserFormProps {
  open: boolean;
  user: AdminUser;
  isCurrentUser: boolean;
  onClose: () => void;
  onUpdated: (user: AdminUser) => void;
}

function EditAdminUserForm({
  open,
  user,
  isCurrentUser,
  onClose,
  onUpdated,
}: EditAdminUserFormProps) {
  const [lastName, setLastName] = useState(user.lastName);

  const [firstName, setFirstName] = useState(user.firstName);

  const [email, setEmail] = useState(user.email);

  const [role, setRole] = useState<UserRole>(user.role);

  const [errorMsg, setErrorMsg] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [showStatusConfirm, setShowStatusConfirm] = useState(false);

  const [showUpdateConfirm, setShowUpdateConfirm] = useState(false);

  async function confirmUpdate() {
    if (isLoading) {
      return;
    }

    const normalizedLastName = lastName.trim();
    const normalizedFirstName = firstName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    setIsLoading(true);
    setErrorMsg("");

    try {
      const updatedUser = await updateAdminUser(user.id, {
        lastName: normalizedLastName,
        firstName: normalizedFirstName,
        email: normalizedEmail,
        role,
      });

      setShowUpdateConfirm(false);
      onUpdated(updatedUser);
    } catch (error) {
      setShowUpdateConfirm(false);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A felhasználó módosítása sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleUpdateRequest() {
    if (isLoading) {
      return;
    }

    const normalizedLastName = lastName.trim();
    const normalizedFirstName = firstName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedLastName || !normalizedFirstName || !normalizedEmail) {
      setErrorMsg("Töltsd ki az összes mezőt.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMsg("Érvénytelen e-mail-cím.");
      return;
    }

    setErrorMsg("");
    setShowUpdateConfirm(true);
  }

  async function handleStatusChange() {
    if (isLoading || isCurrentUser) {
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const updatedUser = await setAdminUserStatus(user.id, !user.isActive);

      setShowStatusConfirm(false);
      onUpdated(updatedUser);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A felhasználó állapotának módosítása sikertelen.",
      );

      setShowStatusConfirm(false);
    } finally {
      setIsLoading(false);
    }
  }

  function handleClose() {
    if (isLoading) {
      return;
    }

    setShowStatusConfirm(false);
    setShowUpdateConfirm(false);
    setErrorMsg("");
    onClose();
  }

  const valuesUnchanged =
    lastName.trim() === user.lastName &&
    firstName.trim() === user.firstName &&
    email.trim().toLowerCase() === user.email.toLowerCase() &&
    role === user.role;

  return (
    <>
      <Modal
        id={`edit-user-${user.id}`}
        open={open && !showStatusConfirm && !showUpdateConfirm}
        title="Felhasználó szerkesztése"
        confirmText="Módosítás"
        loadingText="Módosítás..."
        isLoading={isLoading}
        confirmDisabled={
          !lastName.trim() ||
          !firstName.trim() ||
          !email.trim() ||
          valuesUnchanged
        }
        footerStart={
          <button
            type="button"
            className={`btn ${
              user.isActive ? "btn-outline-danger" : "btn-outline-success"
            }`}
            disabled={isLoading || isCurrentUser}
            onClick={() => setShowStatusConfirm(true)}
            title={
              isCurrentUser ? "A saját fiókod nem deaktiválható." : undefined
            }
          >
            {isCurrentUser
              ? "Saját fiók"
              : user.isActive
                ? "Deaktiválás"
                : "Aktiválás"}
          </button>
        }
        onConfirm={handleUpdateRequest}
        onClose={handleClose}
      >
        {errorMsg && (
          <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
        )}

        <div className="form-floating mb-3">
          <input
            type="text"
            id={`edit-user-${user.id}-username`}
            className="form-control"
            value={user.username}
            placeholder="Felhasználónév"
            disabled
          />

          <label htmlFor={`edit-user-${user.id}-username`}>
            Felhasználónév
          </label>
        </div>

        <div className="row g-3 mb-3">
          <div className="col-12 col-md-6">
            <div className="form-floating">
              <input
                type="text"
                id={`edit-user-${user.id}-last-name`}
                className="form-control"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                placeholder="Vezetéknév"
                maxLength={100}
                disabled={isLoading}
                required
              />

              <label htmlFor={`edit-user-${user.id}-last-name`}>
                Vezetéknév
              </label>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="form-floating">
              <input
                type="text"
                id={`edit-user-${user.id}-first-name`}
                className="form-control"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                placeholder="Keresztnév"
                maxLength={100}
                disabled={isLoading}
                required
              />

              <label htmlFor={`edit-user-${user.id}-first-name`}>
                Keresztnév
              </label>
            </div>
          </div>
        </div>

        <div className="form-floating mb-3">
          <input
            type="email"
            id={`edit-user-${user.id}-email`}
            className="form-control"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="E-mail"
            disabled={isLoading}
            required
          />

          <label htmlFor={`edit-user-${user.id}-email`}>E-mail</label>
        </div>
        <div className="form-floating mb-3">
          <select
            id={`edit-user-${user.id}-role`}
            className="form-select"
            value={role}
            onChange={(event) => setRole(event.target.value as UserRole)}
            disabled={isLoading}
          >
            {USER_ROLES.map((userRole) => (
              <option key={userRole} value={userRole}>
                {formatUserRole(userRole)}
              </option>
            ))}
          </select>

          <label htmlFor={`edit-user-${user.id}-role`}>Szerepkör</label>
        </div>
      </Modal>
      <ConfirmPopup
        open={showStatusConfirm}
        title={
          user.isActive ? "Felhasználó deaktiválása" : "Felhasználó aktiválása"
        }
        message={
          user.isActive
            ? `Biztosan deaktiválod ${user.lastName} ${user.firstName} felhasználót?`
            : `Biztosan aktiválod ${user.lastName} ${user.firstName} felhasználót?`
        }
        confText={user.isActive ? "Deaktiválás" : "Aktiválás"}
        cancText="Mégse"
        confVariant={user.isActive ? "danger" : "primary"}
        loading={isLoading}
        loadingText={user.isActive ? "Deaktiválás..." : "Aktiválás..."}
        onConfirm={() => void handleStatusChange()}
        onClose={() => setShowStatusConfirm(false)}
      />

      <ConfirmPopup
        open={showUpdateConfirm}
        title="Módosítások mentése"
        message={`Biztosan mented ${user.lastName} ${user.firstName} felhasználó módosításait?`}
        confText="Módosítás"
        cancText="Mégse"
        confVariant="primary"
        loading={isLoading}
        loadingText="Módosítás..."
        onConfirm={() => void confirmUpdate()}
        onClose={() => setShowUpdateConfirm(false)}
      />
    </>
  );
}
