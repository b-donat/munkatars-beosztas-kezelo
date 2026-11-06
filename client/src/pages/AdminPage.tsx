import { useState, useEffect } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import ErrorMessage from "../components/ErrorMessage";
import { formatUserRole } from "../utils/roleFormat";
import { useAuth } from "../auth/authContext";

import {
  getAdminUsers,
  type AdminUser,
  setAdminUserStatus,
} from "../api/adminApi";

import AdminUserCreatePopup from "../components/admin/CreateAdminUserPopup";

import "./adminPage.css";
export default function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);

  const [loading, setLoading] = useState(true);

  const [errorMsg, setErrorMsg] = useState("");

  const [isChangingUserId, setIsChangingUserId] = useState<number | null>(null);

  const [createUserOpen, setCreateUserOpen] = useState(false);

  const { user: currentUser } = useAuth();

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      setLoading(true);
      setErrorMsg("");

      try {
        const loadedUsers = await getAdminUsers();

        if (active) {
          setUsers(loadedUsers);
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "A felhasználók betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    void loadUsers();

    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(user: AdminUser) {
    if (isChangingUserId !== null) {
      return;
    }

    setIsChangingUserId(user.id);
    setErrorMsg("");

    try {
      const updatedUser = await setAdminUserStatus(user.id, !user.isActive);

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser.id === updatedUser.id ? updatedUser : currentUser,
        ),
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "A felhasználó állapotának módosítása sikertelen.",
      );
    } finally {
      setIsChangingUserId(null);
    }
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Admin" />

      <PageContainer wide>
        <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
          <h2 className="h4 mb-0">Felhasználók</h2>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCreateUserOpen(true)}
          >
            <i className="bi bi-person-plus-fill me-2" aria-hidden="true" />
            Új felhasználó
          </button>
        </div>
        {errorMsg && (
          <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
        )}

        {loading ? (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              role="status"
              aria-label="Felhasználók betöltése"
            />
          </div>
        ) : users.length === 0 ? (
          <div className="alert alert-info text-center" role="status">
            Nincs megjeleníthető felhasználó.
          </div>
        ) : (
          <div className="table-responsive rounded-3 shadow-sm">
            <table className="table table-striped table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th className="px-3 py-2">Név</th>
                  <th className="px-3 py-2">Felhasználónév</th>
                  <th className="px-3 py-2">E-mail</th>
                  <th className="px-3 py-2">Szerepkör</th>
                  <th className="px-3 py-2">Állapot</th>
                  <th className="px-3 py-2 text-end">Művelet</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => {
                  const isCurrentUser = currentUser?.id === user.id;

                  return (
                    <tr key={user.id}>
                      <td className="px-3 py-2">
                        {user.lastName} {user.firstName}
                      </td>
                      <td className="px-3 py-2">{user.username}</td>
                      <td className="px-3 py-2">{user.email}</td>
                      <td className="px-3 py-2">{formatUserRole(user.role)}</td>

                      <td className="px-3 py-2">
                        <span
                          className={`badge admin-status-badge ${user.isActive ? "text-bg-success" : "text-bg-secondary"}`}
                        >
                          {user.isActive ? "Aktív" : "Inaktív"}
                        </span>
                      </td>

                      <td className="px-3 py-2 text-end">
                        <button
                          type="button"
                          className={`btn  btn-sm admin-action-button ${user.isActive ? "btn-outline-danger" : "btn-outline-success"}`}
                          disabled={isChangingUserId !== null || isCurrentUser}
                          onClick={() => void handleStatusChange(user)}
                          title={
                            isCurrentUser
                              ? "A saját fiók nem deaktiválható."
                              : undefined
                          }
                        >
                          {isCurrentUser
                            ? "Saját fiók"
                            : isChangingUserId === user.id
                              ? "Mentés..."
                              : user.isActive
                                ? "Deaktiválás"
                                : "Aktiválás"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </PageContainer>

      <AdminUserCreatePopup
        open={createUserOpen}
        onClose={() => setCreateUserOpen(false)}
        onCreated={(createdUser) => {
          setUsers((currentUser) =>
            [...currentUser, createdUser].sort((first, second) =>
              `${first.lastName} ${first.firstName}`.localeCompare(
                `${second.lastName} ${second.firstName}`,
                "hu",
              ),
            ),
          );
          setCreateUserOpen(false);
        }}
      />
    </div>
  );
}
