import type { Vehicle, VehicleType } from "../types/transport";

export interface CreateVehicleInput {
  licensePlate: string;
  vehicleType: VehicleType;
  capacity: number;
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

  return `A járműművelet sikertelen. HTTP ${response.status}`;
}

export async function getVehicles(): Promise<Vehicle[]> {
  const response = await fetch("/api/transport/vehicles", {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<Vehicle[]>;
}

export async function createVehicle(
  input: CreateVehicleInput,
): Promise<Vehicle> {
  const response = await fetch("/api/transport/vehicles", {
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

  return response.json() as Promise<Vehicle>;
}

export async function deactivateVehicle(vehicleId: number): Promise<Vehicle> {
  const response = await fetch(`/api/transport/vehicles/${vehicleId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<Vehicle>;
}
