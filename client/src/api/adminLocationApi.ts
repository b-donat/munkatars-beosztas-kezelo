import { request } from "./apiClient";

export interface AdminLocation {
  id: number;
  name: string;
  isActive: boolean;
  areaId: number;
  area: {
    id: number;
    name: string;
    isActive: boolean;
  };
}

export interface CreateAdminLocationRequest {
  name: string;
  areaId: number;
}

export interface UpdateAdminLocationRequest {
  name: string;
  areaId: number;
}

export function getAdminLocations(): Promise<AdminLocation[]> {
  return request<AdminLocation[]>("/api/admin/locations");
}

export function createAdminLocation(
  values: CreateAdminLocationRequest,
): Promise<AdminLocation> {
  return request<AdminLocation>("/api/admin/locations", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function updateAdminLocation(
  locationId: number,
  values: UpdateAdminLocationRequest,
): Promise<AdminLocation> {
  return request<AdminLocation>(`/api/admin/locations/${locationId}`, {
    method: "PATCH",
    body: JSON.stringify(values),
  });
}

export function setAdminLocationStatus(
  locationId: number,
  isActive: boolean,
): Promise<AdminLocation> {
  return request<AdminLocation>(`/api/admin/locations/${locationId}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      isActive,
    }),
  });
}
