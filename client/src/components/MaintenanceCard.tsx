import type { MaintenanceTask } from "../types/maintenance";

import StatusBadge from "./StatusBadge";

interface MaintenanceCardProps {
  task: MaintenanceTask;
}

export default function MaintenanceCard({ task }: MaintenanceCardProps) {
  return (
    <article className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div className="min-w-0">
            <div className="small text-body-secondary">#{task.id}</div>

            <h2 className="h5 fw-bold text-break mb-0">{task.title}</h2>
          </div>

          <StatusBadge status={task.status}></StatusBadge>
        </div>
        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="badge bg-body-secondary text-body-emphasis">
            Prioritás: {task.priority ?? "Nincs"}
          </span>
        </div>

        <div className="fw-semibold">
          {task.location.area.name} - {task.location.name}
        </div>
      </div>
    </article>
  );
}
