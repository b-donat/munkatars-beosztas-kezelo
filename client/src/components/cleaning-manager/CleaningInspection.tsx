import { useEffect, useState } from "react";

import {
  approveCleaningTask,
  getCleaningInspectionTasks,
  returnCleaningTaskForReclean,
} from "../../api/cleaningApi";
import type { CleaningInspectionTask } from "../../api/cleaningApi";

import EmptyState from "../EmptyState";
import ErrorMessage from "../ErrorMessage";

export default function CleaningInspection() {
  const [tasks, setTasks] = useState<CleaningInspectionTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [recleanTask, setRecleanTask] = useState<CleaningInspectionTask | null>(
    null,
  );
  const [recleanComment, setRecleanComment] = useState("");
  const [processingTaskId, setProcessingTaskId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      setLoading(true);
      setErrorMsg("");

      try {
        const loadedTasks = await getCleaningInspectionTasks();

        if (active) {
          setTasks(loadedTasks);
        }
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "Az ellenőrzésre váró feladatok betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadTasks();

    return () => {
      active = false;
    };
  }, []);

  async function handleApprove(taskId: number) {
    if (processingTaskId !== null) {
      return;
    }

    setProcessingTaskId(taskId);
    setErrorMsg("");

    try {
      await approveCleaningTask(taskId);
      setTasks((current) => current.filter((task) => task.id !== taskId));
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A feladat elfogadása sikertelen.",
      );
    } finally {
      setProcessingTaskId(null);
    }
  }

  async function handleReclean() {
    if (!recleanTask || processingTaskId !== null) {
      return;
    }

    const comment = recleanComment.trim();

    if (!comment) {
      setErrorMsg("Az újratakarítás indoklása kötelező.");
      return;
    }

    setProcessingTaskId(recleanTask.id);
    setErrorMsg("");

    try {
      await returnCleaningTaskForReclean(recleanTask.id, comment);

      setTasks((current) =>
        current.filter((task) => task.id !== recleanTask.id),
      );

      setRecleanTask(null);
      setRecleanComment("");
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A feladat visszaküldése sikertelen.",
      );
    } finally {
      setProcessingTaskId(null);
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div
          className="spinner-border text-primary"
          role="status"
          aria-label="Ellenőrzésre váró feladatok betöltése"
        />
      </div>
    );
  }

  return (
    <>
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}

      {tasks.length === 0 ? (
        <EmptyState
          icon="bi-clipboard-check"
          message="Nincs ellenőrzésre váró feladat."
        />
      ) : (
        <div className="vstack gap-3">
          {tasks.map((task) => (
            <article key={task.id} className="card border shadow-sm">
              <div className="card-body p-3">
                <div className="d-flex flex-column flex-lg-row justify-content-between gap-3">
                  <div className="min-w-0">
                    <h2 className="h5 mb-1 text-break">{task.locationName}</h2>

                    {task.title && (
                      <div className="text-body-secondary mb-2">
                        {task.title}
                      </div>
                    )}

                    <dl className="row small mb-0">
                      <dt className="col-4 col-sm-3">Terület</dt>
                      <dd className="col-8 col-sm-9">{task.area.name}</dd>

                      <dt className="col-4 col-sm-3">Takarító</dt>
                      <dd className="col-8 col-sm-9">
                        {task.cleaner
                          ? `${task.cleaner.lastName} ${task.cleaner.firstName}`
                          : "Nincs hozzárendelve"}
                      </dd>

                      <dt className="col-4 col-sm-3">Dátum</dt>
                      <dd className="col-8 col-sm-9">{task.taskDate}</dd>

                      {task.cleanerComment && (
                        <>
                          <dt className="col-4 col-sm-3">Megjegyzés</dt>
                          <dd className="col-8 col-sm-9 text-break">
                            {task.cleanerComment}
                          </dd>
                        </>
                      )}
                    </dl>
                  </div>

                  <div className="d-grid d-sm-flex align-content-start gap-2 flex-shrink-0">
                    <button
                      type="button"
                      className="btn btn-outline-warning"
                      disabled={processingTaskId !== null}
                      onClick={() => {
                        setRecleanTask(task);
                        setRecleanComment("");
                      }}
                    >
                      <i
                        className="bi bi-arrow-counterclockwise me-2"
                        aria-hidden="true"
                      />
                      Újratakarítás
                    </button>

                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={processingTaskId !== null}
                      onClick={() => void handleApprove(task.id)}
                    >
                      <i className="bi bi-check-lg me-2" aria-hidden="true" />
                      Elfogadás
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {recleanTask && (
        <div
          className="modal d-block"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reclean-modal-title"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h2 id="reclean-modal-title" className="modal-title h5">
                  Újratakarítás
                </h2>

                <button
                  type="button"
                  className="btn-close"
                  aria-label="Bezárás"
                  disabled={processingTaskId !== null}
                  onClick={() => setRecleanTask(null)}
                />
              </div>

              <div className="modal-body">
                <p className="mb-3">
                  <strong>{recleanTask.locationName}</strong>
                </p>

                <label htmlFor="reclean-comment" className="form-label">
                  Indoklás
                </label>

                <textarea
                  id="reclean-comment"
                  className="form-control"
                  rows={4}
                  maxLength={1000}
                  value={recleanComment}
                  onChange={(event) => setRecleanComment(event.target.value)}
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  disabled={processingTaskId !== null}
                  onClick={() => setRecleanTask(null)}
                >
                  Mégse
                </button>

                <button
                  type="button"
                  className="btn btn-warning"
                  disabled={!recleanComment.trim() || processingTaskId !== null}
                  onClick={() => void handleReclean()}
                >
                  Visszaküldés
                </button>
              </div>
            </div>
          </div>

          <div className="modal-backdrop show" />
        </div>
      )}
    </>
  );
}
