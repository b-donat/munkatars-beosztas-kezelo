import { useEffect, useState } from "react";
import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import type { Area } from "../types/area";
import TaskSection from "../components/CleanerTaskSection";
import SearchInput from "../components/SearchInput";
import ConfirmPopup from "../components/ConfirmPopup";
import RecleanNotePopup from "../components/RecleanNotePopup";
import type { CleaningTaskStatus } from "../types/status";

import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";

import {
  completeCleaningTasks,
  getMyCleaningTasks,
  saveCleanerNote,
} from "../api/cleaningApi";

type CleaningStatusFilter = "ALL" | "ACTIVE" | CleaningTaskStatus;

const cleaningStatusOrder: Record<CleaningTaskStatus, number> = {
  RECLEAN: 0,
  PENDING: 1,
  COMPLETED: 2,
  APPROVED: 3,
};

export default function CleanerPage() {
  const [statusFilter, setStatusFilter] =
    useState<CleaningStatusFilter>("ACTIVE");
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [areas, setAreas] = useState<Area[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openRecleanTaskId, setOpenRecleanTaskId] = useState<number | null>(
    null,
  );
  const [isSavingNote, setIsSavingNote] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      setLoading(true);
      setErrorMsg("");
      try {
        const loadedAreas = await getMyCleaningTasks();

        if (active) {
          setAreas(loadedAreas);
        }
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "A takarítási feladatok betöltése sikertelen.",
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

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const activeTaskCount = areas
    .flatMap((area) => area.tasks)
    .filter(
      (task) => task.status === "PENDING" || task.status === "RECLEAN",
    ).length;

  const visibleAreas = areas
    .map((area) => {
      const areaMatchSearch = area.name
        .toLocaleLowerCase("hu-HU")
        .includes(normalizedSearch);

      const visibleTasks = area.tasks
        .filter((task) => {
          if (statusFilter === "ALL") {
            return true;
          }

          if (statusFilter === "ACTIVE") {
            return task.status === "PENDING" || task.status === "RECLEAN";
          }

          return task.status === statusFilter;
        })
        .filter((task) => {
          if (normalizedSearch === "") {
            return true;
          }

          const searchableTaskText = [
            task.title,
            task.locationName,
            task.description ?? "",
          ]
            .join(" ")
            .toLocaleLowerCase("hu-HU");

          return (
            areaMatchSearch || searchableTaskText.includes(normalizedSearch)
          );
        })
        .sort(
          (first, second) =>
            cleaningStatusOrder[first.status] -
            cleaningStatusOrder[second.status],
        );

      return {
        ...area,
        tasks: visibleTasks,
      };
    })
    .filter((area) => area.tasks.length > 0);

  function handleStatusFilterChange(next: CleaningStatusFilter) {
    setStatusFilter(next);
    setSelectedTaskIds([]);
    setShowConfirmPopup(false);
  }

  function handleSelectedChange(id: number, selected: boolean) {
    setSelectedTaskIds((currentIds) => {
      if (selected) {
        return currentIds.includes(id) ? currentIds : [...currentIds, id];
      }

      return currentIds.filter((currentId) => currentId !== id);
    });
  }

  async function handleCompleteSelected() {
    if (isSubmitting || selectedTaskIds.length === 0) {
      return;
    }

    const completedTaskIds = [...selectedTaskIds];
    const completedStatus: CleaningTaskStatus = "COMPLETED";

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await completeCleaningTasks(completedTaskIds);

      setAreas((currentAreas) =>
        currentAreas.map((area) => ({
          ...area,
          tasks: area.tasks.map((task) =>
            completedTaskIds.includes(task.id)
              ? {
                  ...task,
                  status: completedStatus,
                }
              : task,
          ),
        })),
      );

      setSelectedTaskIds([]);
      setShowConfirmPopup(false);
    } catch (error) {
      setShowConfirmPopup(false);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A feladatok ellenőrzésre küldése sikertelen.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSelectMultiple(ids: number[], selected: boolean) {
    setSelectedTaskIds((currentIds) => {
      if (selected) {
        return Array.from(new Set([...currentIds, ...ids]));
      }

      return currentIds.filter((currentId) => !ids.includes(currentId));
    });
  }

  async function handleSaveCleanerNote(note: string) {
    if (openRecleanTaskId === null || isSavingNote) {
      return;
    }

    const taskId = openRecleanTaskId;
    const normalizedNote = note.trim();

    if (!normalizedNote) {
      setErrorMsg("A megjegyzés megadása kötelező.");
      return;
    }

    setIsSavingNote(true);
    setErrorMsg("");

    try {
      await saveCleanerNote(taskId, normalizedNote);

      setAreas((currentAreas) =>
        currentAreas.map((area) => ({
          ...area,
          tasks: area.tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  cleanerComment: normalizedNote,
                }
              : task,
          ),
        })),
      );

      setOpenRecleanTaskId(null);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A megjegyzés mentése sikertelen.",
      );
    } finally {
      setIsSavingNote(false);
    }
  }

  const openRecleanTaskData = areas
    .flatMap((area) =>
      area.tasks.map((task) => ({
        task,
        areaName: area.name,
      })),
    )
    .find(({ task }) => task.id === openRecleanTaskId);

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Takarítói felület" />
      <PageContainer>
        <div className="row g-2">
          <div className="col-12 col-md">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setSelectedTaskIds([]);
                setShowConfirmPopup(false);
              }}
              placeholder="Feladat, terület vagy helyiség keresése..."
            />
          </div>
          <div className="col-12 col-md-4">
            <select
              className="form-select h-100 shadow-sm"
              value={statusFilter}
              onChange={(e) =>
                handleStatusFilterChange(e.target.value as CleaningStatusFilter)
              }
              aria-label="Feladatok szűrése státusz szerint"
            >
              <option value="ACTIVE">Aktív feladatok</option>
              <option value="COMPLETED">Teljesítve</option>
              <option value="APPROVED">Elfogadva</option>
              <option value="RECLEAN">Újratakarítandó</option>
              <option value="ALL">Minden feladat</option>
            </select>
          </div>
        </div>

        <div className="d-flex align-items-start align-items-sm-center justify-content-between gap-1 px-1 py-2 gap-sm-3">
          <h2 className="h5 text-body-secondary mb-0">Takarítási feladatok</h2>

          {statusFilter === "ACTIVE" && (
            <div className="d-flex align-items-center gap-1">
              <strong>{activeTaskCount}</strong>

              <span className="text-body-secondary">aktív feladat</span>
            </div>
          )}
        </div>

        {errorMsg && (
          <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
        )}

        {loading ? (
          <div className="text-center py-4">
            <div
              className="spinner-border text-primary"
              role="status"
              aria-label="Takarítási feladatok betöltése"
            />
          </div>
        ) : visibleAreas.length === 0 ? (
          <EmptyState
            icon={normalizedSearch ? "bi-search" : "bi-clipboard-check"}
            message={
              normalizedSearch
                ? "Nincs találat."
                : statusFilter === "ACTIVE"
                  ? "Nincs aktív feladat."
                  : "Nincs megjeleníthető takarítási feladat."
            }
          />
        ) : (
          visibleAreas.map((area) => (
            <TaskSection
              key={area.id}
              area={area}
              selectedTaskIds={selectedTaskIds}
              onSelectChange={handleSelectedChange}
              onSelectMultiple={handleSelectMultiple}
              onOpenRecleanNote={setOpenRecleanTaskId}
            />
          ))
        )}
      </PageContainer>
      {selectedTaskIds.length > 0 && !showConfirmPopup && (
        <div className="sticky-bottom bg-white border-top p-2 p-sm-3">
          <div className="container-fluid">
            <div className="row justify-content-center">
              <div className="col-12 col-lg-10 col-xl-9 col-xxl-8">
                <button
                  type="button"
                  className="btn btn-primary w-100 px-2 px-sm-3 d-flex align-items-center justify-content-center fw-bold"
                  onClick={() => setShowConfirmPopup(true)}
                >
                  <span className="text-nowrap">Ellenőrzésre küldés</span>

                  <span className="badge rounded-pill bg-white bg-opacity-50 text-primary flex-shrink-0 ms-3 px-2 py-1">
                    {selectedTaskIds.length}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <ConfirmPopup
        open={showConfirmPopup}
        title="Ellenőrzésre küldés"
        message={`Biztosan elvégezted a kijelölt ${selectedTaskIds.length} feladatot?`}
        confText="Igen, küldés"
        loading={isSubmitting}
        onConfirm={handleCompleteSelected}
        onClose={() => {
          if (!isSubmitting) {
            setShowConfirmPopup(false);
          }
        }}
      />
      {openRecleanTaskData && (
        <RecleanNotePopup
          key={`${openRecleanTaskData.task.id}-${openRecleanTaskData.task.cleanerComment ?? ""}`}
          open={openRecleanTaskId !== null}
          areaName={openRecleanTaskData.areaName}
          taskName={`${openRecleanTaskData.task.title} - ${openRecleanTaskData.task.locationName}`}
          inspectorNote={
            openRecleanTaskData.task.inspectorComment ??
            "Az ellenőr nem adott megjegyzést."
          }
          initialCleanerNote={openRecleanTaskData.task.cleanerComment ?? ""}
          loading={isSavingNote}
          onSave={handleSaveCleanerNote}
          onClose={() => {
            if (!isSavingNote) {
              setOpenRecleanTaskId(null);
            }
          }}
        />
      )}
    </div>
  );
}
