import { useState } from "react";
import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import type { Area } from "../types/area";
import TaskSection from "../components/TaskSection";
import AreaSelect from "../components/AreaSelect";
import SearchInput from "../components/SearchInput";

const initialAreas: Area[] = [
  {
    id: 1,
    name: "NB1",
    tasks: [
      {
        id: 1,
        name: "101-es szoba",
        status: "COMPLETED",
      },
      {
        id: 2,
        name: "102-es szoba",
        status: "COMPLETED",
      },
      {
        id: 3,
        name: "105-ös szoba",
        status: "COMPLETED",
      },
      {
        id: 4,
        name: "106-os szoba",
        status: "COMPLETED",
      },
      {
        id: 5,
        name: "107-es szoba",
        status: "PENDING",
      },
      {
        id: 6,
        name: "110-es szoba",
        status: "RECLEAN",
      },
    ],
  },
  {
    id: 2,
    name: "Stadion",
    tasks: [
      {
        id: 7,
        name: "Földszinti mosdó",
        status: "PENDING",
      },
      {
        id: 8,
        name: "Játékoskijáró",
        status: "PENDING",
      },
    ],
  },
  {
    id: 3,
    name: "Kültéri területek",
    tasks: [
      {
        id: 9,
        name: "Főbejárat",
        status: "PENDING",
      },
      {
        id: 10,
        name: "Parkoló",
        status: "APPROVED",
      },
    ],
  },
];

export default function CleanerPage() {
  const [selectedAreaId, setSelectedAreaId] = useState("");
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [areas, setAreas] = useState<Area[]>(initialAreas);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);

  const areaOptions = areas.map((a) => ({
    id: String(a.id),
    name: a.name,
  }));

  const visibleAreas = areas
    .filter((a) => selectedAreaId === "" || String(a.id) === selectedAreaId)
    .map((a) => ({
      ...a,
      tasks: a.tasks.filter((t) =>
        t.name
          .toLocaleLowerCase("hu")
          .includes(search.trim().toLocaleLowerCase("hu")),
      ),
    }))
    .filter((a) => a.tasks.length > 0);

  function handleSelectedChange(id: number, selected: boolean) {
    setSelectedTaskIds((cId) => {
      if (selected) {
        return cId.includes(id) ? cId : [...cId, id];
      }

      return cId.filter((cId) => cId !== id);
    });
  }

  function handleCompleteSelected() {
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
  }

  const visibleTasks = visibleAreas.flatMap((a) => a.tasks);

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
              placeholder="Helyiség keresése..."
            />
          </div>
          <div className="col-12 col-md-4">
            <AreaSelect
              value={selectedAreaId}
              onChange={setSelectedAreaId}
              areas={areaOptions}
            />
          </div>
        </div>

        <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-1 px-1 py-2 gap-sm-3">
          <h2 className="h5 text-body-secondary mb-0">Mai feladatok</h2>

          <div className="d-flex align-items-center gap-3">
            <strong>{remainingTaskCount} hátralévő</strong>

            <span className="text-body-secondary">
              {visibleTasks.length} látható
            </span>
          </div>
        </div>

        {visibleAreas.map((area) => (
          <TaskSection
            key={area.id}
            area={area}
            selectedTaskIds={selectedTaskIds}
            onSelectChange={handleSelectedChange}
          />
        ))}
        {visibleAreas.length === 0 && (
          <div className="text-center text-secondary py-5">
            <i
              className="bi bi-search fs-2 d-block mb-2"
              aria-hidden="true"
            ></i>
            <p className="mb-0">Nincs a keresésnek megfelelő helyiség!</p>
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
      {showConfirmPopup && (
        <>
          <div
            className="modal fade show d-block"
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="complete-task-title"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow">
                <div className="modal-header">
                  <h2 className="modal-title fs-5" id="completed-task-title">
                    Ellenőrzésre küldés
                  </h2>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowConfirmPopup(false)}
                    aria-label="Bezárás"
                  ></button>
                </div>

                <div className="modal-body">
                  <p className="mb-0">
                    Biztosan ellenőrzésre köldöd a kijelölt ?{" "}
                    <strong> {selectedTaskIds.length}</strong> feladatot?
                  </p>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowConfirmPopup(false)}
                  >
                    Mégse
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleCompleteSelected}
                  >
                    Igen, küldés
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}
