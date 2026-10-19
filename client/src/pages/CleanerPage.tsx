import { useState } from "react";
import TaskRow from "../components/TaskRow";
import PageContainer from "../components/PageContainer";
import Header from "../components/Header";

export default function CleanerPage() {
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);

  function handleSelectedChange(id: number, selected: boolean) {
    setSelectedTaskIds((cId) => {
      if (selected) {
        return cId.includes(id) ? cId : [...cId, id];
      }

      return cId.filter((cId) => cId !== id);
    });
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="takarítói felület" />
      <PageContainer>
        <TaskRow
          id={1}
          name="A103"
          areaName="NB1"
          status="PENDING"
          selected={selectedTaskIds.includes(1)}
          onSelectChange={handleSelectedChange}
        ></TaskRow>
        <TaskRow
          id={2}
          name="A1037878"
          areaName="Mi folyosónk"
          status="PENDING"
          selected={selectedTaskIds.includes(2)}
          onSelectChange={handleSelectedChange}
        ></TaskRow>
        <TaskRow
          id={3}
          name="Földszint WC"
          areaName="Stadion"
          status="APPROVED"
          selected={selectedTaskIds.includes(3)}
          onSelectChange={handleSelectedChange}
        ></TaskRow>
      </PageContainer>
    </div>
  );
}
