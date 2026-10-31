import type {
  MaintenanceLocation,
  MaintenanceWorker,
  CreateMaintenanceTaskValues,
} from "../types/maintenance";

import { useState, type SubmitEvent } from "react";

import useModalBehavior from "../hooks/useModalBehavior";

interface MaintenanceTaskCreatePopupProps {
  open: boolean;
  loading: boolean;
  locations: MaintenanceLocation[];
  workers: MaintenanceWorker[];
  onCreate: (values: CreateMaintenanceTaskValues) => void;
  onClose: () => void;
}

const initValues: CreateMaintenanceTaskValues = {
  title: "",
  locationId: 0,
  maintenanceWorkerId: null,
  priority: null,
  description: "",
  managerNote: null,
  dueAt: null,
};

export default function MaintenanceTaskCreatePopup({
  open,
  loading,
  locations,
  workers,
  onCreate,
  onClose,
}: MaintenanceTaskCreatePopupProps) {
  const [values, setValues] = useState<CreateMaintenanceTaskValues>(() => ({
    ...initValues,
    locationId: locations[0]?.id ?? 0,
  }));

  const [locationSearch, setLocationSearch] = useState("");
  const [locationListOpen, setLocationListOpen] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState<number>(
    () => locations[0]?.area.id ?? 0,
  );

  function handleClose() {
    if (!loading) {
      onClose();
    }
  }

  useModalBehavior(open, handleClose);

  if (!open) {
    return null;
  }

  const areas = Array.from(
    new Map(
      locations.map((location) => [location.area.id, location.area]),
    ).values(),
  );

  const normalizedLocationSearch = locationSearch
    .trim()
    .toLocaleLowerCase("hu-HU");

  const areaLocations = locations.filter(
    (location) => location.area.id === selectedAreaId,
  );

  const matchingLocations = areaLocations.filter((location) => {
    if (normalizedLocationSearch === "") {
      return true;
    }

    const searchableValues = [location.name, location.roomNumber];

    return searchableValues.some((value) =>
      value?.toLocaleLowerCase("hu-HU").includes(normalizedLocationSearch),
    );
  });

  const selectedLocation =
    locations.find((location) => location.id === values.locationId) ?? null;

  const isFormValid =
    values.title.trim() !== "" &&
    values.description.trim() !== "" &&
    values.locationId !== 0;

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading || !isFormValid) {
      return;
    }

    onCreate({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      managerNote: values.managerNote?.trim() || null,
    });
  }

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="maintenance-create-title"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            handleClose();
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <form
            className="modal-content shadow-sm border-0"
            onSubmit={handleSubmit}
          >
            <div className="modal-header">
              <h2 id="maintenance-create-title" className="modal-title mb-0 h5">
                Új karbantartási feladat
              </h2>

              <button
                type="button"
                className="btn-close"
                onClick={handleClose}
                disabled={loading}
                aria-label="Bezárás"
              ></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label
                  htmlFor="maintenance-create-task-title"
                  className="form-label fw-semibold"
                >
                  Feladat címe
                </label>

                <input
                  id="maintenance-create-task-title"
                  className="form-control"
                  type="text"
                  value={values.title}
                  onChange={(e) =>
                    setValues((c) => ({ ...c, title: e.target.value }))
                  }
                  disabled={loading}
                  required
                ></input>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-12 col-sm-6">
                  <label
                    htmlFor="maintenance-create-area"
                    className="form-label fw-semibold"
                  >
                    Terület
                  </label>

                  <select
                    id="maintenance-create-area"
                    className="form-select"
                    value={selectedAreaId}
                    onChange={(e) => {
                      const nextAreaId = Number(e.target.value);

                      const firstLocationInArea = locations.find(
                        (location) => location.area.id === nextAreaId,
                      );

                      setSelectedAreaId(nextAreaId);
                      setLocationSearch("");
                      setLocationListOpen(false);

                      setValues((c) => ({
                        ...c,
                        locationId: firstLocationInArea?.id ?? 0,
                      }));
                    }}
                    disabled={loading}
                    required
                  >
                    {areas.map((area) => (
                      <option value={area.id} key={area.id}>
                        {area.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12 col-sm-6">
                  <label
                    htmlFor="maintenance-create-location-search"
                    className="form-label fw-semibold"
                  >
                    Helyiség
                  </label>

                  <div className="position-relative">
                    <input
                      id="maintenance-create-location-search"
                      type="search"
                      className="form-control"
                      value={locationSearch}
                      onChange={(e) => {
                        setLocationSearch(e.target.value);
                        setLocationListOpen(true);
                      }}
                      onFocus={() => setLocationListOpen(true)}
                      placeholder={
                        selectedLocation
                          ? [selectedLocation.roomNumber, selectedLocation.name]
                              .filter(Boolean)
                              .join(" - ")
                          : "Helyiség keresése..."
                      }
                      autoComplete="off"
                      disabled={loading || areaLocations.length === 0}
                      aria-expanded={locationListOpen}
                      aria-controls="maintenance-location-results"
                    />

                    {locationListOpen && (
                      <div
                        className="location-search-results list-group position-absolute start-0 end-0 mt-1 shadow-sm overflow-auto"
                        id="maintenance-location-results"
                      >
                        {matchingLocations.length > 0 ? (
                          matchingLocations.map((location) => {
                            const isSelected =
                              location.id === values.locationId;

                            return (
                              <button
                                key={location.id}
                                type="button"
                                className={`list-group-item list-group-item-action ${isSelected ? "bg-primary text-white" : ""}`}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setValues((c) => ({
                                    ...c,
                                    locationId: location.id,
                                  }));
                                  setLocationSearch("");
                                  setLocationListOpen(false);
                                }}
                              >
                                <div className="d-flex align-items-center gap-2">
                                  <span
                                    className={
                                      isSelected
                                        ? "text-white-75 flex-shrink-0"
                                        : "small text-body-secondary flex-shrink-0"
                                    }
                                  >
                                    {location.roomNumber &&
                                      `${location.roomNumber} - `}
                                    {location.name}
                                  </span>
                                </div>
                              </button>
                            );
                          })
                        ) : (
                          <div className="list-group-item text-body-secondary">
                            Nincs találat
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-12 col-sm-6">
                  <label
                    htmlFor="maintenance-create-worker"
                    className="form-label fw-semibold"
                  >
                    Karbantartó
                  </label>

                  <select
                    id="maintenance-create-worker"
                    className="form-select"
                    value={values.maintenanceWorkerId ?? ""}
                    onChange={(e) =>
                      setValues((c) => ({
                        ...c,
                        maintenanceWorkerId:
                          e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    disabled={loading}
                  >
                    <option value="">Nincs kiosztva</option>

                    {workers.map((worker) => (
                      <option key={worker.id} value={worker.id}>
                        {worker.lastName} {worker.firstName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12 col-sm-6">
                  <label
                    htmlFor="maintenance-create-priority"
                    className="form-label fw-semibold"
                  >
                    Prioritás
                  </label>

                  <select
                    className="form-select"
                    id="maintenance-create-priority"
                    value={values.priority ?? ""}
                    onChange={(e) =>
                      setValues((c) => ({
                        ...c,
                        priority:
                          e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    disabled={loading}
                  >
                    <option value="">Nincs megadva</option>
                    {[1, 2, 3, 4, 5, 6, 7].map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mb-3">
                <label
                  className="form-label fw-semibold"
                  htmlFor="maintenance-create-due-at"
                >
                  Határidő
                </label>
                <input
                  className="form-control"
                  id="maintenance-create-due-at"
                  type="datetime-local"
                  value={values.dueAt ?? ""}
                  onChange={(e) =>
                    setValues((c) => ({
                      ...c,
                      dueAt: e.target.value || null,
                    }))
                  }
                  disabled={loading}
                />
              </div>

              <div className="mb-3">
                <label
                  htmlFor="maintenance-create-description"
                  className="form-label fw-semibold"
                >
                  Leírás
                </label>

                <textarea
                  id="maintenance-create-description"
                  className="form-control"
                  rows={4}
                  value={values.description}
                  onChange={(e) =>
                    setValues((c) => ({ ...c, description: e.target.value }))
                  }
                  placeholder="Írd le röviden a karbantartási feladatot..."
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="modal-footer">
              <div className="row g-2 w-100">
                <div className="col-6">
                  <button
                    className="btn btn-outline-secondary w-100"
                    type="button"
                    onClick={handleClose}
                    disabled={loading}
                  >
                    Mégse
                  </button>
                </div>
                <div className="col-6">
                  <button
                    className="btn btn-primary w-100"
                    type="submit"
                    disabled={loading || !isFormValid}
                  >
                    {!loading ? "Létrehozás" : "Mentés..."}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop fade show" aria-hidden="true" />
    </>
  );
}
