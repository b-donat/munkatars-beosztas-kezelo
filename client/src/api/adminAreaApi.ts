import { request } from "./apiClient";

export interface AdminArea {
  id: number;
  name: string;
  isActive: boolean;
}

export interface CreateAdminAreaRequest {
  name: string;
}

export interface UpdateAdminAreaRequest {
  name: string;
}

export function getAdminAreas(): Promise<AdminArea[]> {
  return request<AdminArea[]>("/api/admin/areas");
}

export function createAdminArea(
  values: CreateAdminAreaRequest,
): Promise<AdminArea> {
  return request<AdminArea>("/api/admin/areas", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function updateAdminArea(
  areaId: number,
  values: UpdateAdminAreaRequest,
): Promise<AdminArea> {
  return request<AdminArea>(`/api/admin/areas/${areaId}`, {
    method: "PATCH",
    body: JSON.stringify(values),
  });
}

export function setAdminAreaStatus(
  areaId: number,
  isActive: boolean,
): Promise<AdminArea> {
  return request<AdminArea>(`/api/admin/areas/${areaId}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      isActive,
    }),
  });
}
