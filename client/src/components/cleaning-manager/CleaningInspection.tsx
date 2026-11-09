import { useEffect, useState } from "react";

import {
  approveCleaningTasks,
  getCleaningInspectionTasks,
  returnCleaningTaskForReclean,
} from "../../api/cleaningApi";

import type { CleaningInspectionTask } from "../../api/cleaningApi";

import EmptyState from "../EmptyState";
import ErrorMessage from "../ErrorMessage";

import SearchInput from "../SearchInput";
import ConfirmPopup from "../ConfirmPopup";
import InspectionTaskSection from "./InspectionTaskSection";
import Modal from "../common/Modal";

interface InspectionTaskArea {
  id: number;
  name: string;
  tasks: CleaningInspectionTask[];
}

function groupInspectionTasksByArea(
  tasks: CleaningInspectionTask[],
): InspectionTaskArea[] {
  const areaMap = new Map<number, InspectionTaskArea>();

  for (const task of tasks) {
    const existingArea = areaMap.get(task.area.id);

    if (existingArea) {
      existingArea.tasks.push(task);
    } else {
      areaMap.set(task.area.id, {
        id: task.area.id,
        name: task.area.name,
        tasks: [task],
      });
    }
  }

  return Array.from(areaMap.values()).sort((first, second) =>
    first.name.localeCompare(second.name, "hu-HU"),
  );
}

export default function CleaningInspection() {
  const [tasks, setTasks] = useState<CleaningInspectionTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [recleanTask, setRecleanTask] = useState<CleaningInspectionTask | null>(
    null,
  );
  const [recleanComment, setRecleanComment] = useState("");
  const [processingTaskId, setProcessingTaskId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const visibleTasks = tasks.filter((task) => {
    if (!normalizedSearch) {
      return true;
    }

    const searchableText = [
      task.title ?? "",
      task.locationName,
      task.area.name,
      task.cleaner?.firstName ?? "",
      task.cleaner?.lastName ?? "",
    ]
      .join(" ")
      .toLocaleLowerCase("hu-HU");

    return searchableText.includes(normalizedSearch);
  });

  const visibleAreas = groupInspectionTasksByArea(visibleTasks);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      setLoading(true);
      setErrorMsg("");
      setSelectedTaskIds([]);
      setShowApproveConfirm(false);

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

  async function handleReclean() {
    if (!recleanTask || processingTaskId !== null) {
      return;
    }

    const taskId = recleanTask.id;
    const comment = recleanComment.trim();

    if (!comment) {
      setErrorMsg("Az újratakarítás indoklása kötelező.");
      return;
    }

    setProcessingTaskId(taskId);
    setErrorMsg("");

    try {
      await returnCleaningTaskForReclean(taskId, comment);

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId),
      );

      setSelectedTaskIds((currentIds) =>
        currentIds.filter((id) => id !== taskId),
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

  async function handleApproveSelected() {
    if (isApproving || recleanTask !== null || selectedTaskIds.length === 0) {
      return;
    }

    const approvedTaskIds = [...selectedTaskIds];

    setIsApproving(true);
    setErrorMsg("");

    try {
      await approveCleaningTasks(approvedTaskIds);

      setTasks((currentTasks) =>
        currentTasks.filter((task) => !approvedTaskIds.includes(task.id)),
      );

      setSelectedTaskIds([]);
      setShowApproveConfirm(false);
    } catch (error) {
      setShowApproveConfirm(false);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A feladatok elfogadása sikertelen.",
      );
    } finally {
      setIsApproving(false);
    }
  }

  function handleSelectChange(taskId: number, selected: boolean) {
    setSelectedTaskIds((currentIds) => {
      if (selected) {
        return currentIds.includes(taskId)
          ? currentIds
          : [...currentIds, taskId];
      }

      return currentIds.filter((currentId) => currentId !== taskId);
    });
  }

  function handleSelectMultiple(taskIds: number[], selected: boolean) {
    setSelectedTaskIds((currentIds) => {
      if (selected) {
        return Array.from(new Set([...currentIds, ...taskIds]));
      }

      return currentIds.filter((currentId) => !taskIds.includes(currentId));
    });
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

      <div className="mb-2">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setSelectedTaskIds([]);
            setShowApproveConfirm(false);
          }}
          placeholder="Helyiség, terület vagy takarító keresése..."
        />
      </div>

      {visibleAreas.length === 0 ? (
        <EmptyState
          icon={normalizedSearch ? "bi-search" : "bi-clipboard-check"}
          message={
            normalizedSearch
              ? "Nincs találat."
              : "Nincs ellenőrzésre váró feladat."
          }
        />
      ) : (
        <div className="vstack gap-2">
          {visibleAreas.map((area) => (
            <InspectionTaskSection
              key={area.id}
              area={area}
              selectedTaskIds={selectedTaskIds}
              onSelectChange={handleSelectChange}
              onSelectMultiple={handleSelectMultiple}
              onReclean={(task) => {
                setSelectedTaskIds((currentIds) =>
                  currentIds.filter((id) => id !== task.id),
                );
                setShowApproveConfirm(false);
                setRecleanTask(task);
                setRecleanComment("");
              }}
            />
          ))}
        </div>
      )}

      {selectedTaskIds.length > 0 && !showApproveConfirm && !recleanTask && (
        <div className="sticky-bottom bg-white border-top p-2 mt-3">
          <button
            type="button"
            className="btn btn-primary w-100 d-flex align-items-center justify-content-center fw-bold"
            onClick={() => setShowApproveConfirm(true)}
          >
            <i className="bi bi-check-lg me-2" aria-hidden="true" />
            Elfogadás
            <span className="badge rounded-pill bg-white bg-opacity-50 text-primary ms-3 px-2 py-1">
              {selectedTaskIds.length}
            </span>
          </button>
        </div>
      )}

      {recleanTask && (
        <Modal
          id="reclean-task"
          open
          title="Újratakarítás"
          confirmText="Visszaküldés"
          loadingText="Visszaküldés..."
          cancelText="Mégse"
          isLoading={processingTaskId !== null}
          confirmDisabled={!recleanComment.trim()}
          onConfirm={() => {
            void handleReclean();
          }}
          onClose={() => {
            if (processingTaskId === null) {
              setRecleanTask(null);
              setRecleanComment("");
            }
          }}
        >
          <p className="mb-3">
            <strong>{recleanTask.locationName}</strong>

            {recleanTask.title && (
              <span className="d-block small text-body-secondary mt-1">
                {recleanTask.title}
              </span>
            )}
          </p>

          <div className="form-floating">
            <textarea
              id="reclean-comment"
              className="form-control"
              rows={2}
              maxLength={250}
              value={recleanComment}
              onChange={(event) => setRecleanComment(event.target.value)}
              placeholder="Indoklás"
              disabled={processingTaskId !== null}
            />

            <label htmlFor="reclean-comment">Indoklás *</label>
          </div>

          <div className="form-text text-end">{recleanComment.length}/250</div>
        </Modal>
      )}
      <ConfirmPopup
        open={showApproveConfirm}
        title="Feladatok elfogadása"
        message={`Biztosan elfogadod a kijelölt ${selectedTaskIds.length} feladatot?`}
        confText="Igen, elfogadás"
        loading={isApproving}
        onConfirm={() => {
          void handleApproveSelected();
        }}
        onClose={() => {
          if (!isApproving) {
            setShowApproveConfirm(false);
          }
        }}
      />
    </>
  );
}
