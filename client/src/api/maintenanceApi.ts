import type {
  AssignMaintenanceTaskRequest,
  CompleteMaintenanceTaskRequest,
  CreateMaintenanceTaskRequest,
  ReturnMaintenanceTaskRequest,
  MaintenanceTaskResponse,
} from "../types/maintenanceApi";

import type {
  MaintenanceLocation,
  MaintenanceWorker,
} from "../types/maintenance";

const MAINTENANCE_BASE_URL = "/api/maintenance";
const MAINTENANCE_API_URL = `${MAINTENANCE_BASE_URL}/tasks`;

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const hasBody = options.body !== undefined;

  const res = await fetch(url, {
    credentials: "include",
    ...options,
    headers: {
      Accept: "application/json",
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    let msg = "A művelet sikertelen.";

    try {
      const err = (await res.json()) as {
        msg?: string;
      };

      if (err.msg) {
        msg = err.msg;
      }
    } catch {
      //
    }
    throw new Error(msg);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export function getMaintenanceTasks(): Promise<MaintenanceTaskResponse[]> {
  return request<MaintenanceTaskResponse[]>(MAINTENANCE_API_URL);
}

export function getMaintenanceTasksForWorker(
  workerId: number,
): Promise<MaintenanceTaskResponse[]> {
  if (!Number.isInteger(workerId) || workerId < 1) {
    throw new Error("Érvénytelen karbantartó-azonosító");
  }
  return request<MaintenanceTaskResponse[]>(
    `${MAINTENANCE_API_URL}/worker/${workerId}`,
  );
}

export function createMaintenanceTask(
  values: CreateMaintenanceTaskRequest,
): Promise<MaintenanceTaskResponse> {
  return request<MaintenanceTaskResponse>(MAINTENANCE_API_URL, {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function assignMaintenanceTask(
  taskId: number,
  values: AssignMaintenanceTaskRequest,
): Promise<MaintenanceTaskResponse> {
  return request<MaintenanceTaskResponse>(
    `${MAINTENANCE_API_URL}/${taskId}/assign`,
    { method: "PATCH", body: JSON.stringify(values) },
  );
}

export function completeMaintenanceTask(
  taskId: number,
  values: CompleteMaintenanceTaskRequest,
): Promise<MaintenanceTaskResponse> {
  return request<MaintenanceTaskResponse>(
    `${MAINTENANCE_API_URL}/${taskId}/complete`,
    { method: "PATCH", body: JSON.stringify(values) },
  );
}

export function approveMaintenanceTask(
  taskId: number,
): Promise<MaintenanceTaskResponse> {
  return request<MaintenanceTaskResponse>(
    `${MAINTENANCE_API_URL}/${taskId}/approve`,
    { method: "PATCH" },
  );
}

export function cancelMaintenanceTask(
  taskId: number,
): Promise<MaintenanceTaskResponse> {
  return request<MaintenanceTaskResponse>(
    `${MAINTENANCE_API_URL}/${taskId}/cancel`,
    { method: "PATCH" },
  );
}

export function returnMaintenanceTaskToRework(
  taskId: number,
  values: ReturnMaintenanceTaskRequest,
): Promise<MaintenanceTaskResponse> {
  return request<MaintenanceTaskResponse>(
    `${MAINTENANCE_API_URL}/${taskId}/rework`,
    {
      method: "PATCH",
      body: JSON.stringify(values),
    },
  );
}

export function getMaintenanceWorkers(): Promise<MaintenanceWorker[]> {
  return request<MaintenanceWorker[]>(`${MAINTENANCE_BASE_URL}/workers`);
}

export function getMaintenanceLocations(): Promise<MaintenanceLocation[]> {
  return request<MaintenanceLocation[]>(`${MAINTENANCE_BASE_URL}/locations`);
}
