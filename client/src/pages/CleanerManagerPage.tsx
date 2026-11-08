import { useState } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import CleaningInspection from "../components/cleaning-manager/CleaningInspection";
import CleaningTaskList from "../components/cleaning-manager/CleaningTaskList";
import CleaningRoutineList from "../components/cleaning-manager/CleaningRoutineList";

type ManagerView = "INSPECTION" | "TASKS" | "ROUTINES";

export default function CleaningManagerPage() {
  const [view, setView] = useState<ManagerView>("INSPECTION");

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Takarításvezető felület" />

      <PageContainer wide>
        <div className="row g-2">
          <div className="col-4">
            <button
              type="button"
              className={`btn w-100 h-100 px-1 px-sm-3 text-nowrap ${
                view === "INSPECTION" ? "btn-primary" : "btn-outline-primary"
              }`}
              onClick={() => setView("INSPECTION")}
            >
              <i
                className="bi bi-clipboard-check me-2 d-none d-sm-inline"
                aria-hidden="true"
              />
              Ellenőrzés
            </button>
          </div>

          <div className="col-4">
            <button
              type="button"
              className={`btn w-100 h-100 px-1 px-sm-3 text-nowrap ${
                view === "TASKS" ? "btn-primary" : "btn-outline-primary"
              }`}
              onClick={() => setView("TASKS")}
            >
              <i
                className="bi bi-clipboard2 me-2 d-none d-sm-inline"
                aria-hidden="true"
              />
              Feladatok
            </button>
          </div>

          <div className="col-4">
            <button
              type="button"
              className={`btn w-100 h-100 px-1 px-sm-3 text-nowrap ${
                view === "ROUTINES" ? "btn-primary" : "btn-outline-primary"
              }`}
              onClick={() => setView("ROUTINES")}
            >
              <i
                className="bi bi-arrow-repeat me-2 d-none d-sm-inline"
                aria-hidden="true"
              />
              <span className="d-inline d-lg-none">Rutinok</span>
              <span className="d-none d-lg-inline">Napi rutinok</span>
            </button>
          </div>
        </div>

        {view === "INSPECTION" && <CleaningInspection />}
        {view === "TASKS" && <CleaningTaskList />}
        {view === "ROUTINES" && <CleaningRoutineList />}
      </PageContainer>
    </div>
  );
}
