import { useState } from "react";
import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import type { Area } from "../types/area";
import TaskSection from "../components/TaskSection";
import SearchInput from "../components/SearchInput";
import ConfirmPopup from "../components/ConfirmPopup";
import RecleanNotePopup from "../components/RecleanNotePopup";
import { initialCleaningTasks } from "../data/mockCleaning";
import type { CleaningTaskStatus } from "../types/status";

const initialAreas: Area[] = initialCleaningTasks;

type CleaningStatusFilter = "ALL" | "ACTIVE" | CleaningTaskStatus;

export default function CleanerPage() {
  const [statusFilter, setStatusFilter] =
    useState<CleaningStatusFilter>("ACTIVE");
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [areas, setAreas] = useState<Area[]>(initialAreas);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openRecleanTaskId, setOpenRecleanTaskId] = useState<number | null>(
    null,
  );
  const [isSavingNote, setIsSavingNote] = useState(false);

  const cleaningStatusOrder = {
    RECLEAN: 0,
    PENDING: 1,
    COMPLETED: 2,
    APPROVED: 3,
  } as const;

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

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

          return (
            areaMatchSearch ||
            task.name.toLocaleLowerCase("hu-HU").includes(normalizedSearch)
          );
        })
        .sort(
          (first, second) =>
            cleaningStatusOrder[first.status] -
            cleaningStatusOrder[second.status],
        );

      return { ...area, tasks: visibleTasks };
    })
    .filter((area) => area.tasks.length > 0);

  function handleStatusFilterChange(next: CleaningStatusFilter) {
    setStatusFilter(next);
    setSelectedTaskIds([]);
  }

  function handleSelectedChange(id: number, selected: boolean) {
    setSelectedTaskIds((c) => {
      if (selected) {
        return c.includes(id) ? c : [...c, id];
      }

      return c.filter((c) => c !== id);
    });
  }

  function handleSelectMultiple(ids: number[], selected: boolean) {
    setSelectedTaskIds((cId) => {
      if (selected) {
        return Array.from(new Set([...cId, ...ids]));
      }
      return cId.filter((i) => !ids.includes(i));
    });
  }

  async function handleCompleteSelected() {
    setIsSubmitting(true);

    try {
      //ideiglenes api teszt
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 2000);
      });

      setAreas((currentAreas) =>
        currentAreas.map((a) => ({
          ...a,
          tasks: a.tasks.map((t) =>
            selectedTaskIds.includes(t.id) ? { ...t, status: "COMPLETED" } : t,
          ),
        })),
      );
      setSelectedTaskIds([]);
      setShowConfirmPopup(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSaveCleanerNote(note: string) {
    if (openRecleanTaskId === null) {
      return;
    }
    setIsSavingNote(true);
    try {
      //Ideiglenes API szimuláció
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 1500);
      });

      setAreas((currentAreas) =>
        currentAreas.map((area) => ({
          ...area,
          tasks: area.tasks.map((task) =>
            task.id === openRecleanTaskId
              ? {
                  ...task,
                  cleanerNote: note,
                }
              : task,
          ),
        })),
      );
      setOpenRecleanTaskId(null);
    } finally {
      setIsSavingNote(false);
    }
  }

  const visibleTasks = visibleAreas.flatMap((a) => a.tasks);

  const totalTasks = initialCleaningTasks.flatMap((a) => a.tasks).length;

  const openRecleanTaskData = areas
    .flatMap((area) =>
      area.tasks.map((task) => ({
        task,
        areaName: area.name,
      })),
    )
    .find(({ task }) => task.id === openRecleanTaskId);

  const remainingTaskCount = visibleTasks.filter(
    (t) => t.status !== "COMPLETED" && t.status !== "APPROVED",
  ).length;

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Takarítói felület" />
      <PageContainer>
        <div className="row g-2">
          <div className="col-12 col-md">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Terület vagy helyiség keresése..."
            />
          </div>
          <div className="col-12 col-md-4">
            <select
              className="form-select h-100 shadow-sm"
              value={statusFilter}
              onChange={(e) =>
                handleStatusFilterChange(e.target.value as CleaningStatusFilter)
              }
              aria-label="Feladatok szűrése státsz szerint"
            >
              <option value="ACTIVE">Aktív feladatok</option>
              <option value="PENDING">Takarítandó</option>
              <option value="COMPLETED">Teljesítve</option>
              <option value="APPROVED">Elfogadva</option>
              <option value="RECLEAN">Újratakarítandó</option>
              <option value="ALL">Minden feladat</option>
            </select>
          </div>
        </div>

        <div className="d-flex align-items-start align-items-sm-center justify-content-between gap-1 px-1 py-2 gap-sm-3">
          <h2 className="h5 text-body-secondary mb-0">Mai feladatok</h2>

          <div className="d-flex align-items-center gap-1">
            <strong>{remainingTaskCount}</strong>

            <span className="text-body-secondary">/ {totalTasks}</span>
          </div>
        </div>

        {visibleAreas.map((area) => (
          <TaskSection
            key={area.id}
            area={area}
            selectedTaskIds={selectedTaskIds}
            onSelectChange={handleSelectedChange}
            onSelectMultiple={handleSelectMultiple}
            onOpenRecleanNote={setOpenRecleanTaskId}
          />
        ))}
        {visibleAreas.length === 0 && (
          <div className="text-center text-secondary py-5">
            <i
              className="bi bi-search fs-2 d-block mb-2"
              aria-hidden="true"
            ></i>
            <p className="mb-0">
              {normalizedSearch
                ? "Nincs találat."
                : statusFilter === "ACTIVE"
                  ? "Nincs aktív feladat."
                  : statusFilter !== "ALL"
                    ? "Nincs ilyen státuszú feladat."
                    : "Nincs takarítási feladat."}
            </p>
          </div>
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
          key={`${openRecleanTaskData.task.id}-${openRecleanTaskData.task.cleanerNote ?? ""}`}
          open={openRecleanTaskId !== null}
          areaName={openRecleanTaskData.areaName}
          taskName={openRecleanTaskData.task.name}
          inspectorNote={
            openRecleanTaskData.task.inspectorNote ??
            "Az ellenőr nem adott megjegyzést."
          }
          initialCleanerNote={openRecleanTaskData.task.cleanerNote ?? ""}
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
