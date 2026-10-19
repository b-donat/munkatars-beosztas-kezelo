import { useState } from "react";
import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import type { Area } from "../types/area";
import TaskSection from "../components/TaskSection";
import AreaSelect from "../components/AreaSelect";
import SearchInput from "../components/SearchInput";

const areas: Area[] = [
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
const areaOptions = areas.map((area) => ({
  id: String(area.id),
  name: area.name,
}));

export default function CleanerPage() {
  const [selectedAreaId, setSelectedAreaId] = useState("");
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");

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
    console.log("Készre jelentett feladatok: ", selectedTaskIds);
    setSelectedTaskIds([]);
  }

  const visibleTasks = visibleAreas.flatMap((a) => a.tasks);

  const remainingTaskCount = visibleTasks.filter(
    (t) => t.status !== "COMPLETED" && t.status !== "APPROVED",
  ).length;

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Takarítói felület" />
      <PageContainer>
        <div className="row g-2 g-md-2">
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
          </div>{" "}
        </div>

        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 px-1 py-2">
          <h2 className="h5 text-body-secondary mb-0">Mai feladatok</h2>
        </div>

        <div className="d-flex align items-xenter gap-3">
          <strong>{remainingTaskCount} hátralévő</strong>
          <span className="text-body-secondary">
            {visibleTasks.length} látható
          </span>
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
            <p className="mb-0">Nincs a keresésnek megfelő helyiség!</p>
          </div>
        )}
        {selectedTaskIds.length > 0 && (
          <div className="sticky-bottom bg-white border-top p-3">
            <div className="container">
              <button
                type="button"
                className="btn btn-primary w-100 px-2 px-sm-3-flex align-items-center justify-content-center fw-bold fs-5"
                onClick={handleCompleteSelected}
              >
                <span className="text-nowrap">Ellenőrzésre küldés</span>

                <span className="badge rounded-circle bg-white bg-opacity-25 text-primary flex-shrink-0 ms-3 ">
                  {selectedTaskIds.length}
                </span>
              </button>
            </div>
          </div>
        )}
      </PageContainer>
    </div>
  );
}
