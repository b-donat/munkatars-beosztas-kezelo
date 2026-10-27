import StatusBadge from "./StatusBadge";

import { useEffect } from "react";

import type { MaintenanceTask } from "../types/maintenance";
import { formatDateTime } from "../utils/dateFormat";

interface MaintenanceDetailsPopupProps {
  task: MaintenanceTask | null;
  onClose: () => void;
}
