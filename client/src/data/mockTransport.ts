import type {
  Transport,
  TransportAddress,
  TransportContact,
  TransportCustomer,
  TransportDriver,
  Vehicle,
} from "../types/transport";

/*
 * dayOffset:
 *   0 = hétfő
 *   1 = kedd
 *   2 = szerda
 *   3 = csütörtök
 *   4 = péntek
 *   5 = szombat
 *   6 = vasárnap
 *
 * weekOffset:
 *   0 = aktuális hét
 *   1 = következő hét
 */
function createWeekDate(
  weekOffset: number,
  dayOffset: number,
  hour: number,
  minute: number,
): string {
  const date = new Date();

  date.setHours(0, 0, 0, 0);

  const currentDay = date.getDay();
  const daysSinceMonday = currentDay === 0 ? 6 : currentDay - 1;

  date.setDate(date.getDate() - daysSinceMonday + weekOffset * 7 + dayOffset);

  date.setHours(hour, minute, 0, 0);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:00`;
}

/* Sofőrök */

const nagyPeter: TransportDriver = {
  id: 25,
  firstName: "Péter",
  lastName: "Nagy",
};

const szaboJanos: TransportDriver = {
  id: 27,
  firstName: "János",
  lastName: "Szabó",
};

const benceJanos: TransportDriver = {
  id: 12,
  firstName: "János",
  lastName: "Bence",
};

export const mockDrivers: TransportDriver[] = [
  benceJanos,
  nagyPeter,
  szaboJanos,
];

/* Közös címek */

const etoPark: TransportAddress = {
  id: 1,
  name: "ETO Stadion",
  country: "Magyarország",
  postalCode: "9027",
  city: "Győr",
  street: "Nagysándor József utca",
  houseNumber: "33.",
  locationDetail: "",
  isActive: true,
};

const budapestTrainingCenter: TransportAddress = {
  id: 2,
  name: "Edzőközpont",
  country: "Magyarország",
  postalCode: "1112",
  city: "Budapest",
  street: "Sport utca",
  houseNumber: "8.",
  locationDetail: "",
  isActive: true,
};

const gyorStation: TransportAddress = {
  id: 3,
  name: "Győr vasútállomás",
  country: "Magyarország",
  postalCode: "9021",
  city: "Győr",
  street: "Révai Miklós utca",
  houseNumber: "4-6.",
  locationDetail: "Főbejárat",
  isActive: true,
};

const sopronStadium: TransportAddress = {
  id: 4,
  name: "Városi Stadion",
  country: "Magyarország",
  postalCode: "9400",
  city: "Sopron",
  street: "Káposztás utca",
  houseNumber: "4.",
  locationDetail: "Vendégbejárat",
  isActive: true,
};

const budapestStadium: TransportAddress = {
  id: 5,
  name: "Illovszky Rudolf Stadion",
  country: "Magyarország",
  postalCode: "1139",
  city: "Budapest",
  street: "Fáy utca",
  houseNumber: "58.",
  locationDetail: "Vendégcsapat parkoló",
  isActive: true,
};

const airport: TransportAddress = {
  id: 6,
  name: "Liszt Ferenc Repülőtér",
  country: "Magyarország",
  postalCode: "1185",
  city: "Budapest",
  street: "Liszt Ferenc Nemzetközi Repülőtér",
  houseNumber: "2.",
  locationDetail: "2B terminál, érkezési szint",
  isActive: true,
};

const szegedSportCenter: TransportAddress = {
  id: 7,
  name: "Szegedi Sportközpont",
  country: "Magyarország",
  postalCode: "6723",
  city: "Szeged",
  street: "Temesvári körút",
  houseNumber: "33.",
  locationDetail: "Főbejárat",
  isActive: true,
};

/* Járművek */

const teamBus: Vehicle = {
  id: 1,
  licensePlate: "AABC-123",
  vehicleType: "BUS",
  capacity: 49,
  isActive: true,
};

const companyCar: Vehicle = {
  id: 2,
  licensePlate: "ETO-001",
  vehicleType: "CAR",
  capacity: 5,
  isActive: true,
};

const minibus: Vehicle = {
  id: 3,
  licensePlate: "KLM-456",
  vehicleType: "MINIBUS",
  capacity: 18,
  isActive: true,
};

const secondCar: Vehicle = {
  id: 4,
  licensePlate: "GYR-202",
  vehicleType: "CAR",
  capacity: 5,
  isActive: true,
};

const largeBus: Vehicle = {
  id: 5,
  licensePlate: "BUS-909",
  vehicleType: "BUS",
  capacity: 55,
  isActive: true,
};

/* Megrendelők */

const youthCustomer: TransportCustomer = {
  id: 1,
  name: "U16-os csapat",
  isActive: true,
};

const etoCustomer: TransportCustomer = {
  id: 2,
  name: "Női felnőtt csapat",
  isActive: true,
};

const academyCustomer: TransportCustomer = {
  id: 3,
  name: "U15 válogatott",
  isActive: true,
};

const eventCustomer: TransportCustomer = {
  id: 4,
  name: "Férfi felnőtt csapat",
  isActive: true,
};

/* Kapcsolattartók */

const nagyJanos: TransportContact = {
  id: 1,
  name: "Nagy János",
  phone: "+36 30 123 4567",
  email: "hosszu_email_kapcsolat@example.com",
  isActive: true,
};

const kissPeter: TransportContact = {
  id: 2,
  name: "Kiss Péter",
  phone: "+36 20 555 1122",
  email: "nagyon_hosszu_email_kiss.peter@example.com",
  isActive: true,
};

const tothGabor: TransportContact = {
  id: 3,
  name: "Tóth Gábor",
  phone: "+36 70 222 3344",
  email: "toth.gabor@example.com",
  isActive: true,
};

const vargaAdam: TransportContact = {
  id: 4,
  name: "Varga Ádám",
  phone: "+36 30 444 7788",
  email: "varga.adam@example.com",
  isActive: true,
};

const szaboAnna: TransportContact = {
  id: 5,
  name: "Szabó Anna",
  phone: "+36 30 987 6543",
  email: "szabo.anna@example.com",
  isActive: true,
};

const farkasBence: TransportContact = {
  id: 6,
  name: "Farkas Bence",
  phone: "+36 70 888 9911",
  email: "farkas.bence@example.com",
  isActive: true,
};

/*
 * The raw records do not contain the populated
 * driver relation yet. The mapping at the bottom
 * adds both driverId and driver consistently.
 */
type MockTransport = Omit<Transport, "driver" | "driverId">;

const rawTransports: MockTransport[] = [
  /* Aktuális hét */

  {
    id: 1042,
    customer: youthCustomer,
    contact: nagyJanos,
    vehicle: teamBus,

    departureAddress: {
      ...etoPark,
      locationDetail: "Főbejárat",
    },

    arrivalAddress: budapestTrainingCenter,

    departureTime: createWeekDate(0, 0, 7, 30),
    garageDepartureTime: createWeekDate(0, 0, 6, 45),
    expectedArrivalTime: createWeekDate(0, 0, 8, 45),

    stops: [],

    passengerCount: 18,
    status: "PLANNED",
    description: "Utánpótláscsapat szállítása.",
  },

  {
    id: 1043,
    customer: etoCustomer,
    contact: kissPeter,
    vehicle: companyCar,

    departureAddress: {
      ...etoPark,
      locationDetail: "Recepció előtt",
    },

    arrivalAddress: gyorStation,

    departureTime: createWeekDate(0, 2, 14, 15),
    garageDepartureTime: null,
    expectedArrivalTime: createWeekDate(0, 2, 14, 35),

    stops: [],

    passengerCount: 3,
    status: "COMPLETED",
    description: "Vendégek szállítása a vasútállomásra.",
  },

  {
    id: 1044,
    customer: academyCustomer,
    contact: tothGabor,
    vehicle: minibus,

    departureAddress: etoPark,
    arrivalAddress: sopronStadium,

    departureTime: createWeekDate(0, 4, 9, 0),
    garageDepartureTime: createWeekDate(0, 4, 8, 20),
    expectedArrivalTime: createWeekDate(0, 4, 11, 30),

    stops: [
      {
        id: 101,
        stopNumber: 1,
        address: {
          id: 101,
          name: "Abdai találkozási pont",
          country: "Magyarország",
          postalCode: "9151",
          city: "Abda",
          street: "Bécsi utca",
          houseNumber: "10.",
          locationDetail: "Sportpálya előtti parkoló",
          isActive: true,
        },
      },
      {
        id: 102,
        stopNumber: 2,
        address: {
          id: 102,
          name: "Csornai találkozási pont",
          country: "Magyarország",
          postalCode: "9300",
          city: "Csorna",
          street: "Soproni út",
          houseNumber: "12.",
          locationDetail: "Parkoló",
          isActive: true,
        },
      },
      {
        id: 103,
        stopNumber: 3,
        address: {
          id: 103,
          name: "Kapuvári felvételi pont",
          country: "Magyarország",
          postalCode: "9330",
          city: "Kapuvár",
          street: "Fő tér",
          houseNumber: "1.",
          locationDetail: "Buszmegálló mellett",
          isActive: true,
        },
      },
    ],

    passengerCount: 14,
    status: "PLANNED",
    description: "Akadémiai csapat szállítása három köztes megállóval.",
  },

  {
    id: 1045,
    customer: eventCustomer,
    contact: szaboAnna,
    vehicle: minibus,

    departureAddress: etoPark,

    arrivalAddress: {
      id: 104,
      name: "Városi Sportcentrum",
      country: "Magyarország",
      postalCode: "8200",
      city: "Veszprém",
      street: "Wartha Vince utca",
      houseNumber: "3.",
      locationDetail: "Vendégcsapat parkoló",
      isActive: true,
    },

    departureTime: createWeekDate(0, 6, 10, 0),
    garageDepartureTime: createWeekDate(0, 6, 9, 15),
    expectedArrivalTime: createWeekDate(0, 6, 12, 15),

    stops: [
      {
        id: 104,
        stopNumber: 1,
        address: {
          id: 105,
          name: "Pannonhalmi találkozási pont",
          country: "Magyarország",
          postalCode: "9090",
          city: "Pannonhalma",
          street: "Petőfi Sándor utca",
          houseNumber: "12.",
          locationDetail: "Sportpálya bejárata",
          isActive: true,
        },
      },
      {
        id: 105,
        stopNumber: 2,
        address: {
          id: 106,
          name: "Zirci pihenő",
          country: "Magyarország",
          postalCode: "8420",
          city: "Zirc",
          street: "Kossuth Lajos utca",
          houseNumber: "18.",
          locationDetail: "Áruház előtti parkoló",
          isActive: true,
        },
      },
    ],

    passengerCount: 16,
    status: "PLANNED",
    description: "Játékosok felvétele két találkozási ponton.",
  },

  {
    id: 1050,
    customer: eventCustomer,
    contact: szaboAnna,
    vehicle: secondCar,

    departureAddress: {
      ...etoPark,
      locationDetail: "Recepció előtt",
    },

    arrivalAddress: airport,

    departureTime: createWeekDate(0, 0, 15, 30),
    garageDepartureTime: createWeekDate(0, 0, 15, 0),
    expectedArrivalTime: createWeekDate(0, 0, 17, 15),

    stops: [],

    passengerCount: 3,
    status: "PLANNED",
    description: "Vendégek szállítása a repülőtérre.",
  },

  {
    id: 1051,
    customer: academyCustomer,
    contact: tothGabor,
    vehicle: minibus,

    departureAddress: etoPark,
    arrivalAddress: budapestTrainingCenter,

    departureTime: createWeekDate(0, 1, 8, 15),
    garageDepartureTime: createWeekDate(0, 1, 7, 35),
    expectedArrivalTime: createWeekDate(0, 1, 10, 20),

    stops: [
      {
        id: 111,
        stopNumber: 1,
        address: {
          id: 113,
          name: "Tatabányai felvételi pont",
          country: "Magyarország",
          postalCode: "2800",
          city: "Tatabánya",
          street: "Győri út",
          houseNumber: "7.",
          locationDetail: "Vasútállomás előtti parkoló",
          isActive: true,
        },
      },
    ],

    passengerCount: 12,
    status: "PLANNED",
    description: "Utánpótlás-játékosok szállítása az edzőközpontba.",
  },

  {
    id: 1052,
    customer: etoCustomer,
    contact: kissPeter,
    vehicle: companyCar,

    departureAddress: gyorStation,

    arrivalAddress: {
      ...etoPark,
      id: 114,
      locationDetail: "Főbejárat",
    },

    departureTime: createWeekDate(0, 2, 10, 30),
    garageDepartureTime: null,
    expectedArrivalTime: createWeekDate(0, 2, 10, 50),

    stops: [],

    passengerCount: 4,
    status: "COMPLETED",
    description: "Vendégek felvétele a vasútállomáson.",
  },

  {
    id: 1053,
    customer: youthCustomer,
    contact: vargaAdam,
    vehicle: teamBus,

    departureAddress: {
      ...etoPark,
      locationDetail: "Csapatbusz parkoló",
    },

    arrivalAddress: budapestStadium,

    departureTime: createWeekDate(0, 3, 13, 30),
    garageDepartureTime: createWeekDate(0, 3, 12, 45),
    expectedArrivalTime: createWeekDate(0, 3, 16, 15),

    stops: [
      {
        id: 112,
        stopNumber: 1,
        address: {
          id: 115,
          name: "Komáromi találkozási pont",
          country: "Magyarország",
          postalCode: "2900",
          city: "Komárom",
          street: "Szent László utca",
          houseNumber: "1.",
          locationDetail: "Sportcsarnok előtti parkoló",
          isActive: true,
        },
      },
      {
        id: 113,
        stopNumber: 2,
        address: {
          id: 116,
          name: "Budaörsi pihenő",
          country: "Magyarország",
          postalCode: "2040",
          city: "Budaörs",
          street: "Sport utca",
          houseNumber: "2.",
          locationDetail: "Nagy parkoló",
          isActive: true,
        },
      },
    ],

    passengerCount: 38,
    status: "PLANNED",
    description: "Csapat és szakmai stáb szállítása bajnoki mérkőzésre.",
  },

  {
    id: 1054,
    customer: eventCustomer,
    contact: szaboAnna,
    vehicle: secondCar,

    departureAddress: etoPark,
    arrivalAddress: gyorStation,

    departureTime: createWeekDate(0, 5, 11, 0),
    garageDepartureTime: null,
    expectedArrivalTime: createWeekDate(0, 5, 11, 20),

    stops: [],

    passengerCount: 2,
    status: "CANCELLED",
    description: "A vendégek programváltozása miatt törölve.",
  },

  {
    id: 1055,
    customer: etoCustomer,
    contact: nagyJanos,
    vehicle: minibus,

    departureAddress: etoPark,

    arrivalAddress: {
      id: 117,
      name: "ZTE Aréna",
      country: "Magyarország",
      postalCode: "8900",
      city: "Zalaegerszeg",
      street: "Október 6. tér",
      houseNumber: "16.",
      locationDetail: "Vendégcsapat bejárata",
      isActive: true,
    },

    departureTime: createWeekDate(0, 6, 14, 0),
    garageDepartureTime: createWeekDate(0, 6, 13, 10),
    expectedArrivalTime: createWeekDate(0, 6, 17, 15),

    stops: [
      {
        id: 114,
        stopNumber: 1,
        address: {
          id: 118,
          name: "Téti találkozási pont",
          country: "Magyarország",
          postalCode: "9100",
          city: "Tét",
          street: "Fő utca",
          houseNumber: "88.",
          locationDetail: "Sportpálya parkolója",
          isActive: true,
        },
      },
      {
        id: 115,
        stopNumber: 2,
        address: {
          id: 119,
          name: "Pápai felvételi pont",
          country: "Magyarország",
          postalCode: "8500",
          city: "Pápa",
          street: "Várkert út",
          houseNumber: "5.",
          locationDetail: "Buszmegálló",
          isActive: true,
        },
      },
      {
        id: 116,
        stopNumber: 3,
        address: {
          id: 120,
          name: "Sümegi pihenő",
          country: "Magyarország",
          postalCode: "8330",
          city: "Sümeg",
          street: "Kossuth Lajos utca",
          houseNumber: "15.",
          locationDetail: "Áruház melletti parkoló",
          isActive: true,
        },
      },
    ],

    passengerCount: 17,
    status: "PLANNED",
    description:
      "Játékosok felvétele három találkozási ponton, majd utazás Zalaegerszegre.",
  },

  /* Következő hét */

  {
    id: 1046,
    customer: youthCustomer,
    contact: vargaAdam,
    vehicle: teamBus,

    departureAddress: {
      ...etoPark,
      locationDetail: "Csapatbusz parkoló",
    },

    arrivalAddress: budapestStadium,

    departureTime: createWeekDate(1, 1, 8, 30),
    garageDepartureTime: createWeekDate(1, 1, 7, 45),
    expectedArrivalTime: createWeekDate(1, 1, 10, 15),

    stops: [],

    passengerCount: 34,
    status: "PLANNED",
    description: "Csapat és szakmai stáb szállítása.",
  },

  {
    id: 1047,
    customer: eventCustomer,
    contact: szaboAnna,
    vehicle: secondCar,

    departureAddress: etoPark,
    arrivalAddress: airport,

    departureTime: createWeekDate(1, 3, 11, 0),
    garageDepartureTime: null,
    expectedArrivalTime: createWeekDate(1, 3, 12, 45),

    stops: [],

    passengerCount: 2,
    status: "PLANNED",
    description: "Vendégek szállítása a repülőtérre.",
  },

  {
    id: 1048,
    customer: academyCustomer,
    contact: farkasBence,
    vehicle: largeBus,

    departureAddress: {
      ...etoPark,
      locationDetail: "Csapatbusz parkoló",
    },

    arrivalAddress: szegedSportCenter,

    departureTime: createWeekDate(1, 4, 8, 0),
    garageDepartureTime: createWeekDate(1, 4, 6, 30),
    expectedArrivalTime: createWeekDate(1, 4, 13, 15),

    stops: [
      {
        id: 106,
        stopNumber: 1,
        address: {
          id: 107,
          name: "Tatabányai találkozási pont",
          country: "Magyarország",
          postalCode: "2800",
          city: "Tatabánya",
          street: "Győri út",
          houseNumber: "7.",
          locationDetail: "Vasútállomás előtti parkoló",
          isActive: true,
        },
      },
      {
        id: 107,
        stopNumber: 2,
        address: {
          id: 108,
          name: "Budapesti felvételi pont",
          country: "Magyarország",
          postalCode: "1117",
          city: "Budapest",
          street: "Október huszonharmadika utca",
          houseNumber: "8-10.",
          locationDetail: "Buszparkoló",
          isActive: true,
        },
      },
      {
        id: 108,
        stopNumber: 3,
        address: {
          id: 109,
          name: "Kecskeméti pihenő",
          country: "Magyarország",
          postalCode: "6000",
          city: "Kecskemét",
          street: "Izsáki út",
          houseNumber: "12.",
          locationDetail: "Benzinkút melletti parkoló",
          isActive: true,
        },
      },
      {
        id: 109,
        stopNumber: 4,
        address: {
          id: 110,
          name: "Kiskunfélegyházi találkozási pont",
          country: "Magyarország",
          postalCode: "6100",
          city: "Kiskunfélegyháza",
          street: "Kossuth Lajos utca",
          houseNumber: "2.",
          locationDetail: "Buszmegálló",
          isActive: true,
        },
      },
      {
        id: 110,
        stopNumber: 5,
        address: {
          id: 111,
          name: "Szegedi szálláshely",
          country: "Magyarország",
          postalCode: "6726",
          city: "Szeged",
          street: "Szent-Györgyi Albert utca",
          houseNumber: "16-24.",
          locationDetail: "Recepció előtti buszöböl",
          isActive: true,
        },
      },
    ],

    passengerCount: 42,
    status: "PLANNED",
    description: "Csapat és kísérők szállítása öt köztes megálló érintésével.",
  },

  {
    id: 1049,
    customer: academyCustomer,

    contact: {
      id: 7,
      name: "Horváth Tamás",
      phone: "+36 20 111 2233",
      email: null,
      isActive: true,
    },

    vehicle: minibus,
    departureAddress: etoPark,

    arrivalAddress: {
      id: 112,
      name: "Sportcsarnok",
      country: "Magyarország",
      postalCode: "8000",
      city: "Székesfehérvár",
      street: "Gáz utca",
      houseNumber: "19.",
      locationDetail: "",
      isActive: true,
    },

    departureTime: createWeekDate(1, 5, 15, 30),
    garageDepartureTime: createWeekDate(1, 5, 14, 45),
    expectedArrivalTime: createWeekDate(1, 5, 16, 45),

    stops: [],

    passengerCount: 16,
    status: "CANCELLED",
    description: "A program változása miatt törölve.",
  },
];

const driverAssignments: Record<number, TransportDriver | null> = {
  /* Aktuális hét */
  1042: benceJanos,
  1043: benceJanos,
  1044: null,
  1045: nagyPeter,
  1050: benceJanos,
  1051: nagyPeter,
  1052: szaboJanos,
  1053: null,
  1054: benceJanos,
  1055: szaboJanos,

  /* Következő hét */
  1046: null,
  1047: benceJanos,
  1048: nagyPeter,
  1049: szaboJanos,
};

export const initialTransports: Transport[] = rawTransports.map((transport) => {
  const driver = driverAssignments[transport.id] ?? null;

  return {
    ...transport,
    driverId: driver?.id ?? null,
    driver,
  };
});
