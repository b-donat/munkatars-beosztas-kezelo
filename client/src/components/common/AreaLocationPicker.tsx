import { useMemo, useState } from "react";

import FormLabel from "../FormLabel";

export interface AreaLocationPickerArea {
  id: number;
  name: string;
}

export interface AreaLocationPickerLocation {
  id: number;
  name: string;
  roomNumber?: string | null;
  area: AreaLocationPickerArea;
}

interface AreaLocationPickerProps {
  idPrefix: string;
  locations: AreaLocationPickerLocation[];
  selectedAreaId: number;
  selectedLocationId: number;
  disabled?: boolean;
  required?: boolean;
  floatingLabels?: boolean;
  onAreaChange: (areaId: number) => void;
  onLocationChange: (locationId: number) => void;
}

function formatLocationName(location: AreaLocationPickerLocation): string {
  return [location.roomNumber, location.name].filter(Boolean).join(" - ");
}

export default function AreaLocationPicker({
  idPrefix,
  locations,
  selectedAreaId,
  selectedLocationId,
  disabled = false,
  required = false,
  floatingLabels = false,
  onAreaChange,
  onLocationChange,
}: AreaLocationPickerProps) {
  const [locationSearch, setLocationSearch] = useState("");
  const [locationListOpen, setLocationListOpen] = useState(false);

  const areas = useMemo(
    () =>
      Array.from(
        new Map(
          locations.map((location) => [location.area.id, location.area]),
        ).values(),
      ),
    [locations],
  );

  const selectedLocation =
    locations.find((location) => location.id === selectedLocationId) ?? null;

  const areaLocations = locations.filter(
    (location) => location.area.id === selectedAreaId,
  );

  const normalizedSearch = locationSearch.trim().toLocaleLowerCase("hu-HU");

  const matchingLocations = areaLocations.filter((location) => {
    if (!normalizedSearch) {
      return true;
    }

    return [location.name, location.roomNumber ?? ""].some((value) =>
      value.toLocaleLowerCase("hu-HU").includes(normalizedSearch),
    );
  });

  const inputDisplayValue = locationListOpen
    ? locationSearch
    : selectedLocation
      ? formatLocationName(selectedLocation)
      : "";

  function handleAreaChange(areaId: number) {
    setLocationSearch("");
    setLocationListOpen(false);

    onAreaChange(areaId);
    onLocationChange(0);
  }

  function handleLocationSelection(location: AreaLocationPickerLocation) {
    onLocationChange(location.id);
    setLocationSearch("");
    setLocationListOpen(false);
  }

  function handleClearLocation() {
    onLocationChange(0);
    setLocationSearch("");
    setLocationListOpen(false);
  }

  return (
    <div className="row g-3">
      <div className="col-6">
        {floatingLabels ? (
          <div className="form-floating">
            <select
              id={`${idPrefix}-area`}
              className="form-select"
              value={selectedAreaId || ""}
              onChange={(event) => handleAreaChange(Number(event.target.value))}
              disabled={disabled || areas.length === 0}
              required={required}
            >
              <option value="">
                {areas.length === 0
                  ? "Nincs választható terület"
                  : "Válassz területet"}
              </option>

              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>

            <label htmlFor={`${idPrefix}-area`}>
              Terület{required ? " *" : ""}
            </label>
          </div>
        ) : (
          <>
            <FormLabel htmlFor={`${idPrefix}-area`} required={required}>
              Terület
            </FormLabel>

            <select
              id={`${idPrefix}-area`}
              className="form-select"
              value={selectedAreaId || ""}
              onChange={(event) => handleAreaChange(Number(event.target.value))}
              disabled={disabled || areas.length === 0}
              required={required}
            >
              <option value="">
                {areas.length === 0
                  ? "Nincs választható terület"
                  : "Válassz területet"}
              </option>

              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </>
        )}
      </div>

      <div className="col-6">
        {floatingLabels ? (
          <div className="form-floating position-relative">
            <input
              id={`${idPrefix}-location-search`}
              type="search"
              className="form-control"
              value={inputDisplayValue}
              onChange={(event) => {
                setLocationSearch(event.target.value);
                setLocationListOpen(true);
              }}
              onFocus={() => {
                setLocationSearch("");
                setLocationListOpen(true);
              }}
              onBlur={() => {
                window.setTimeout(() => {
                  setLocationSearch("");
                  setLocationListOpen(false);
                }, 100);
              }}
              placeholder="Helyiség"
              autoComplete="off"
              disabled={disabled || areaLocations.length === 0}
              required={required && selectedLocationId === 0}
              aria-expanded={locationListOpen}
              aria-controls={`${idPrefix}-location-results`}
            />

            <label htmlFor={`${idPrefix}-location-search`}>
              Helyiség{required ? " *" : ""}
            </label>

            {locationListOpen && (
              <div
                id={`${idPrefix}-location-results`}
                className="location-search-results list-group position-absolute start-0 end-0 mt-1 shadow-sm overflow-auto z-3"
              >
                <button
                  type="button"
                  className="list-group-item list-group-item-action text-body-secondary"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={handleClearLocation}
                >
                  Nincs kiválasztva
                </button>
                {matchingLocations.length > 0 ? (
                  matchingLocations.map((location) => {
                    const isSelected = location.id === selectedLocationId;

                    return (
                      <button
                        key={location.id}
                        type="button"
                        aria-current={isSelected ? "true" : undefined}
                        className={`list-group-item list-group-item-action ${
                          isSelected
                            ? "bg-primary text-white border-primary"
                            : ""
                        }`}
                        onMouseDown={(event) => {
                          event.preventDefault();
                          handleLocationSelection(location);
                        }}
                      >
                        {formatLocationName(location)}
                      </button>
                    );
                  })
                ) : (
                  <div className="list-group-item text-body-secondary">
                    Nincs találat
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            <FormLabel
              htmlFor={`${idPrefix}-location-search`}
              required={required}
            >
              Helyiség
            </FormLabel>

            <div className="position-relative">
              <input
                id={`${idPrefix}-location-search`}
                type="search"
                className="form-control"
                value={inputDisplayValue}
                onChange={(event) => {
                  setLocationSearch(event.target.value);
                  setLocationListOpen(true);
                }}
                onFocus={() => {
                  setLocationSearch("");
                  setLocationListOpen(true);
                }}
                onBlur={() => {
                  window.setTimeout(() => {
                    setLocationSearch("");
                    setLocationListOpen(false);
                  }, 100);
                }}
                placeholder="Helyiség keresése..."
                autoComplete="off"
                disabled={disabled || areaLocations.length === 0}
                required={required && selectedLocationId === 0}
                aria-expanded={locationListOpen}
                aria-controls={`${idPrefix}-location-results`}
              />

              {locationListOpen && (
                <div
                  id={`${idPrefix}-location-results`}
                  className="location-search-results list-group position-absolute start-0 end-0 mt-1 shadow-sm overflow-auto z-3"
                >
                  <button
                    type="button"
                    className="list-group-item list-group-item-action text-body-secondary"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={handleClearLocation}
                  >
                    Nincs kiválasztva
                  </button>
                  {matchingLocations.length > 0 ? (
                    matchingLocations.map((location) => {
                      const isSelected = location.id === selectedLocationId;

                      return (
                        <button
                          key={location.id}
                          type="button"
                          aria-current={isSelected ? "true" : undefined}
                          className={`list-group-item list-group-item-action ${
                            isSelected
                              ? "bg-primary text-white border-primary"
                              : ""
                          }`}
                          onMouseDown={(event) => {
                            event.preventDefault();
                            handleLocationSelection(location);
                          }}
                        >
                          {formatLocationName(location)}
                        </button>
                      );
                    })
                  ) : (
                    <div className="list-group-item text-body-secondary">
                      Nincs találat
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
