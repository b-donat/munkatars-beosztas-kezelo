import { useState } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";

import CleaningInspection from "../components/cleaning-manager/CleaningInspection";
import CleaningTaskList from "../components/cleaning-manager/CleaningTaskList";
import CleaningRoutineList from "../components/cleaning-manager/CleaningRoutineList";
import CleaningEventList from "../components/cleaning-manager/CleaningEventList";

type ManagerView = "INSPECTION" | "TASKS" | "ROUTINES" | "EVENT_TEMPLATES";

export default function CleaningManagerPage() {
  const [view, setView] = useState<ManagerView>("INSPECTION");

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Takarításvezető felület" />

      <PageContainer wide>
        <div className="dropdown d-sm-none">
          <button
            type="button"
            className="btn btn-outline-primary dropdown-toggle w-100 d-flex align-items-center justify-content-between"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            aria-label="Takarításvezetői terület kiválasztása"
          >
            <span>
              <i
                className={`bi ${
                  view === "INSPECTION"
                    ? "bi-clipboard-check"
                    : view === "TASKS"
                      ? "bi-clipboard2"
                      : view === "ROUTINES"
                        ? "bi-arrow-repeat"
                        : "bi-calendar-event"
                } me-2`}
                aria-hidden="true"
              />

              {view === "INSPECTION"
                ? "Ellenőrzés"
                : view === "TASKS"
                  ? "Feladatok"
                  : view === "ROUTINES"
                    ? "Ismétlődő"
                    : "Események"}
            </span>
          </button>

          <ul className="dropdown-menu w-100">
            <li>
              <button
                type="button"
                className={`dropdown-item ${
                  view === "INSPECTION" ? "active" : ""
                }`}
                onClick={() => setView("INSPECTION")}
              >
                <i className="bi bi-clipboard-check me-2" aria-hidden="true" />
                Ellenőrzés
              </button>
            </li>

            <li>
              <button
                type="button"
                className={`dropdown-item ${view === "TASKS" ? "active" : ""}`}
                onClick={() => setView("TASKS")}
              >
                <i className="bi bi-clipboard2 me-2" aria-hidden="true" />
                Feladatok
              </button>
            </li>

            <li>
              <button
                type="button"
                className={`dropdown-item ${
                  view === "ROUTINES" ? "active" : ""
                }`}
                onClick={() => setView("ROUTINES")}
              >
                <i className="bi bi-arrow-repeat me-2" aria-hidden="true" />
                Ismétlődő
              </button>
            </li>

            <li>
              <button
                type="button"
                className={`dropdown-item ${
                  view === "EVENT_TEMPLATES" ? "active" : ""
                }`}
                onClick={() => setView("EVENT_TEMPLATES")}
              >
                <i className="bi bi-calendar-event me-2" aria-hidden="true" />
                Események
              </button>
            </li>
          </ul>
        </div>
        <nav
          className="row g-2 d-none d-sm-flex"
          aria-label="Takarításvezetői területek"
        >
          <div className="col-6 col-lg-3">
            <button
              type="button"
              className={`btn w-100 h-100 px-2 px-sm-3 text-nowrap ${
                view === "INSPECTION" ? "btn-primary" : "btn-outline-primary"
              }`}
              aria-pressed={view === "INSPECTION"}
              onClick={() => setView("INSPECTION")}
            >
              <i
                className="bi bi-clipboard-check me-2 d-none d-sm-inline"
                aria-hidden="true"
              />
              Ellenőrzés
            </button>
          </div>

          <div className="col-6 col-lg-3">
            <button
              type="button"
              className={`btn w-100 h-100 px-2 px-sm-3 text-nowrap ${
                view === "TASKS" ? "btn-primary" : "btn-outline-primary"
              }`}
              aria-pressed={view === "TASKS"}
              onClick={() => setView("TASKS")}
            >
              <i
                className="bi bi-clipboard2 me-2 d-none d-sm-inline"
                aria-hidden="true"
              />
              Feladatok
            </button>
          </div>

          <div className="col-6 col-lg-3">
            <button
              type="button"
              className={`btn w-100 h-100 px-2 px-sm-3 text-nowrap ${
                view === "ROUTINES" ? "btn-primary" : "btn-outline-primary"
              }`}
              aria-pressed={view === "ROUTINES"}
              onClick={() => setView("ROUTINES")}
            >
              <i
                className="bi bi-arrow-repeat me-2 d-none d-sm-inline"
                aria-hidden="true"
              />
              Ismétlődő
            </button>
          </div>

          <div className="col-6 col-lg-3">
            <button
              type="button"
              className={`btn w-100 h-100 px-2 px-sm-3 text-nowrap ${
                view === "EVENT_TEMPLATES"
                  ? "btn-primary"
                  : "btn-outline-primary"
              }`}
              aria-pressed={view === "EVENT_TEMPLATES"}
              onClick={() => setView("EVENT_TEMPLATES")}
            >
              <i
                className="bi bi-calendar-event me-2 d-none d-sm-inline"
                aria-hidden="true"
              />
              Események
            </button>
          </div>
        </nav>

        {view === "INSPECTION" && <CleaningInspection />}
        {view === "TASKS" && <CleaningTaskList />}
        {view === "ROUTINES" && <CleaningRoutineList />}
        {view === "EVENT_TEMPLATES" && <CleaningEventList />}
      </PageContainer>
    </div>
  );
}
