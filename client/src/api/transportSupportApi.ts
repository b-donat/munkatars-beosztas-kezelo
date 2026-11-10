import type {
  TransportContact,
  TransportCustomer,
  TransportDriver,
} from "../types/transport";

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

  return "A fuvaradatok betöltése sikertelen.";
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<T>;
}

export function getTransportCustomers(): Promise<TransportCustomer[]> {
  return getJson<TransportCustomer[]>("/api/transport/customers");
}

export function getTransportContacts(): Promise<TransportContact[]> {
  return getJson<TransportContact[]>("/api/transport/contacts");
}

export function getTransportDrivers(): Promise<TransportDriver[]> {
  return getJson<TransportDriver[]>("/api/transport/drivers");
}
