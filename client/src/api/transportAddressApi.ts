import type { TransportAddress } from "../types/transport";

export interface CreateTransportAddressInput {
  name: string;
  country: string;
  postalCode: string;
  city: string;
  street: string;
  houseNumber: string;
  locationDetail: string;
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

  return "A címművelet sikertelen.";
}

export async function getTransportAddresses(): Promise<TransportAddress[]> {
  const response = await fetch("/api/transport/addresses", {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<TransportAddress[]>;
}

export async function createTransportAddress(
  input: CreateTransportAddressInput,
): Promise<TransportAddress> {
  const response = await fetch("/api/transport/addresses", {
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

  return response.json() as Promise<TransportAddress>;
}

export async function deleteTransportAddress(
  addressId: number,
): Promise<TransportAddress> {
  const response = await fetch(`/api/transport/addresses/${addressId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<TransportAddress>;
}
