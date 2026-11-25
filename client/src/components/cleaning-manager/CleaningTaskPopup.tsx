import { useEffect, useState } from "react";

import {
  createCleaningTask,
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

interface CleaningTaskPopupProps {
  open: boolean;
  task: ManagerCleaningTask | null;
  onClose: () => void;
  onSaved: (task: ManagerCleaningTask) => void;
  onDeleted?: (taskId: number) => void;
}

const statusLabels: Record<CleaningTaskStatus, string> = {
  PENDING: "Takarítandó",
  RECLEAN: "Újratakarítandó",
  COMPLETED: "Teljesítve",
  APPROVED: "Elfogadva",
  DELETED: "Törölve",
};

function getLocalDate(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;

  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export default function CleaningTaskPopup({
  open,
  task,
  onClose,
  onSaved,
  onDeleted,
}: CleaningTaskPopupProps) {
  const [cleaners, setCleaners] = useState<CleaningCleanerOption[]>([]);

  const [locationGroups, setLocationGroups] = useState<CleaningLocationGroup[]>(
    [],
  );
  const [selectedAreaId, setSelectedAreaId] = useState(task?.area.id ?? 0);
  const [locationId, setLocationId] = useState(
    task ? String(task.location.id) : "",
  );

  const [cleanerId, setCleanerId] = useState(
    task?.cleaner ? String(task.cleaner.id) : "",
  );

  const [taskDate, setTaskDate] = useState(task?.taskDate ?? getLocalDate());
  const [title, setTitle] = useState(task?.title ?? "");

  const [status, setStatus] = useState<CleaningTaskStatus>(
    task?.status ?? "PENDING",
  );
  const [statusChangeReason, setStatusChangeReason] = useState("");
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const statusChanged = task !== null && status !== task.status;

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

    if (task && status === "RECLEAN" && selectedCleanerId === null) {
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
      let savedTask: ManagerCleaningTask;

      if (task) {
        savedTask = await updateCleaningTask(task.id, {
          title: normalizedTitle || null,
          taskDate,
          locationId: selectedLocationId,
          cleanerId: selectedCleanerId,
          status,
          ...(statusChanged && {
            statusChangeReason: normalizedStatusReason,
          }),
        });
      } else {
        savedTask = await createCleaningTask({
          taskDate,
          locationId: selectedLocationId,
          cleanerId: selectedCleanerId,
          ...(normalizedTitle ? { title: normalizedTitle } : {}),
        });
      }

      onSaved(savedTask);
      onClose();
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : task
            ? "A feladat módosítása sikertelen."
            : "A feladat létrehozása sikertelen.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    if (!open) {
      return;
    }

    let active = true;

    async function loadOptions() {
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
  }, [open, task]);

  async function handleDelete() {
    if (!task || !onDeleted || isDeleting) {
      return;
    }

    setIsDeleting(true);
    setErrorMsg("");

    try {
      await deleteCleaningTask(task.id);
      onDeleted(task.id);
      onClose();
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
        id="cleaning-task"
        open={open && !showDeleteConfirm}
        title={task ? "Feladat szerkesztése" : "Új takarítási feladat"}
        headerEnd={<StatusBadge status={task?.status ?? "PENDING"} />}
        footerStart={
          task && onDeleted ? (
            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() => {
                setErrorMsg("");
                setShowDeleteConfirm(true);
              }}
              disabled={isSaving || isDeleting}
            >
              <i className="bi bi-trash3 me-2" aria-hidden="true" />
              Törlés
            </button>
          ) : undefined
        }
        confirmText={task ? "Mentés" : "Létrehozás"}
        loadingText={task ? "Mentés..." : "Létrehozás..."}
        isLoading={isSaving}
        confirmDisabled={
          loadingOptions ||
          !taskDate ||
          !locationId ||
          (statusChanged && !statusChangeReason.trim()) ||
          (task !== null && status === "RECLEAN" && !cleanerId)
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
                id="cleaning-task-date"
                type="date"
                className="form-control"
                value={taskDate}
                onChange={(event) => setTaskDate(event.target.value)}
                disabled={isSaving || loadingOptions}
                placeholder="Dátum"
                required
              />

              <label htmlFor="cleaning-task-date">Dátum *</label>
            </div>
          </div>

          <div className="col-12 col-sm-6">
            <div className="form-floating">
              <select
                id="cleaning-task-cleaner"
                className="form-select"
                value={cleanerId}
                onChange={(event) => setCleanerId(event.target.value)}
                disabled={isSaving || loadingOptions}
                aria-label="Hozzárendelés"
              >
                <option value="">
                  {status === "RECLEAN"
                    ? "Válassz takarítót"
                    : "Nincs hozzárendelve"}
                </option>

                {cleaners.map((cleaner) => (
                  <option key={cleaner.id} value={cleaner.id}>
                    {cleaner.lastName} {cleaner.firstName}
                  </option>
                ))}
              </select>

              <label htmlFor="cleaning-task-cleaner">Hozzárendelés</label>
            </div>
          </div>

          <div className="col-12">
            <AreaLocationPicker
              idPrefix="cleaning-task"
              locations={cleaningLocations}
              selectedAreaId={selectedAreaId}
              selectedLocationId={Number(locationId)}
              disabled={isSaving || loadingOptions}
              required
              floatingLabels
              onAreaChange={(nextAreaId) => {
                setSelectedAreaId(nextAreaId);
                setLocationId("");
              }}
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
                id="cleaning-task-title"
                type="text"
                className="form-control"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={30}
                placeholder="Részlet"
                disabled={isSaving}
              />

              <label htmlFor="cleaning-task-title">Rövid részlet</label>
            </div>

            <div className="d-flex justify-content-between gap-3">
              {title.length >= 20 && (
                <div className="form-text text-nowrap">{title.length}/30</div>
              )}
            </div>
          </div>

          <div className="col-12">
            <div>
              <div className="form-floating">
                <select
                  id="cleaning-task-status"
                  className="form-select"
                  value={status}
                  onChange={(event) => {
                    const nextStatus = event.target.value as CleaningTaskStatus;

                    setStatus(nextStatus);
                    setStatusChangeReason("");
                    setErrorMsg("");
                  }}
                  disabled={!task || isSaving}
                >
                  {task ? (
                    <>
                      <option value={task.status}>
                        Jelenlegi: {statusLabels[task.status]}
                      </option>

                      {task.status !== "PENDING" && (
                        <option value="PENDING">Takarítandó</option>
                      )}

                      {task.status !== "RECLEAN" && (
                        <option value="RECLEAN">Újratakarítandó</option>
                      )}
                    </>
                  ) : (
                    <option value="PENDING">Jelenlegi: Takarítandó</option>
                  )}
                </select>

                <label htmlFor="cleaning-task-status">
                  {task ? "Állapot módosítása" : "Állapot"}
                </label>
              </div>

              {statusChanged && (
                <div className="mt-3">
                  <div className="form-floating">
                    <textarea
                      id="cleaning-task-status-reason"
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

                    <label htmlFor="cleaning-task-status-reason">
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

        {task?.inspectorComment && (
          <div className="alert alert-warning py-2 px-3 mt-3 mb-0">
            <div className="small fw-semibold mb-1">Ellenőri megjegyzés</div>

            <div className="small text-break">{task.inspectorComment}</div>
          </div>
        )}

        {task?.cleanerComment && (
          <div className="alert alert-secondary py-2 px-3 mt-2 mb-0">
            <div className="small fw-semibold mb-1">Takarítói megjegyzés</div>

            <div className="small text-break">{task.cleanerComment}</div>
          </div>
        )}
      </Modal>

      {showDeleteConfirm && task && (
        <Modal
          id="delete-cleaning-task"
          open
          title="Feladat törlése"
          confirmText="Törlés"
          loadingText="Törlés..."
          cancelText="Mégse"
          isLoading={isDeleting}
          onConfirm={() => {
            void handleDelete();
          }}
          onClose={() => {
            if (!isDeleting) {
              setErrorMsg("");
              setShowDeleteConfirm(false);
            }
          }}
        >
          {errorMsg && (
            <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
          )}

          <p className="mb-3">Biztosan törlöd ezt a feladatot?</p>

          <div className="alert alert-light border py-2 mb-0">
            <strong className="d-block">{task.locationName}</strong>

            {task.title && (
              <span className="small text-body-secondary">{task.title}</span>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
