import type { ManagerCleaningTask } from "../../api/cleaningApi";

import Modal from "../common/Modal";
import StatusBadge from "../StatusBadge";

interface EditCleaningTaskPopupProps {
  task: ManagerCleaningTask | null;
  onClose: () => void;
}

export default function EditCleaningTaskPopup({
  task,
  onClose,
}: EditCleaningTaskPopupProps) {
  if (!task) {
    return null;
  }

  return (
    <Modal
      id="edit-cleaning-task"
      open
      title="Feladat részletei"
      confirmText="Bezárás"
      loadingText="Bezárás"
      isLoading={false}
      onConfirm={onClose}
      onClose={onClose}
    >
      <dl className="row mb-0">
        <dt className="col-5">Terület</dt>
        <dd className="col-7">{task.area.name}</dd>

        <dt className="col-5">Helyiség</dt>
        <dd className="col-7">{task.locationName}</dd>

        <dt className="col-5">Rövid részlet</dt>
        <dd className="col-7">{task.title || "Nincs megadva"}</dd>

        <dt className="col-5">Dátum</dt>
        <dd className="col-7">{task.taskDate}</dd>

        <dt className="col-5">Hozzárendelés</dt>
        <dd className="col-7">
          {task.cleaner
            ? `${task.cleaner.lastName} ${task.cleaner.firstName}`
            : "Szabad feladat"}
        </dd>

        <dt className="col-5">Állapot</dt>
        <dd className="col-7">
          <StatusBadge status={task.status} />
        </dd>

        {task.inspectorComment && (
          <>
            <dt className="col-5">Ellenőri megjegyzés</dt>
            <dd className="col-7 text-break">{task.inspectorComment}</dd>
          </>
        )}

        {task.cleanerComment && (
          <>
            <dt className="col-5">Takarítói megjegyzés</dt>
            <dd className="col-7 text-break">{task.cleanerComment}</dd>
          </>
        )}
      </dl>
    </Modal>
  );
}
