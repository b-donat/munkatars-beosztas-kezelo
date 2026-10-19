import { useState } from "react";
import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import type { Area } from "../types/area";
import TaskSection from "../components/TaskSection";
import AreaSelect from "../components/AreaSelect";

const areas: Area[] = [
  {
    id: 1,
    name: "NB1",
    tasks: [
      {
        id: 1,
        name: "101-es szoba",
        status: "COMPLETED",
      },
      {
        id: 2,
        name: "102-es szoba",
        status: "COMPLETED",
      },
      {
        id: 3,
        name: "105-ös szoba",
        status: "COMPLETED",
      },
      {
        id: 4,
        name: "106-os szoba",
        status: "COMPLETED",
      },
      {
        id: 5,
        name: "107-es szoba",
        status: "PENDING",
      },
      {
        id: 6,
        name: "110-es szoba",
        status: "RECLEAN",
      },
    ],
  },
  {
    id: 2,
    name: "Stadion",
    tasks: [
      {
        id: 7,
        name: "Földszinti mosdó",
        status: "PENDING",
      },
      {
        id: 8,
        name: "Játékoskijáró",
        status: "PENDING",
      },
    ],
  },
  {
    id: 3,
    name: "Kültéri területek",
    tasks: [
      {
        id: 9,
        name: "Főbejárat",
        status: "PENDING",
      },
      {
        id: 10,
        name: "Parkoló",
        status: "APPROVED",
      },
    ],
  },
];
const areaOptions = areas.map((area) => ({
  id: String(area.id),
  name: area.name,
}));

export default function CleanerPage() {
  const [selectedAreaId, setSelectedAreaId] = useState("");
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);

  const visibleAreas = areas.filter(
    (a) => selectedAreaId === "" || String(a.id) === selectedAreaId,
  );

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
      <Header pageTitle="Takarítói felület" />
      <PageContainer>
        <AreaSelect
          value={selectedAreaId}
          onChange={setSelectedAreaId}
          areas={areaOptions}
        />

        {visibleAreas.map((area) => (
          <TaskSection
            key={area.id}
            area={area}
            selectedTaskIds={selectedTaskIds}
            onSelectChange={handleSelectedChange}
          />
        ))}
      </PageContainer>
    </div>
  );
}
