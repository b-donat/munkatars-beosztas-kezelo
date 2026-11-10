import type { ManagerCleaningTask } from "../../api/cleaningApi";

import GroupedListSection from "../common/GroupedListSection";
import ManagerCleaningTaskRow from "./ManagerCleaningTaskRow";

interface ManagerCleaningTaskArea {
  id: number;
  name: string;
  tasks: ManagerCleaningTask[];
}

interface ManagerCleaningTaskSectionProps {
  area: ManagerCleaningTaskArea;
  onEdit: (task: ManagerCleaningTask) => void;
}

export default function ManagerCleaningTaskSection({
  area,
  onEdit,
}: ManagerCleaningTaskSectionProps) {
  return (
    <GroupedListSection title={area.name} count={area.tasks.length}>
      <div className="list-group list-group-flush">
        {area.tasks.map((task) => (
          <ManagerCleaningTaskRow key={task.id} task={task} onEdit={onEdit} />
        ))}
      </div>
    </GroupedListSection>
  );
}
