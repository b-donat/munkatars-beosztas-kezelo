import { request } from "./apiClient";

export interface CleaningEventTemplateTask {
  id: number;
  title: string;
  offsetMinutes: number;
  locationId: number;
  cleanerId: number | null;

  location: {
    id: number;
    name: string;
    roomNumber: string | null;
    area: {
      id: number;
      name: string;
    };
  };

  cleaner: {
    id: number;
    firstName: string;
    lastName: string;
    role: "CLEANER";
    isActive: boolean;
  } | null;
}

export interface CleaningEventTemplate {
  id: number;
  name: string;
  isActive: boolean;
  taskTemplates: CleaningEventTemplateTask[];
}

export interface CreateEventTemplateTaskRequest {
  locationId: number;
  cleanerId: number | null;
  title: string;
  offsetMinutes: number;
}

export interface CreateCleaningEventTemplateRequest {
  name: string;
  tasks: CreateEventTemplateTaskRequest[];
}

export interface CleaningEventTaskPreview {
  eventTaskTemplateId: number;
  title: string;
  offsetMinutes: number;
  taskDate: string;
  scheduledAt: string;
  cleanerId: number | null;

  location: {
    id: number;
    name: string;
    roomNumber: string | null;
    area: {
      id: number;
      name: string;
    };
  };

  cleaner: {
    id: number;
    firstName: string;
    lastName: string;
  } | null;
}

export interface CleaningEventPreview {
  eventTemplateId: number;
  templateName: string;
  startsAt: string;
  tasks: CleaningEventTaskPreview[];
}

export interface CreateCleaningEventRequest {
  eventTemplateId: number;
  name: string;
  startsAt: string;
}

export interface CreatedCleaningEvent {
  id: number;
  name: string;
  startsAt: string;
  createdCount: number;
}

const CLEANING_API_URL = "/api/cleaning";

export function getCleaningEventTemplates(): Promise<CleaningEventTemplate[]> {
  return request<CleaningEventTemplate[]>(
    `${CLEANING_API_URL}/event-templates`,
  );
}

export function createCleaningEventTemplate(
  values: CreateCleaningEventTemplateRequest,
): Promise<CleaningEventTemplate> {
  return request<CleaningEventTemplate>(`${CLEANING_API_URL}/event-templates`, {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function previewCleaningEvent(
  eventTemplateId: number,
  startsAt: string,
): Promise<CleaningEventPreview> {
  return request<CleaningEventPreview>(`${CLEANING_API_URL}/events/preview`, {
    method: "POST",
    body: JSON.stringify({
      eventTemplateId,
      startsAt,
    }),
  });
}

export function createCleaningEvent(
  values: CreateCleaningEventRequest,
): Promise<CreatedCleaningEvent> {
  return request<CreatedCleaningEvent>(`${CLEANING_API_URL}/events`, {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export function deactivateCleaningEventTemplate(
  templateId: number,
): Promise<void> {
  return request<void>(
    `${CLEANING_API_URL}/event-templates/${templateId}/deactivate`,
    {
      method: "PATCH",
    },
  );
}
