import { useEffect, useRef } from "react";

import type { CleaningInspectionTask } from "../../api/cleaningApi";

import GroupedListSection from "../common/GroupedListSection";
import InspectionTaskRow from "./InspectionTaskRow";

interface InspectionArea {
  id: number;
  name: string;
  tasks: CleaningInspectionTask[];
}

interface InspectionTaskSectionProps {
  area: InspectionArea;
  selectedTaskIds: number[];
  onSelectChange: (taskId: number, selected: boolean) => void;
  onSelectMultiple: (taskIds: number[], selected: boolean) => void;
  onReclean: (task: CleaningInspectionTask) => void;
}

export default function InspectionTaskSection({
  area,
  selectedTaskIds,
  onSelectChange,
  onSelectMultiple,
  onReclean,
}: InspectionTaskSectionProps) {
  const checkboxRef = useRef<HTMLInputElement>(null);

  const taskIds = area.tasks.map((task) => task.id);

  const selectedCount = taskIds.filter((id) =>
    selectedTaskIds.includes(id),
  ).length;

  const allSelected = taskIds.length > 0 && selectedCount === taskIds.length;

  const someSelected = selectedCount > 0 && selectedCount < taskIds.length;

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  return (
    <GroupedListSection
      title={area.name}
      count={area.tasks.length}
      headerStart={
        <input
          ref={checkboxRef}
          type="checkbox"
          className="form-check-input mt-0"
          checked={allSelected}
          onChange={(event) => onSelectMultiple(taskIds, event.target.checked)}
          aria-label={`${area.name} összes feladatának kijelölése`}
        />
      }
    >
      <div className="list-group list-group-flush">
        {area.tasks.map((task) => (
          <InspectionTaskRow
            key={task.id}
            task={task}
            selected={selectedTaskIds.includes(task.id)}
            onSelectChange={onSelectChange}
            onReclean={onReclean}
          />
        ))}
      </div>
    </GroupedListSection>
  );
}
