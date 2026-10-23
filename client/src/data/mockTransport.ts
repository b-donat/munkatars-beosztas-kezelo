import type { Transport } from "../types/transport";

export const initialTransports: Transport[] = [
  {
    id: 1042,
    driverId: 12,

    customer: {
      id: 1,
      name: "ETO Utánpótlás Kft.",
      isActive: true,
    },

    contact: {
      id: 1,
      name: "Nagy János",
      phone: "+36 30 123 4567",
      email: "kapcsolat@example.com",
      isActive: true,
    },

    vehicle: {
      id: 1,
      licensePlate: "ABC-123",
      vehicleType: "BUS",
      capacity: 49,
      isActive: true,
    },

    departureAddress: {
      id: 1,
      name: "ETO Park",
      country: "Magyarország",
      postalCode: "9027",
      city: "Győr",
      street: "Nagysándor József utca",
      houseNumber: "31.",
      locationDetail: "",
      isActive: true,
    },

    arrivalAddress: {
      id: 2,
      name: "Edzőközpont",
      country: "Magyarország",
      postalCode: "1112",
      city: "Budapest",
      street: "Sport utca",
      houseNumber: "8.",
      locationDetail: "",
      isActive: true,
    },

    departureTime: "2026-10-20T07:30:00",
    garageDepartureTime: "2026-10-20T06:45:00",
    expectedArrivalTime: "2026-10-20T08:45:00",
    stops: [],
    passengerCount: 18,
    status: "PLANNED",
    description: "Utánpótláscsapat szállítása.",
  },
];
