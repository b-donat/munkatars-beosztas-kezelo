import type { Area } from "../types/area";

export const initialCleaningTasks: Area[] = [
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
        name: "108-as szoba",
        status: "PENDING",
      },
      {
        id: 6,
        name: "128-as szoba",
        status: "PENDING",
      },
      {
        id: 7,
        name: "129-es szoba",
        status: "PENDING",
      },
      {
        id: 8,
        name: "139-es szoba",
        status: "PENDING",
      },
      {
        id: 9,
        name: "110-es szoba",
        status: "RECLEAN",
        inspectorNote: "Nem lett megfelelően megtisztítva a WC-ülőke.",
        cleanerNote: "",
      },
      {
        id: 10,
        name: "111-es szoba hosszú szöveggel",
        status: "RECLEAN",
        inspectorNote: "Nem lett megfelelően letisztítva a felület.",
        cleanerNote: "",
      },
      {
        id: 11,
        name: "112-es szoba",
        status: "RECLEAN",
        inspectorNote: "Koszos a csempe.",
        cleanerNote: "",
      },
      {
        id: 12,
        name: "113-as szoba",
        status: "RECLEAN",
        inspectorNote: "Nem lett újratöltve a szappan.",
        cleanerNote: "",
      },
    ],
  },
  {
    id: 2,
    name: "Stadion",
    tasks: [
      {
        id: 13,
        name: "Földszinti mosdó",
        status: "PENDING",
      },
      {
        id: 14,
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
        id: 15,
        name: "Főbejárat",
        status: "PENDING",
      },
      {
        id: 16,
        name: "Vendégparkoló",
        status: "APPROVED",
      },
      {
        id: 17,
        name: "Dolgozói parkoló",
        status: "APPROVED",
      },
      {
        id: 18,
        name: "Kerékpártároló",
        status: "APPROVED",
      },
      {
        id: 19,
        name: "Folyosó",
        status: "APPROVED",
      },
      {
        id: 20,
        name: "Dohányzóhely",
        status: "APPROVED",
      },
    ],
  },
  {
    id: 4,
    name: "Edzőközpont",
    tasks: [
      {
        id: 21,
        name: "Recepció",
        status: "PENDING",
      },
      {
        id: 22,
        name: "Férfi öltöző",
        status: "APPROVED",
      },
      {
        id: 23,
        name: "Női öltöző",
        status: "APPROVED",
      },
      {
        id: 24,
        name: "Zuhanyzó",
        status: "APPROVED",
      },
      {
        id: 25,
        name: "Konditerem",
        status: "APPROVED",
      },
      {
        id: 26,
        name: "Eszközraktár",
        status: "APPROVED",
      },
    ],
  },
  {
    id: 5,
    name: "Irodaház",
    tasks: [
      {
        id: 27,
        name: "Ügyfélszolgálat",
        status: "PENDING",
      },
      {
        id: 28,
        name: "Tárgyalóterem",
        status: "APPROVED",
      },
      {
        id: 29,
        name: "Vezetői iroda",
        status: "APPROVED",
      },
      {
        id: 30,
        name: "Közösségi iroda",
        status: "APPROVED",
      },
      {
        id: 31,
        name: "Konyha",
        status: "APPROVED",
      },
      {
        id: 32,
        name: "Irattár",
        status: "APPROVED",
      },
    ],
  },
];
