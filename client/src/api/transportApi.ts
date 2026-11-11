import type { Transport } from "../types/transport";

export interface SaveTransportInput {
  customerId: number;
  contactId: number;
  vehicleId: number;
  driverId: number | null;

  departureAddressId: number;
  arrivalAddressId: number;

  departureTime: string;
  garageDepartureTime: string | null;
  expectedArrivalTime: string | null;

  passengerCount: number;
  description: string | null;
  stopAddressIds: number[];

  status: Transport["status"];
}

async function getErrorMessage(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);

  if (typeof body === "object" && body !== null) {
    const errorBody = body as {
      msg?: unknown;
      message?: unknown;
    };

    if (typeof errorBody.msg === "string") {
      return errorBody.msg;
    }

    if (typeof errorBody.message === "string") {
      return errorBody.message;
    }
  }

  return "A fuvarművelet sikertelen.";
}

export async function getTransports(): Promise<Transport[]> {
  const response = await fetch("/api/transport/transports", {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<Transport[]>;
}

export async function createTransport(
  input: SaveTransportInput,
): Promise<Transport> {
  const response = await fetch("/api/transport/transports", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<Transport>;
}

export async function updateTransport(
  transportId: number,
  input: SaveTransportInput,
): Promise<Transport> {
  const response = await fetch(`/api/transport/transports/${transportId}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<Transport>;
}
