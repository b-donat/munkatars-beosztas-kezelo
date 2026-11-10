import type {
  TransportContact,
  TransportCustomer,
  TransportDriver,
} from "../types/transport";

export interface CreateTransportContactInput {
  name: string;
  phone: string | null;
  email: string | null;
}

export interface EraseTransportContactResult {
  id: number;
  isActive: false;
  personalDataErased: true;
}

export interface CreateTransportCustomerInput {
  name: string;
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

  return "A fuvaradat-művelet sikertelen.";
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

export async function createTransportContact(
  input: CreateTransportContactInput,
): Promise<TransportContact> {
  const response = await fetch("/api/transport/contacts", {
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

  return response.json() as Promise<TransportContact>;
}

export async function createTransportCustomer(
  input: CreateTransportCustomerInput,
): Promise<TransportCustomer> {
  const response = await fetch("/api/transport/customers", {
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

  return response.json() as Promise<TransportCustomer>;
}

export async function deactivateTransportCustomer(
  customerId: number,
): Promise<TransportCustomer> {
  const response = await fetch(`/api/transport/customers/${customerId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<TransportCustomer>;
}

export async function eraseTransportContact(
  contactId: number,
): Promise<EraseTransportContactResult> {
  const response = await fetch(`/api/transport/contacts/${contactId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<EraseTransportContactResult>;
}
