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

  function handleClose() {
    if (!loading) {
      onClose();
    }
  }

  useModalBehavior(open, handleClose);

  if (!open) {
    return null;
  }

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

              <div className="mb-3">
                <label
                  htmlFor="maintenance-create-location"
                  className="form-label fw-semibold"
                >
                  Helyszín
                </label>

                <select
                  id="maintenance-create-location"
                  className="form-select"
                  value={values.locationId}
                  onChange={(e) =>
                    setValues((c) => ({
                      ...c,
                      locationId: Number(e.target.value),
                    }))
                  }
                  disabled={loading}
                  required
                >
                  <option value={0} disabled>
                    Válassz helyszínt
                  </option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.area.name} - {location.name}{" "}
                      {location.roomNumber
                        ? `- ${location.roomNumber}. helyiség`
                        : ""}
                    </option>
                  ))}
                </select>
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

              <div>
                <label
                  htmlFor="maintenance-create-manager-note"
                  className="form-label fw-semibold"
                >
                  Vezetői megjegyzés
                </label>

                <textarea
                  className="form-control"
                  id="maintenance-create-manager-note"
                  rows={3}
                  value={values.managerNote ?? ""}
                  onChange={(e) =>
                    setValues((c) => ({
                      ...c,
                      managerNote: e.target.value || null,
                    }))
                  }
                  disabled={loading}
                  placeholder="Karbantartói megjegyzés"
                />
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop fade show" aria-hidden="true" />
    </>
  );
}
