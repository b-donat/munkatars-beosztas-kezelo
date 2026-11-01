import type {
  MaintenanceTask,
  MaintenanceAssignment,
  MaintenanceWorker,
} from "../types/maintenance";

function createRelativeDate(dayOffset: number, hour: number): string {
  const date = new Date();

  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, 0, 0, 0);

  return date.toISOString();
}

const primaryWorker: MaintenanceWorker = {
  id: 18,
  firstName: "András",
  lastName: "Kovács",
};

const secondaryWorkerOne: MaintenanceWorker = {
  id: 19,
  firstName: "Péter",
  lastName: "Nagy",
};

const secondaryWorkerTwo: MaintenanceWorker = {
  id: 20,
  firstName: "Tibor",
  lastName: "Varga",
};

function createAssignments(
  assignedAt: string,
  secondaryWorkers: MaintenanceWorker[] = [],
): MaintenanceAssignment[] {
  return [
    {
      worker: primaryWorker,
      role: "PRIMARY",
      assignedAt,
    },
    ...secondaryWorkers.map(
      (worker): MaintenanceAssignment => ({
        worker,
        role: "SECONDARY",
        assignedAt,
      }),
    ),
  ];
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
    assignments: [],
    title: "Csöpögő mosdócsap",
    status: "INCOMING",
    priority: 7,
    requiresApproval: false,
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
    assignments: createAssignments(createRelativeDate(-1, 8)),
    title: "Kiégett mennyezeti lámpa",
    status: "ASSIGNED",
    priority: 3,
    requiresApproval: false,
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
    assignments: createAssignments(createRelativeDate(-3, 8), [
      secondaryWorkerOne,
    ]),
    title: "Laza ajtókilincs",
    status: "REWORK",
    priority: 6,
    requiresApproval: false,
    description: "A hátsó kijárat kilincse mozog és időnként megszorul.",
    workNote: "A kilincset meghúztam és megolajoztam.",
    managerNote:
      "Ellenőrzéskor továbbra is mozgott, ismételt javítás szükséges.",
    createdAt: createRelativeDate(-4, 10),
    dueAt: null,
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
    assignments: createAssignments(createRelativeDate(-4, 8)),
    title: "Polc rögzítése",
    status: "COMPLETED",
    priority: 2,
    requiresApproval: false,
    description: "A falra szerelt polc egyik rögzítése meglazult.",
    workNote: "A meglazult rögzítést kicseréltem és a polcot ellenőriztem.",
    managerNote: null,
    createdAt: createRelativeDate(-5, 9),
    dueAt: null,
    assignedAt: createRelativeDate(-4, 8),
    completedAt: createRelativeDate(-1, 10),
    inspectedAt: null,
  },
  {
    id: 505,
    location: {
      id: 5,
      name: "Játékoskijáró",
      roomNumber: null,
      area: {
        id: 2,
        name: "Sportközpont",
      },
    },
    assignments: createAssignments(createRelativeDate(-1, 10), [
      secondaryWorkerOne,
      secondaryWorkerTwo,
    ]),
    title: "Laza korlátrögzítés",
    status: "ASSIGNED",
    priority: 5,
    requiresApproval: false,
    description:
      "A játékoskijáró melletti korlát egyik rögzítési pontja meglazult.",
    workNote: null,
    managerNote: null,
    createdAt: createRelativeDate(-2, 13),
    dueAt: null,
    assignedAt: createRelativeDate(-1, 10),
    completedAt: null,
    inspectedAt: null,
  },
  {
    id: 506,
    location: {
      id: 6,
      name: "Tárgyaló",
      roomNumber: "210",
      area: {
        id: 1,
        name: "Főépület",
      },
    },
    assignments: createAssignments(createRelativeDate(0, 8)),
    title: "Nem működő konnektor",
    status: "ASSIGNED",
    priority: 4,
    requiresApproval: true,
    description: "Az ablak melletti dupla konnektor egyik aljzata nem működik.",
    workNote: null,
    managerNote: null,
    createdAt: createRelativeDate(-1, 15),
    dueAt: null,
    assignedAt: createRelativeDate(0, 8),
    completedAt: null,
    inspectedAt: null,
  },
  {
    id: 507,
    location: {
      id: 7,
      name: "Raktár",
      roomNumber: "015",
      area: {
        id: 3,
        name: "Kiszolgáló épület",
      },
    },
    assignments: createAssignments(createRelativeDate(-4, 9)),
    title: "Sérült ajtózár",
    status: "REWORK",
    priority: 3,
    requiresApproval: false,
    description:
      "A raktár ajtózárja nehezen fordul, az ajtó időnként nem zárható be.",
    workNote: "A zárat megtisztítottam és megolajoztam.",
    managerNote: "A zár továbbra is akad, a zárbetét cseréje szükséges.",
    createdAt: createRelativeDate(-5, 8),
    dueAt: createRelativeDate(0, 13),
    assignedAt: createRelativeDate(-4, 9),
    completedAt: createRelativeDate(-2, 14),
    inspectedAt: createRelativeDate(-2, 16),
  },
  {
    id: 508,
    location: {
      id: 8,
      name: "Recepció",
      roomNumber: null,
      area: {
        id: 1,
        name: "Főépület",
      },
    },
    assignments: createAssignments(createRelativeDate(-6, 8)),
    title: "Információs tábla rögzítése",
    status: "APPROVED",
    priority: 1,
    requiresApproval: true,
    description:
      "A recepció mellett található információs tábla alsó rögzítése meglazult.",
    workNote: "Az alsó rögzítést új csavarral és tiplikkel megerősítettem.",
    managerNote: "A javítás ellenőrizve és elfogadva.",
    createdAt: createRelativeDate(-7, 10),
    dueAt: createRelativeDate(-3, 15),
    assignedAt: createRelativeDate(-6, 8),
    completedAt: createRelativeDate(-4, 12),
    inspectedAt: createRelativeDate(-3, 9),
  },
  {
    id: 509,
    location: {
      id: 9,
      name: "Konditerem",
      roomNumber: "112",
      area: {
        id: 2,
        name: "Sportközpont",
      },
    },
    assignments: createAssignments(createRelativeDate(-1, 8), [
      secondaryWorkerTwo,
    ]),
    title: "Laza fali kapaszkodó",
    status: "ASSIGNED",
    priority: 5,
    requiresApproval: false,
    description:
      "A konditerem bejárata melletti fali kapaszkodó egyik rögzítése meglazult.",
    workNote: null,
    managerNote: "A javítást a következő edzés előtt el kell végezni.",
    createdAt: createRelativeDate(-2, 10),
    dueAt: null,
    assignedAt: createRelativeDate(-1, 8),
    completedAt: null,
    inspectedAt: null,
  },
  {
    id: 510,
    location: {
      id: 10,
      name: "Sajtóterem",
      roomNumber: "214",
      area: {
        id: 1,
        name: "Főépület",
      },
    },
    assignments: createAssignments(createRelativeDate(0, 8)),
    title: "Nem működő mennyezeti lámpa",
    status: "ASSIGNED",
    priority: 3,
    requiresApproval: false,
    description:
      "A sajtóterem hátsó részén található két mennyezeti lámpa közül az egyik nem kapcsol be.",
    workNote: null,
    managerNote: null,
    createdAt: createRelativeDate(-1, 11),
    dueAt: createRelativeDate(1, 14),
    assignedAt: createRelativeDate(0, 8),
    completedAt: null,
    inspectedAt: null,
  },
  {
    id: 511,
    location: {
      id: 11,
      name: "Mosdó",
      roomNumber: "107",
      area: {
        id: 1,
        name: "Főépület",
      },
    },
    assignments: createAssignments(createRelativeDate(-3, 8)),
    title: "Lassan folyik le a mosdó",
    status: "REWORK",
    priority: 5,
    requiresApproval: false,
    description:
      "A jobb oldali mosdókagylóban lassan folyik le a víz, használat közben gyorsan megtelik.",
    workNote: "A lefolyót kitisztítottam és folyó vízzel ellenőriztem.",
    managerNote:
      "A lefolyó továbbra is lassú, a szifon teljes szétszerelése szükséges.",
    createdAt: createRelativeDate(-4, 9),
    dueAt: createRelativeDate(0, 12),
    assignedAt: createRelativeDate(-3, 8),
    completedAt: createRelativeDate(-1, 14),
    inspectedAt: createRelativeDate(-1, 16),
  },
  {
    id: 512,
    location: {
      id: 12,
      name: "VIP páholy",
      roomNumber: "301",
      area: {
        id: 4,
        name: "Stadion",
      },
    },
    assignments: createAssignments(createRelativeDate(-4, 8)),
    title: "Sérült konnektorfedél",
    status: "COMPLETED",
    priority: 4,
    requiresApproval: false,
    description:
      "Az ablak melletti konnektor fedele megrepedt és részben elvált a faltól.",
    workNote: "A sérült fedelet új, megfelelő méretű fedélre cseréltem.",
    managerNote: null,
    createdAt: createRelativeDate(-5, 10),
    dueAt: createRelativeDate(-2, 16),
    assignedAt: createRelativeDate(-4, 8),
    completedAt: createRelativeDate(-2, 13),
    inspectedAt: null,
  },
  {
    id: 513,
    location: {
      id: 13,
      name: "Technikai helyiség",
      roomNumber: "B12",
      area: {
        id: 4,
        name: "Stadion",
      },
    },
    assignments: createAssignments(createRelativeDate(-1, 9), [
      secondaryWorkerOne,
    ]),
    title: "Zajos szellőzőventilátor",
    status: "ASSIGNED",
    priority: 4,
    requiresApproval: false,
    description:
      "A helyiség szellőzőventilátora működés közben erős, szabálytalan zajt ad.",
    workNote: null,
    managerNote:
      "Ellenőrizni kell a ventilátor lapátjait és a motor rögzítését.",
    createdAt: createRelativeDate(-2, 14),
    dueAt: createRelativeDate(2, 10),
    assignedAt: createRelativeDate(-1, 9),
    completedAt: null,
    inspectedAt: null,
  },
  {
    id: 514,
    location: {
      id: 14,
      name: "Konyha",
      roomNumber: "118",
      area: {
        id: 1,
        name: "Főépület",
      },
    },
    assignments: createAssignments(createRelativeDate(-7, 8)),
    title: "Laza szekrényajtó",
    status: "APPROVED",
    priority: 2,
    requiresApproval: true,
    description:
      "A mosogató melletti felső szekrény ajtaja megsüllyedt és nehezen záródott.",
    workNote: "A pántokat beállítottam, a meglazult csavarokat kicseréltem.",
    managerNote: "A javítás ellenőrizve és elfogadva.",
    createdAt: createRelativeDate(-8, 9),
    dueAt: createRelativeDate(-4, 14),
    assignedAt: createRelativeDate(-7, 8),
    completedAt: createRelativeDate(-5, 12),
    inspectedAt: createRelativeDate(-4, 10),
  },
  {
    id: 515,
    location: {
      id: 15,
      name: "Garázs",
      roomNumber: null,
      area: {
        id: 3,
        name: "Kiszolgáló épület",
      },
    },
    assignments: createAssignments(createRelativeDate(-3, 8), [
      secondaryWorkerOne,
      secondaryWorkerTwo,
    ]),
    title: "Akadozó garázskapu",
    status: "REWORK",
    priority: 5,
    requiresApproval: false,
    description:
      "A garázskapu nyitás közben többször megakad, majd csak újabb indításra folytatja a mozgást.",
    workNote:
      "A vezetősíneket megtisztítottam, és a mozgó alkatrészeket megkentem.",
    managerNote:
      "A hiba ismét jelentkezett, a meghajtómotor és a végálláskapcsoló ellenőrzése szükséges.",
    createdAt: createRelativeDate(-3, 7),
    dueAt: createRelativeDate(0, 11),
    assignedAt: createRelativeDate(-3, 8),
    completedAt: createRelativeDate(-1, 12),
    inspectedAt: createRelativeDate(-1, 15),
  },
  {
    id: 516,
    location: {
      id: 16,
      name: "Utánpótlás öltöző",
      roomNumber: "104",
      area: {
        id: 1,
        name: "Főépület",
      },
    },
    assignments: createAssignments(createRelativeDate(-1, 10), [
      secondaryWorkerTwo,
    ]),
    title: "Törött padlólap",
    status: "ASSIGNED",
    priority: 5,
    requiresApproval: false,
    description:
      "Az öltöző bejáratánál az egyik padlólap megrepedt, a széle kissé kiemelkedik.",
    workNote: null,
    managerNote:
      "A sérült területet a javításig jól láthatóan el kell keríteni.",
    createdAt: createRelativeDate(-1, 8),
    dueAt: createRelativeDate(1, 9),
    assignedAt: createRelativeDate(-1, 10),
    completedAt: null,
    inspectedAt: null,
  },
  {
    id: 517,
    location: {
      id: 17,
      name: "Orvosi szoba",
      roomNumber: "109",
      area: {
        id: 2,
        name: "Sportközpont",
      },
    },
    assignments: createAssignments(createRelativeDate(-5, 8)),
    title: "Kilazult fali polc",
    status: "COMPLETED",
    priority: 5,
    requiresApproval: false,
    description:
      "Az orvosi eszközöket tartó fali polc jobb oldali rögzítése meglazult.",
    workNote:
      "A rögzítést új tiplikkel megerősítettem, majd terheléssel ellenőriztem.",
    managerNote: null,
    createdAt: createRelativeDate(-6, 11),
    dueAt: createRelativeDate(-2, 13),
    assignedAt: createRelativeDate(-5, 8),
    completedAt: createRelativeDate(-2, 10),
    inspectedAt: null,
  },
  {
    id: 518,
    location: {
      id: 18,
      name: "Lépcsőház",
      roomNumber: null,
      area: {
        id: 1,
        name: "Főépület",
      },
    },
    assignments: createAssignments(createRelativeDate(0, 8)),
    title: "Villogó vészvilágítás",
    status: "ASSIGNED",
    priority: 5,
    requiresApproval: true,
    description:
      "A második emeleti lépcsőfordulóban a vészvilágítás lámpája folyamatosan villog.",
    workNote: null,
    managerNote: "Biztonsági okból sürgős ellenőrzés szükséges.",
    createdAt: createRelativeDate(0, 7),
    dueAt: createRelativeDate(0, 10),
    assignedAt: createRelativeDate(0, 8),
    completedAt: null,
    inspectedAt: null,
  },
  {
    id: 519,
    location: {
      id: 19,
      name: "Jegypénztár",
      roomNumber: "P02",
      area: {
        id: 4,
        name: "Stadion",
      },
    },
    assignments: createAssignments(createRelativeDate(-4, 9)),
    title: "Nem záródó ablak",
    status: "CANCELLED",
    priority: 3,
    requiresApproval: false,
    description:
      "A jegypénztár oldalsó ablaka nem záródik megfelelően, a kilincs nehezen mozdul.",
    workNote: null,
    managerNote:
      "A feladat törölve, az ablak teljes cseréje külön beruházás keretében történik.",
    createdAt: createRelativeDate(-5, 13),
    dueAt: null,
    assignedAt: createRelativeDate(-4, 9),
    completedAt: null,
    inspectedAt: null,
  },
  {
    id: 520,
    location: {
      id: 20,
      name: "Mosókonyha",
      roomNumber: "B08",
      area: {
        id: 3,
        name: "Kiszolgáló épület",
      },
    },
    assignments: createAssignments(createRelativeDate(0, 7), [
      secondaryWorkerOne,
    ]),
    title: "Szivárgó vízcsatlakozás",
    status: "ASSIGNED",
    priority: 5,
    requiresApproval: false,
    description:
      "Az egyik mosógép mögötti vízcsatlakozásnál lassú szivárgás észlelhető.",
    workNote: null,
    managerNote:
      "A javítás előtt a mosógépet le kell választani a vízhálózatról.",
    createdAt: createRelativeDate(0, 6),
    dueAt: createRelativeDate(0, 14),
    assignedAt: createRelativeDate(0, 7),
    completedAt: null,
    inspectedAt: null,
  },
];
