import { useState } from "react";

import type { CreatedCleaningTask } from "../../api/cleaningApi";

import CreateCleaningTaskPopup from "./CreateCleaningTaskPopup";

export default function CleaningTaskList() {
  const [showCreatePopup, setShowCreatePopup] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  return (
    <>
      <section>
        <div className="d-flex align-items-center justify-content-between gap-3 px-1 mb-2">
          <h2 className="h5 mb-0">Takarítási feladatok</h2>

          <button
            type="button"
            className="btn btn-primary flex-shrink-0"
            aria-label="Új takarítási feladat létrehozása"
            title="Új feladat"
            onClick={() => setShowCreatePopup(true)}
          >
            <i className="bi bi-plus-lg me-sm-2" aria-hidden="true" />
            <span className="d-none d-sm-inline">Új feladat</span>
          </button>
        </div>

        <div className="card border shadow-sm">
          <div className="card-body p-3">
            <p className="text-body-secondary mb-0">
              Itt jelennek meg a kiosztott és tervezett feladatok.
            </p>
          </div>
        </div>
      </section>
      {successMsg && (
        <div className="alert alert-success alert-dismissible" role="status">
          {successMsg}

          <button
            type="button"
            className="btn-close"
            aria-label="Bezárás"
            onClick={() => setSuccessMsg("")}
          />
        </div>
      )}

      <CreateCleaningTaskPopup
        open={showCreatePopup}
        onClose={() => setShowCreatePopup(false)}
        onCreated={(task: CreatedCleaningTask) => {
          setShowCreatePopup(false);
          setSuccessMsg(
            `A(z) ${task.location.name} feladat sikeresen létrejött.`,
          );
        }}
      />
    </>
  );
}
