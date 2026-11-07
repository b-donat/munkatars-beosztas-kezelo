import { useEffect, useState } from "react";

import ErrorMessage from "../ErrorMessage";
import EmptyState from "../EmptyState";
import SearchInput from "../SearchInput";
import SelectFilter from "../SelectFilter";

import AdminUserCreatePopup from "./CreateAdminUserPopup";
import UpdateAdminUserPopup from "./UpdateAdminUserPopup";

import { getAdminUsers, type AdminUser } from "../../api/adminApi";

import { useAuth } from "../../auth/authContext";

import type { UserRole } from "../../types/auth";

import { formatUserRole, USER_ROLES } from "../../utils/roleFormat";

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

const STATUS_FILTER_OPTIONS: {
  value: StatusFilter;
  label: string;
}[] = [
  {
    value: "ALL",
    label: "Minden állapot",
  },
  {
    value: "ACTIVE",
    label: "Aktív",
  },
  {
    value: "INACTIVE",
    label: "Inaktív",
  },
];

const ROLE_FILTER_OPTIONS: {
  value: UserRole | "ALL";
  label: string;
}[] = [
  {
    value: "ALL",
    label: "Minden szerepkör",
  },
  ...USER_ROLES.map((role) => ({
    value: role,
    label: formatUserRole(role),
  })),
];

interface AdminUsersSectionProps {
  createOpen: boolean;
  onCreateClose: () => void;
}

export default function AdminUsersSection({
  createOpen,
  onCreateClose,
}: AdminUsersSectionProps) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");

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
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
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

  const normalizedSearch = search.trim().toLocaleLowerCase("hu");

  const visibleUsers = users.filter((user) => {
    const searchableText = [
      user.lastName,
      user.firstName,
      user.username,
      user.email,
      formatUserRole(user.role),
    ]
      .join(" ")
      .toLocaleLowerCase("hu");

    const matchesSearch =
      !normalizedSearch || searchableText.includes(normalizedSearch);

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" ? user.isActive : !user.isActive);

    const matchesRole = roleFilter === "ALL" || user.role === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  return (
    <>
      <div className="row g-2 mb-2 align-items-center">
        <div className="col-12 col-lg-6">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Keresés..."
            ariaLabel="Keresés név, felhasználónév vagy e-mail alapján"
          />
        </div>

        <div className="col-6 col-lg-3">
          <SelectFilter
            value={roleFilter}
            options={ROLE_FILTER_OPTIONS}
            onChange={setRoleFilter}
            ariaLabel="Szerepkör szűrése"
          />
        </div>

        <div className="col-6 col-lg-3">
          <SelectFilter
            value={statusFilter}
            options={STATUS_FILTER_OPTIONS}
            onChange={setStatusFilter}
            ariaLabel="Állapot szűrése"
          />
        </div>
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
        <EmptyState
          icon="bi-people"
          message="Nincs megjeleníthető felhasználó."
        />
      ) : visibleUsers.length === 0 ? (
        <EmptyState
          icon={search ? "bi-search" : "bi-funnel"}
          message="Nincs a szűrésnek megfelelő felhasználó."
          action={
            <button
              type="button"
              className="btn btn-outline-eto-gold"
              onClick={() => {
                setSearch("");
                setRoleFilter("ALL");
                setStatusFilter("ALL");
              }}
            >
              Szűrők törlése
            </button>
          }
        />
      ) : (
        <div className="table-responsive rounded-3 shadow-sm">
          <table className="table table-hover align-middle mb-0 admin-table">
            <thead>
              <tr>
                <th className="px-3 py-2 bg-primary text-white">Név</th>
                <th className="px-3 py-2 bg-primary text-white">
                  Felhasználónév
                </th>
                <th className="px-3 py-2 bg-primary text-white">E-mail</th>
                <th className="px-3 py-2 bg-primary text-white">Szerepkör</th>
                <th className="px-3 py-2 text-center bg-primary text-white">
                  Művelet
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleUsers.map((user) => (
                <tr key={user.id}>
                  <td className="px-3 py-0">
                    <div className="d-flex align-items-center gap-2">
                      <span>
                        {user.lastName} {user.firstName}
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-1">{user.username}</td>

                  <td className="px-3 py-1">{user.email}</td>

                  <td className="px-3 py-1">{formatUserRole(user.role)}</td>

                  <td className="px-3 py-1 text-center">
                    <button
                      type="button"
                      className="btn edit-icon-button d-inline-flex align-items-center justify-content-center"
                      onClick={() => setSelectedUser(user)}
                      aria-label={`${user.lastName} ${user.firstName} szerkesztése`}
                      title="Felhasználó szerkesztése"
                    >
                      <i className="bi bi-pencil-square" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedUser && (
        <UpdateAdminUserPopup
          key={selectedUser.id}
          user={selectedUser}
          open
          isCurrentUser={currentUser?.id === selectedUser.id}
          onClose={() => setSelectedUser(null)}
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

            setSelectedUser(null);
          }}
        />
      )}

      <AdminUserCreatePopup
        open={createOpen}
        onClose={onCreateClose}
        onCreated={(createdUser) => {
          setUsers((currentUsers) =>
            [...currentUsers, createdUser].sort((first, second) =>
              `${first.lastName} ${first.firstName}`.localeCompare(
                `${second.lastName} ${second.firstName}`,
                "hu",
              ),
            ),
          );

          onCreateClose();
        }}
      />
    </>
  );
}
