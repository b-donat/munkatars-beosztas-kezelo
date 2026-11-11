import { useEffect, useState } from "react";

import ErrorMessage from "../ErrorMessage";
import EmptyState from "../EmptyState";
import SearchInput from "../SearchInput";
import SelectFilter from "../SelectFilter";
import CreateAdminAreaPopup from "./CreateAdminAreaPopup";
import UpdateAdminAreaPopup from "./UpdateAdminAreaPopup";

import { getAdminAreas, type AdminArea } from "../../api/adminAreaApi";

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

const STATUS_OPTIONS: {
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

interface AdminAreasSectionProps {
  createOpen: boolean;
  onCreateClose: () => void;
}

export default function AdminAreasSection({
  createOpen,
  onCreateClose,
}: AdminAreasSectionProps) {
  const [areas, setAreas] = useState<AdminArea[]>([]);
  const [loading, setLoading] = useState(true);

  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selectedArea, setSelectedArea] = useState<AdminArea | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAreas() {
      setLoading(true);
      setErrorMsg("");

      try {
        const loadedAreas = await getAdminAreas();

        if (active) {
          setAreas(loadedAreas);
        }
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "A területek betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadAreas();

    return () => {
      active = false;
    };
  }, []);

  const normalizedSearch = search.trim().toLocaleLowerCase("hu");

  const visibleAreas = areas.filter((area) => {
    const matchesSearch =
      !normalizedSearch ||
      area.name.toLocaleLowerCase("hu").includes(normalizedSearch);

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" ? area.isActive : !area.isActive);

    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <div className="row g-2 mb-2 align-items-center">
        <div className="col-12 col-md-8">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Terület keresése..."
            ariaLabel="Területek keresése"
          />
        </div>

        <div className="col-12 col-md-4">
          <SelectFilter
            value={statusFilter}
            options={STATUS_OPTIONS}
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
            aria-label="Területek betöltése"
          />
        </div>
      ) : areas.length === 0 ? (
        <EmptyState icon="bi-map" message="Nincs megjeleníthető terület." />
      ) : visibleAreas.length === 0 ? (
        <EmptyState
          icon={search ? "bi-search" : "bi-funnel"}
          message="Nincs a szűrésnek megfelelő terület."
          action={
            <button
              type="button"
              className="btn btn-outline-eto-gold"
              onClick={() => {
                setSearch("");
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
                <th className="px-3 py-2 bg-primary text-white">
                  Terület neve
                </th>

                <th className="px-3 py-2 bg-primary text-white text-center text-nowrap">
                  Állapot
                </th>

                <th className="px-3 py-2 bg-primary text-white text-end text-nowrap">
                  Művelet
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleAreas.map((area) => (
                <tr key={area.id}>
                  <td className="px-3 py-1">{area.name}</td>

                  <td className="px-3 py-1 text-center text-nowrap">
                    <span
                      className={`badge rounded-2 px-3 py-2 location-status ${
                        area.isActive
                          ? "badge bg-success-subtle text-success-emphasis text-nowrap"
                          : "badge bg-secondary-subtle text-secondary-emphasis text-nowrap"
                      }`}
                      title={
                        area.isActive ? "Aktív terület" : "Inaktív terület"
                      }
                    >
                      {area.isActive ? "Aktív" : "Inaktív"}
                    </span>
                  </td>

                  <td className="px-3 py-1 text-end">
                    <button
                      type="button"
                      className="btn edit-icon-button d-inline-flex align-items-center justify-content-center"
                      onClick={() => setSelectedArea(area)}
                      aria-label={`${area.name} szerkesztése`}
                      title="Terület szerkesztése"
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

      <CreateAdminAreaPopup
        open={createOpen}
        onClose={onCreateClose}
        onCreated={(createdArea) => {
          setAreas((currentAreas) =>
            [...currentAreas, createdArea].sort((first, second) =>
              first.name.localeCompare(second.name, "hu"),
            ),
          );

          onCreateClose();
        }}
      />
      {selectedArea && (
        <UpdateAdminAreaPopup
          key={selectedArea.id}
          area={selectedArea}
          onClose={() => setSelectedArea(null)}
          onUpdated={(updatedArea) => {
            setAreas((currentAreas) =>
              currentAreas
                .map((currentArea) =>
                  currentArea.id === updatedArea.id ? updatedArea : currentArea,
                )
                .sort((first, second) =>
                  first.name.localeCompare(second.name, "hu"),
                ),
            );

            setSelectedArea(null);
          }}
        />
      )}
    </>
  );
}
