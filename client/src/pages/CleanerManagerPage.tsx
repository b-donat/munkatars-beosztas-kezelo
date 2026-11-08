import { useState } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";

type ManagerView = "TASKS" | "INSPECTION" | "ROUTINES";

export default function CleaningManagerPage() {
  const [view, setView] = useState<ManagerView>("TASKS");

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Takarításvezető felület" />

      <PageContainer wide>
        <div className="row g-2">
          <div className="col-4">
            <button
              type="button"
              className={`btn w-100 px-1 px-sm-3 text-nowrap ${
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
              className={`btn w-100 px-1 px-sm-3 text-nowrap ${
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
              className={`btn w-100 px-1 px-sm-3 text-nowrap ${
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

        {view === "TASKS" && (
          <section className="card border shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-2">Takarítási feladatok</h2>
              <p className="text-body-secondary mb-0">
                Itt jelennek meg a kiosztott és tervezett feladatok.
              </p>
            </div>
          </section>
        )}

        {view === "INSPECTION" && (
          <section className="card border shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-2">Ellenőrzésre váró feladatok</h2>
              <p className="text-body-secondary mb-0">
                Itt lehet elfogadni vagy újratakarításra visszaküldeni a
                teljesített feladatokat.
              </p>
            </div>
          </section>
        )}

        {view === "ROUTINES" && (
          <section className="card border shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-2">Napi rutinok</h2>
              <p className="text-body-secondary mb-0">
                Itt lehet kezelni az automatikusan létrehozandó napi takarítási
                feladatokat.
              </p>
            </div>
          </section>
        )}
      </PageContainer>
    </div>
  );
}
