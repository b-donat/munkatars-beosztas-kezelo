import { useState, useEffect } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import ErrorMessage from "../components/ErrorMessage";
import { formatUserRole } from "../utils/roleFormat";
import { useAuth } from "../auth/authContext";

import { getAdminUsers, type AdminUser } from "../api/adminApi";

import AdminUserCreatePopup from "../components/admin/CreateAdminUserPopup";

import UpdateAdminUserPopup from "../components/admin/UpdateAdminUserPopup";

import "./adminPage.css";
export default function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);

  const [loading, setLoading] = useState(true);

  const [errorMsg, setErrorMsg] = useState("");

  const [createUserOpen, setCreateUserOpen] = useState(false);

  const [updateUser, setUpdateUser] = useState<AdminUser | null>(null);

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
                  <th className="px-3 py-2 text-end">Módosítás</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => {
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

                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary edit-icon-button d-inline-flex align-items-center justify-content-center"
                          onClick={() => setUpdateUser(user)}
                          aria-label={`${user.lastName} ${user.firstName} szerkesztése`}
                          title="Felhasználó szerkesztése"
                        >
                          <i
                            className="bi bi-pencil-square"
                            aria-hidden="true"
                          />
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

      {updateUser && (
        <UpdateAdminUserPopup
          key={updateUser.id}
          user={updateUser}
          onClose={() => setUpdateUser(null)}
          open
          isCurrentUser={currentUser?.id === updateUser.id}
          onUpdated={(updatedUser) => {
            setUsers((currentUsers) =>
              currentUsers
                .map((currentUser) =>
                  currentUser.id === updatedUser.id ? updatedUser : currentUser,
                )
                .sort((first, second) =>
                  `${first.lastName} ${first.firstName}`.localeCompare(
                    `${second.lastName} ${second.firstName}`,
                    "hu",
                  ),
                ),
            );

            setUpdateUser(null);
          }}
        />
      )}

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
