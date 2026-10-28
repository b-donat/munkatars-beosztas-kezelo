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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Laza korlátrögzítés",
    status: "ASSIGNED",
    priority: 5,

    description:
      "A játékoskijáró melletti korlát egyik rögzítési pontja meglazult.",
    workNote: null,
    managerNote: "A következő mérkőzés előtt szükséges kijavítani.",

    createdAt: createRelativeDate(-2, 13),
    dueAt: createRelativeDate(0, 17),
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Nem működő konnektor",
    status: "ASSIGNED",
    priority: 4,

    description: "Az ablak melletti dupla konnektor egyik aljzata nem működik.",
    workNote: null,
    managerNote: null,

    createdAt: createRelativeDate(-1, 15),
    dueAt: createRelativeDate(1, 11),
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Sérült ajtózár",
    status: "REWORK",
    priority: 7,

    description:
      "A raktár ajtózárja nehezen fordul, az ajtó időnként nem zárható be. A raktár ajtózárja nehezen fordul, az ajtó időnként nem zárható be.",
    workNote: "A zárbetét tisztítása és kenése megtörtént.",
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Információs tábla rögzítése",
    status: "APPROVED",
    priority: 1,

    description:
      "A recepció mellett található információs tábla alsó rögzítése meglazult. A recepció mellett található információs tábla alsó rögzítése meglazult.",
    workNote: "A tábla új csavarokkal rögzítve, a stabilitása ellenőrizve.",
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Laza fali kapaszkodó",
    status: "ASSIGNED",
    priority: 5,

    description:
      "A konditerem bejárata melletti fali kapaszkodó egyik rögzítése meglazult.",
    workNote: null,
    managerNote: "A javítást a következő edzés előtt el kell végezni.",

    createdAt: createRelativeDate(-2, 10),
    dueAt: createRelativeDate(0, 15),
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Nem működő mennyezeti lámpa",
    status: "ASSIGNED",
    priority: 3,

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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Lassan folyik le a mosdó",
    status: "REWORK",
    priority: 6,

    description:
      "A jobb oldali mosdókagylóban lassan folyik le a víz, használat közben gyorsan megtelik.",
    workNote: "A lefolyó tisztítása megtörtént.",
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Sérült konnektorfedél",
    status: "COMPLETED",
    priority: 4,

    description:
      "Az ablak melletti konnektor fedele megrepedt és részben elvált a faltól.",
    workNote:
      "A sérült konnektorfedelet új fedélre cseréltem és a rögzítést ellenőriztem.",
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Zajos szellőzőventilátor",
    status: "ASSIGNED",
    priority: 4,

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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Laza szekrényajtó",
    status: "APPROVED",
    priority: 2,

    description:
      "A mosogató melletti felső szekrény ajtaja megsüllyedt és nehezen záródott.",
    workNote:
      "A pántokat beállítottam, a meglazult rögzítőcsavarokat kicseréltem.",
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Akadozó garázskapu",
    status: "REWORK",
    priority: 7,

    description:
      "A garázskapu nyitás közben többször megakad, majd csak újabb indításra folytatja a mozgást.",
    workNote:
      "A vezetősínek tisztítása és kenése megtörtént, a kapu működését ellenőriztem.",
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Törött padlólap",
    status: "ASSIGNED",
    priority: 6,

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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Kilazult fali polc",
    status: "COMPLETED",
    priority: 5,

    description:
      "Az orvosi eszközöket tartó fali polc jobb oldali rögzítése meglazult.",
    workNote:
      "A polcot új tiplikkel és nagyobb teherbírású csavarokkal rögzítettem.",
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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Villogó vészvilágítás",
    status: "ASSIGNED",
    priority: 7,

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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Nem záródó ablak",
    status: "CANCELLED",
    priority: 3,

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

    maintenanceWorker: {
      id: 18,
      firstName: "Kovács",
      lastName: "András",
    },

    title: "Szivárgó vízcsatlakozás",
    status: "ASSIGNED",
    priority: 6,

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
