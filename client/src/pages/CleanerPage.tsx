import StatusBadge from "../components/StatusBadge";
import type { AppStatus } from "../types/status";

const statuses: AppStatus[] = [
  "PENDING",
  "PLANNED",
  "INCOMING",
  "ASSIGNED",
  "COMPLETED",
  "APPROVED",
  "RECLEAN",
  "REWORK",
  "CANCELLED",
];

export default function StatusBadgeTest() {
  return (
    <div className="d-flex flex-wrap gap-2">
      {statuses.map((status) => (
        <StatusBadge key={status} status={status} />
      ))}
    </div>
  );
}
