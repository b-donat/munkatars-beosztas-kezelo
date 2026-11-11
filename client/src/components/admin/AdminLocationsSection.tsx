import { useEffect, useMemo, useState } from "react";

import ErrorMessage from "../ErrorMessage";
import EmptyState from "../EmptyState";
import SearchInput from "../SearchInput";
import SelectFilter from "../SelectFilter";

import CreateAdminLocationPopup from "./CreateAdminLocationPopup";
import UpdateAdminLocationPopup from "./UpdateAdminLocationPopup";

import {
  getAdminLocations,
  type AdminLocation,
} from "../../api/adminLocationApi";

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

interface AdminLocationsSectionProps {
  createOpen: boolean;
  onCreateClose: () => void;
}

export default function AdminLocationsSection({
  createOpen,
  onCreateClose,
}: AdminLocationsSectionProps) {
  const [locations, setLocations] = useState<AdminLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const [errorMsg, setErrorMsg] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ACTIVE");
  const [areaFilter, setAreaFilter] = useState("ALL");

  const [selectedLocation, setSelectedLocation] =
    useState<AdminLocation | null>(null);

  useEffect(() => {
    let active = true;

    async function loadLocations() {
      setLoading(true);
      setErrorMsg("");

      try {
        const loadedLocations = await getAdminLocations();

        if (!active) {
          return;
        }

        setLocations(loadedLocations);
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "A helyszínek betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadLocations();

    return () => {
      active = false;
    };
  }, []);

  const areaFilterOptions = useMemo(() => {
    const uniqueAreas = Array.from(
      new Map(
        locations.map((location) => [location.area.id, location.area]),
      ).values(),
    ).sort((first, second) => first.name.localeCompare(second.name, "hu"));

    return [
      {
        value: "ALL",
        label: "Minden terület",
      },
      ...uniqueAreas.map((area) => ({
        value: String(area.id),
        label: area.name,
      })),
    ];
  }, [locations]);

  const visibleLocations = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("hu");

    return locations.filter((location) => {
      const searchableText = [location.name, location.area.name]
        .join(" ")
        .toLocaleLowerCase("hu");

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" ? location.isActive : !location.isActive);

      const matchesArea =
        areaFilter === "ALL" || location.areaId === Number(areaFilter);

      return matchesSearch && matchesStatus && matchesArea;
    });
  }, [locations, search, statusFilter, areaFilter]);

  function resetFilters() {
    setSearch("");
    setAreaFilter("ALL");
    setStatusFilter("ACTIVE");
  }

  return (
    <>
      <div className="row g-2 mb-3 align-items-center">
        <div className="col-12 col-lg-6">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Helyszín keresése..."
            ariaLabel="Helyszínek keresése"
          />
        </div>

        <div className="col-6 col-lg-3">
          <SelectFilter
            value={areaFilter}
            options={areaFilterOptions}
            onChange={setAreaFilter}
            ariaLabel="Terület szűrése"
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
            aria-label="Helyszínek betöltése"
          />
        </div>
      ) : locations.length === 0 ? (
        <EmptyState
          icon="bi-geo-alt"
          message="Nincs megjeleníthető helyszín."
        />
      ) : visibleLocations.length === 0 ? (
        <EmptyState
          icon={search ? "bi-search" : "bi-funnel"}
          message="Nincs a szűrésnek megfelelő helyszín."
          action={
            <button
              type="button"
              className="btn btn-outline-eto-gold"
              onClick={resetFilters}
            >
              Szűrők törlése
            </button>
          }
        />
      ) : (
        <div className="table-responsive rounded-3 shadow-sm">
          <table className="table table-sm table-hover align-middle mb-0 admin-table">
            <thead>
              <tr>
                <th className="px-3 py-2 bg-primary text-white">
                  Helyszín neve
                </th>

                <th className="px-3 py-2 bg-primary text-white">Terület</th>

                <th className="py-2 bg-primary text-white text-nowrap text-center">
                  Állapot
                </th>

                <th className="pe-3 py-2 bg-primary text-white text-end text-nowrap">
                  Művelet
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleLocations.map((location) => (
                <tr key={location.id}>
                  <td className="px-3 py-1 fw-semibold">{location.name}</td>

                  <td className="px-3 py-1">{location.area.name}</td>

                  <td className="py-1 text-center text-nowrap">
                    <span
                      className={`badge rounded-2 px-3 py-2 align-center location-status ${
                        location.isActive
                          ? "badge bg-success-subtle text-success-emphasis text-nowrap"
                          : "badge bg-secondary-subtle text-secondary-emphasis text-nowrap"
                      }`}
                    >
                      {location.isActive ? "Aktív" : "Inaktív"}
                    </span>
                  </td>

                  <td className="px-3 py-1 text-end text-nowrap">
                    <button
                      type="button"
                      className="btn edit-icon-button d-inline-flex align-items-center justify-content-center"
                      onClick={() => setSelectedLocation(location)}
                      aria-label={`${location.name} szerkesztése`}
                      title="Helyszín szerkesztése"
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

      <CreateAdminLocationPopup
        open={createOpen}
        onClose={onCreateClose}
        onCreated={(createdLocation) => {
          setLocations((currentLocations) =>
            [...currentLocations, createdLocation].sort((first, second) => {
              const areaComparison = first.area.name.localeCompare(
                second.area.name,
                "hu",
              );

              if (areaComparison !== 0) {
                return areaComparison;
              }

              return first.name.localeCompare(second.name, "hu");
            }),
          );
          onCreateClose();
        }}
      />

      {selectedLocation && (
        <UpdateAdminLocationPopup
          key={selectedLocation.id}
          location={selectedLocation}
          onClose={() => setSelectedLocation(null)}
          onUpdated={(updatedLocation) => {
            setLocations((currentLocations) =>
              currentLocations
                .map((location) =>
                  location.id === updatedLocation.id
                    ? updatedLocation
                    : location,
                )
                .sort((first, second) => {
                  const areaComparison = first.area.name.localeCompare(
                    second.area.name,
                    "hu",
                  );

                  if (areaComparison !== 0) {
                    return areaComparison;
                  }

                  return first.name.localeCompare(second.name, "hu");
                }),
            );

            setSelectedLocation(null);
          }}
        />
      )}
    </>
  );
}
