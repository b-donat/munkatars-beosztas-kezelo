interface CleaningLocationNameInput {
  name: string;
  roomNumber: string | null;
}

export function formatCleaningLocationName(
  location: CleaningLocationNameInput,
): string {
  return location.roomNumber
    ? `${location.roomNumber} - ${location.name}`
    : location.name;
}
