import type { Area } from "../types/area";
import type { CleaningTask } from "../types/cleaningTask";
import type { CleaningTaskStatus } from "../types/status";

const MOCK_TASK_DATE = "2026-11-08";

interface CreateMockTaskOptions {
  id: number;
  locationName: string;
  status: CleaningTaskStatus;
  title?: string | null;
  description?: string | null;
  inspectorComment?: string | null;
  cleanerComment?: string | null;
  isGlobal?: boolean;
}

function createMockTask({
  id,
  locationName,
  status,
  title = null,
  description = null,
  inspectorComment = null,
  cleanerComment = null,
  isGlobal = false,
}: CreateMockTaskOptions): CleaningTask {
  return {
    id,
    title,
    locationName,
    description,
    taskDate: MOCK_TASK_DATE,
    status,
    inspectorComment,
    cleanerComment,
    isGlobal,
  };
}

export const initialCleaningTasks: Area[] = [
  {
    id: 1,
    name: "NB1",
    tasks: [
      createMockTask({
        id: 1,
        locationName: "101-es szoba",
        status: "COMPLETED",
      }),
      createMockTask({
        id: 2,
        locationName: "102-es szoba",
        status: "COMPLETED",
      }),
      createMockTask({
        id: 3,
        locationName: "105-ös szoba",
        status: "PENDING",
      }),
      createMockTask({
        id: 4,
        locationName: "106-os szoba",
        status: "COMPLETED",
      }),
      createMockTask({
        id: 5,
        locationName: "108-as szoba",
        status: "PENDING",
      }),
      createMockTask({
        id: 6,
        locationName: "128-as szoba",
        status: "PENDING",
      }),
      createMockTask({
        id: 7,
        locationName: "129-es szoba",
        status: "PENDING",
      }),
      createMockTask({
        id: 8,
        locationName: "139-es szoba",
        status: "PENDING",
      }),
      createMockTask({
        id: 9,
        title: "Újratakarítás",
        locationName: "110-es szoba",
        status: "RECLEAN",
        inspectorComment: "Nem lett megfelelően megtisztítva a WC-ülőke.",
      }),
      createMockTask({
        id: 10,
        title: "Újratakarítás",
        locationName: "111-es szoba hosszú szöveggel",
        status: "RECLEAN",
        inspectorComment: "Nem lett megfelelően letisztítva a felület.",
      }),
      createMockTask({
        id: 11,
        title: "Újratakarítás",
        locationName: "112-es szoba",
        status: "RECLEAN",
        inspectorComment: "Koszos a csempe.",
      }),
      createMockTask({
        id: 12,
        title: "Újratakarítás",
        locationName: "113-as szoba",
        status: "RECLEAN",
        inspectorComment: "Nem lett újratöltve a szappan.",
      }),
    ],
  },
  {
    id: 2,
    name: "Stadion",
    tasks: [
      createMockTask({
        id: 13,
        title: "Reggeli mosdótakarítás",
        locationName: "Földszinti mosdó",
        description:
          "Fertőtlenítés, szemetesek ürítése és fogyóeszközök feltöltése.",
        status: "PENDING",
      }),
      createMockTask({
        id: 14,
        locationName: "Játékoskijáró",
        description: "A padló és az ajtók megtisztítása.",
        status: "PENDING",
      }),
    ],
  },
  {
    id: 3,
    name: "Kültéri területek",
    tasks: [
      createMockTask({
        id: 15,
        title: "Kültéri takarítás",
        locationName: "Főbejárat",
        description: "Hulladék összegyűjtése és a bejárat felsöprése.",
        status: "PENDING",
      }),
      createMockTask({
        id: 16,
        title: "Kültéri takarítás",
        locationName: "Vendégparkoló",
        status: "APPROVED",
      }),
      createMockTask({
        id: 17,
        title: "Kültéri takarítás",
        locationName: "Dolgozói parkoló",
        status: "APPROVED",
      }),
      createMockTask({
        id: 18,
        title: "Kültéri takarítás",
        locationName: "Kerékpártároló",
        status: "APPROVED",
      }),
      createMockTask({
        id: 19,
        locationName: "Folyosó",
        status: "APPROVED",
      }),
      createMockTask({
        id: 20,
        title: "Kültéri takarítás",
        locationName: "Dohányzóhely",
        status: "APPROVED",
      }),
    ],
  },
  {
    id: 4,
    name: "Edzőközpont",
    tasks: [
      createMockTask({
        id: 21,
        title: "Recepció takarítása",
        locationName: "Recepció",
        description: "A pult, a padló és az üvegfelületek megtisztítása.",
        status: "PENDING",
      }),
      createMockTask({
        id: 22,
        title: "Öltöző takarítása",
        locationName: "Férfi öltöző",
        status: "APPROVED",
      }),
      createMockTask({
        id: 23,
        title: "Öltöző takarítása",
        locationName: "Női öltöző",
        status: "APPROVED",
      }),
      createMockTask({
        id: 24,
        title: "Zuhanyzó fertőtlenítése",
        locationName: "Zuhanyzó",
        status: "APPROVED",
      }),
      createMockTask({
        id: 25,
        title: "Edzőtér takarítása",
        locationName: "Konditerem",
        status: "APPROVED",
      }),
      createMockTask({
        id: 26,
        title: "Raktár takarítása",
        locationName: "Eszközraktár",
        status: "APPROVED",
      }),
    ],
  },
  {
    id: 5,
    name: "Irodaház",
    tasks: [
      createMockTask({
        id: 27,
        title: "Ügyféltér takarítása",
        locationName: "Ügyfélszolgálat",
        description: "A pult, az ülőhelyek és a padló megtisztítása.",
        status: "PENDING",
      }),
      createMockTask({
        id: 28,
        title: "Tárgyaló takarítása",
        locationName: "Tárgyalóterem",
        status: "APPROVED",
      }),
      createMockTask({
        id: 29,
        title: "Irodatakarítás",
        locationName: "Vezetői iroda",
        status: "APPROVED",
      }),
      createMockTask({
        id: 30,
        title: "Irodatakarítás",
        locationName: "Közösségi iroda",
        status: "APPROVED",
      }),
      createMockTask({
        id: 31,
        title: "Konyha takarítása",
        locationName: "Konyha",
        status: "APPROVED",
      }),
      createMockTask({
        id: 32,
        title: "Irattár takarítása",
        locationName: "Irattár",
        status: "APPROVED",
      }),
    ],
  },
];
