import type { MaintenanceTask } from "../types/maintenance";

function createRelativeDate(dOffset: number, hour: number): string {
  const date = new Date();

  date.setDate(date.getDate() + dOffset);
  date.setHours(hour, 0, 0, 0);

  return date.toISOString();
}

export const initialMaintenanceTasks: MaintenanceTask[] = [
  {
    id: 501,

    location: {
      id: 1,
      name: "Hazai öltöző",
      roomNumber: "101",
      area: {
        id: 1,
        name: "Főépület",
      },
    },

    maintenanceWorker: null,

    title: "Csöpögő mosdócsap",
    status: "INCOMING",
    priority: 7,

    description: "A második mosdónál folyamatosan csöpög a hidegvizes csap.",
    workNote: null,
    managerNote: "Lehetőleg még a délutáni edzés előtt készüljön el.",

    createdAt: createRelativeDate(-1, 9),
    dueAt: createRelativeDate(0, 14),
    assignedAt: null,
    completedAt: null,
    inspectedAt: null,
  },

  {
    id: 502,

    location: {
      id: 2,
      name: "Vendégöltöző",
      roomNumber: "102",
      area: {
        id: 1,
        name: "Főépület",
      },
    },

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Kiégett mennyezeti lámpa",
    status: "ASSIGNED",
    priority: 3,

    description: "A bejárat melletti első mennyezeti lámpa nem működik.",
    workNote: null,
    managerNote: null,

    createdAt: createRelativeDate(-2, 11),
    dueAt: createRelativeDate(1, 12),
    assignedAt: createRelativeDate(-1, 8),
    completedAt: null,
    inspectedAt: null,
  },

  {
    id: 503,

    location: {
      id: 3,
      name: "Edzőterem",
      roomNumber: null,
      area: {
        id: 2,
        name: "Sportközpont",
      },
    },

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Laza ajtókilincs",
    status: "REWORK",
    priority: 6,

    description: "A hátsó kijárat kilincse mozog és időnként megszorul.",
    workNote: "A kilincs rögzítése megtörtént.",
    managerNote:
      "Ellenőrzéskor továbbra is mozgott, ismételt javítás szükséges.",

    createdAt: createRelativeDate(-4, 10),
    dueAt: createRelativeDate(0, 16),
    assignedAt: createRelativeDate(-3, 8),
    completedAt: createRelativeDate(-1, 13),
    inspectedAt: createRelativeDate(-1, 16),
  },

  {
    id: 504,

    location: {
      id: 4,
      name: "Iroda",
      roomNumber: "205",
      area: {
        id: 1,
        name: "Főépület",
      },
    },

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Polc rögzítése",
    status: "COMPLETED",
    priority: 2,

    description: "A falra szerelt polc egyik rögzítése meglazult.",
    workNote: "A polcot új tiplikkel és csavarokkal rögzítettem.",
    managerNote: null,

    createdAt: createRelativeDate(-5, 9),
    dueAt: null,
    assignedAt: createRelativeDate(-4, 8),
    completedAt: createRelativeDate(-1, 10),
    inspectedAt: null,
  },
];
