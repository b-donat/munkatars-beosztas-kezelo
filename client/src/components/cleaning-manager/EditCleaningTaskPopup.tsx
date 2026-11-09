import { useEffect, useState } from "react";

import {
  deleteCleaningTask,
  getCleaningCleaners,
  getCleaningLocations,
  updateCleaningTask,
} from "../../api/cleaningApi";

import type {
  CleaningCleanerOption,
  CleaningLocationGroup,
  ManagerCleaningTask,
} from "../../api/cleaningApi";

import Modal from "../common/Modal";
import AreaLocationPicker from "../common/AreaLocationPicker";
import ErrorMessage from "../ErrorMessage";
import StatusBadge from "../StatusBadge";
import type { CleaningTaskStatus } from "../../types/status";

interface EditCleaningTaskPopupProps {
  task: ManagerCleaningTask;
  onClose: () => void;
  onUpdated: (task: ManagerCleaningTask) => void;
  onDeleted: (taskId: number) => void;
}

const statusLabels: Record<CleaningTaskStatus, string> = {
  PENDING: "Takarítandó",
  RECLEAN: "Újratakarítandó",
  COMPLETED: "Teljesítve",
  APPROVED: "Elfogadva",
};

export default function EditCleaningTaskPopup({
  task,
  onClose,
  onUpdated,
  onDeleted,
}: EditCleaningTaskPopupProps) {
  const [cleaners, setCleaners] = useState<CleaningCleanerOption[]>([]);

  const [locationGroups, setLocationGroups] = useState<CleaningLocationGroup[]>(
    [],
  );

  const [selectedAreaId, setSelectedAreaId] = useState(task.area.id);

  const [locationId, setLocationId] = useState(String(task.location.id));

  const [cleanerId, setCleanerId] = useState(
    task.cleaner ? String(task.cleaner.id) : "",
  );

  const [taskDate, setTaskDate] = useState(task.taskDate);
  const [title, setTitle] = useState(task.title ?? "");
  const [status, setStatus] = useState<CleaningTaskStatus>(task.status);

  const [statusChangeReason, setStatusChangeReason] = useState("");
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const statusChanged = status !== task.status;

  const cleaningLocations = locationGroups.flatMap((group) =>
    group.locations.map((location) => ({
      id: location.id,
      name: location.name,
      roomNumber: null,
      area: {
        id: group.id,
        name: group.name,
      },
    })),
  );

  useEffect(() => {
    let active = true;

    async function loadOptions() {
      setLoadingOptions(true);
      setErrorMsg("");

      try {
        const [loadedCleaners, loadedLocations] = await Promise.all([
          getCleaningCleaners(),
          getCleaningLocations(),
        ]);

        if (!active) {
          return;
        }

        setCleaners(loadedCleaners);
        setLocationGroups(loadedLocations);
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "A választható adatok betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoadingOptions(false);
        }
      }
    }

    void loadOptions();

    return () => {
      active = false;
    };
  }, []);

  function handleClose() {
    if (isSaving || isDeleting) {
      return;
    }

    onClose();
  }

  async function handleSave() {
    if (isSaving || loadingOptions) {
      return;
    }

    const selectedLocationId = Number(locationId);

    const selectedCleanerId = cleanerId === "" ? null : Number(cleanerId);

    if (status === "RECLEAN" && selectedCleanerId === null) {
      setErrorMsg("Az újratakarítandó feladathoz takarítót kell rendelni.");
      return;
    }

    const normalizedTitle = title.trim();
    const normalizedStatusReason = statusChangeReason.trim();

    if (statusChanged && !normalizedStatusReason) {
      setErrorMsg("Az állapot módosításának indoklása kötelező.");
      return;
    }

    if (normalizedStatusReason.length > 250) {
      setErrorMsg("A módosítás indoka legfeljebb 250 karakter lehet.");
      return;
    }

    if (!taskDate) {
      setErrorMsg("Add meg a feladat dátumát.");
      return;
    }

    if (!Number.isInteger(selectedLocationId) || selectedLocationId < 1) {
      setErrorMsg("Válassz helyiséget.");
      return;
    }

    if (
      selectedCleanerId !== null &&
      (!Number.isInteger(selectedCleanerId) || selectedCleanerId < 1)
    ) {
      setErrorMsg("Válassz érvényes takarítót.");
      return;
    }

    if (normalizedTitle.length > 30) {
      setErrorMsg("A részlet legfeljebb 30 karakter lehet.");
      return;
    }

    setIsSaving(true);
    setErrorMsg("");

    try {
      const updatedTask = await updateCleaningTask(task.id, {
        title: normalizedTitle || null,
        taskDate,
        locationId: selectedLocationId,
        cleanerId: selectedCleanerId,
        status,

        ...(statusChanged && {
          statusChangeReason: normalizedStatusReason,
        }),
      });

      onUpdated(updatedTask);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A feladat módosítása sikertelen.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    const normalizedDeleteReason = deleteReason.trim();

    if (!normalizedDeleteReason || isDeleting) {
      return;
    }

    if (normalizedDeleteReason.length > 250) {
      setErrorMsg("A törlés indoka legfeljebb 250 karakter lehet.");
      return;
    }

    setIsDeleting(true);
    setErrorMsg("");

    try {
      await deleteCleaningTask(task.id, {
        reason: normalizedDeleteReason,
      });

      onDeleted(task.id);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A feladat törlése sikertelen.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Modal
        id="edit-cleaning-task"
        open={!showDeleteConfirm}
        title="Feladat szerkesztése"
        headerEnd={<StatusBadge status={task.status} />}
        footerStart={
          <button
            type="button"
            className="btn btn-outline-danger"
            onClick={() => {
              setErrorMsg("");
              setDeleteReason("");
              setShowDeleteConfirm(true);
            }}
            disabled={isSaving || isDeleting}
          >
            <i className="bi bi-trash3 me-2" aria-hidden="true" />
            Törlés
          </button>
        }
        confirmText="Mentés"
        loadingText="Mentés..."
        isLoading={isSaving}
        confirmDisabled={
          loadingOptions ||
          !taskDate ||
          !locationId ||
          (statusChanged && !statusChangeReason.trim()) ||
          (status === "RECLEAN" && !cleanerId)
        }
        onConfirm={() => {
          void handleSave();
        }}
        onClose={handleClose}
      >
        {errorMsg && (
          <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
        )}

        <div className="row g-3">
          <div className="col-12 col-sm-6">
            <div className="form-floating">
              <input
                id="edit-cleaning-task-date"
                type="date"
                className="form-control"
                value={taskDate}
                onChange={(event) => setTaskDate(event.target.value)}
                disabled={isSaving || loadingOptions}
                placeholder="Dátum"
                required
              />

              <label htmlFor="edit-cleaning-task-date">Dátum *</label>
            </div>
          </div>

          <div className="col-12 col-sm-6">
            <div className="form-floating">
              <select
                id="edit-cleaning-task-cleaner"
                className="form-select"
                value={cleanerId}
                onChange={(event) => setCleanerId(event.target.value)}
                disabled={isSaving || loadingOptions}
                aria-label="Hozzárendelés"
              >
                {status !== "RECLEAN" && (
                  <option value="">Bárki elvállalhatja</option>
                )}

                {cleaners.map((cleaner) => (
                  <option key={cleaner.id} value={cleaner.id}>
                    {cleaner.lastName} {cleaner.firstName}
                  </option>
                ))}
              </select>

              <label htmlFor="edit-cleaning-task-cleaner">Hozzárendelés</label>
            </div>
          </div>

          <div className="col-12">
            <AreaLocationPicker
              idPrefix="cleaning-edit"
              locations={cleaningLocations}
              selectedAreaId={selectedAreaId}
              selectedLocationId={Number(locationId)}
              disabled={isSaving || loadingOptions}
              required
              floatingLabels
              onAreaChange={setSelectedAreaId}
              onLocationChange={(nextLocationId) =>
                setLocationId(
                  nextLocationId === 0 ? "" : String(nextLocationId),
                )
              }
            />
          </div>

          <div className="col-12">
            <div className="form-floating">
              <input
                id="edit-cleaning-task-title"
                type="text"
                className="form-control"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={30}
                placeholder="Részlet"
                disabled={isSaving}
              />

              <label htmlFor="edit-cleaning-task-title">Rövid részlet</label>
            </div>

            <div className="d-flex justify-content-between gap-3">
              {title.length >= 20 && (
                <div className="form-text text-nowrap">{title.length}/30</div>
              )}
            </div>
          </div>

          <div className="col-12">
            <div className="border-top pt-3">
              <div className="form-floating">
                <select
                  id="edit-cleaning-task-status"
                  className="form-select"
                  value={status}
                  onChange={(event) => {
                    const nextStatus = event.target.value as CleaningTaskStatus;

                    setStatus(nextStatus);
                    setStatusChangeReason("");
                    setErrorMsg("");
                  }}
                  disabled={isSaving}
                >
                  <option value={task.status}>
                    Jelenlegi: {statusLabels[task.status]}
                  </option>

                  {task.status !== "PENDING" && (
                    <option value="PENDING">Takarítandó</option>
                  )}

                  {task.status !== "RECLEAN" && (
                    <option value="RECLEAN">Újratakarítandó</option>
                  )}
                </select>

                <label htmlFor="edit-cleaning-task-status">
                  Állapot módosítása
                </label>
              </div>

              {statusChanged && (
                <div className="mt-3">
                  <div className="form-floating">
                    <textarea
                      id="edit-cleaning-task-status-reason"
                      className="form-control"
                      value={statusChangeReason}
                      onChange={(event) =>
                        setStatusChangeReason(event.target.value)
                      }
                      maxLength={250}
                      placeholder="Módosítás indoka"
                      disabled={isSaving}
                      required
                      style={{ height: "6rem" }}
                    />

                    <label htmlFor="edit-cleaning-task-status-reason">
                      Módosítás indoka *
                    </label>
                  </div>

                  <div className="form-text text-end">
                    {statusChangeReason.length}/250
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {task.inspectorComment && (
          <div className="alert alert-warning py-2 px-3 mt-3 mb-0">
            <div className="small fw-semibold mb-1">Ellenőri megjegyzés</div>

            <div className="small text-break">{task.inspectorComment}</div>
          </div>
        )}

        {task.cleanerComment && (
          <div className="alert alert-secondary py-2 px-3 mt-2 mb-0">
            <div className="small fw-semibold mb-1">Takarítói megjegyzés</div>

            <div className="small text-break">{task.cleanerComment}</div>
          </div>
        )}
      </Modal>

      {showDeleteConfirm && (
        <Modal
          id="delete-cleaning-task"
          open
          title="Feladat törlése"
          confirmText="Törlés"
          loadingText="Törlés..."
          cancelText="Mégse"
          isLoading={isDeleting}
          confirmDisabled={!deleteReason.trim()}
          onConfirm={() => {
            void handleDelete();
          }}
          onClose={() => {
            if (!isDeleting) {
              setErrorMsg("");
              setShowDeleteConfirm(false);
              setDeleteReason("");
            }
          }}
        >
          {errorMsg && (
            <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
          )}

          <p className="mb-3">Biztosan törlöd ezt a feladatot?</p>

          <div className="alert alert-light border py-2">
            <strong className="d-block">{task.locationName}</strong>

            {task.title && (
              <span className="small text-body-secondary">{task.title}</span>
            )}
          </div>

          <div className="form-floating">
            <textarea
              id="delete-cleaning-task-reason"
              className="form-control"
              value={deleteReason}
              onChange={(event) => setDeleteReason(event.target.value)}
              maxLength={250}
              rows={2}
              placeholder="Törlés indoka"
              disabled={isDeleting}
              required
            />

            <label htmlFor="delete-cleaning-task-reason">Törlés indoka *</label>
          </div>

          <div className="form-text text-end">{deleteReason.length}/250</div>
        </Modal>
      )}
    </>
  );
}
