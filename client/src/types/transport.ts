import type { TransportStatus } from "./status";

export type VehicleType = "CAR" | "MINIBUS" | "BUS";

export const vehicleTypeLabels: Record<VehicleType, string> = {
  CAR: "Személyautó",
  MINIBUS: "Kisbusz",
  BUS: "Busz",
};

export interface Vehicle {
  id: number;
  licensePlate: string;
  vehicleType: VehicleType;
  capacity: number;
  isActive: boolean;
}

export interface TransportContact {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  isActive: boolean;
}

export interface TransportCustomer {
  id: number;
  name: string;
  isActive: boolean;
}

export interface TransportAddress {
  id: number;
  name: string;
  country: string;
  postalCode: string;
  city: string;
  street: string;
  houseNumber: string;
  locationDetail: string;
  isActive: boolean;
}

export interface TransportStop {
  id: number;
  stopNumber: number;
  address: TransportAddress;
}

export interface TransportDriver {
  id: number;
  firstName: string;
  lastName: string;
}

export interface Transport {
  id: number;
  driverId: number | null;
  driver: TransportDriver | null;

  customer: TransportCustomer;
  contact: TransportContact;
  vehicle: Vehicle;
  departureAddress: TransportAddress;
  arrivalAddress: TransportAddress;
  stops: TransportStop[];

  departureTime: string;
  garageDepartureTime: string | null;
  expectedArrivalTime: string | null;

  passengerCount: number;
  status: TransportStatus;
  description: string | null;
}

export interface DriverOnCallDay {
  id: number;
  driverId: number;
  date: string;
  startTime?: string;
  endTime?: string;
  note?: string;
}

export function formatTransportAddress(address: TransportAddress): string {
  const baseAddress =
    `${address.country} ${address.postalCode} ${address.city}, ` +
    `${address.street} ${address.houseNumber}`;

  const locationDetail = address.locationDetail.trim();

  return locationDetail ? `${baseAddress}, ${locationDetail}` : baseAddress;
}
