import { useState } from "react";

import { vehicleTypeLabels, type Transport } from "../types/transport";
import { formatTime, formatWeekdayDate } from "../utils/dateFormat";

import RoutePoint from "./RoutePoint";

interface TransportCardProps {
  transport: Transport;
  variant?: "DRIVER" | "MANAGER";

  onOpenDetails?: (transportId: number) => void;
  onComplete?: (transportId: number) => void;
  onEdit?: (transport: Transport) => void;
}

export default function TransportCard({
  transport,
  variant = "DRIVER",
  onOpenDetails,
  onComplete,
  onEdit,
}: TransportCardProps) {
  const [everyStopVisible, setEveryStopVisible] = useState(false);

  const departureDate = new Date(transport.departureTime);

  const sortedStops = transport.stops
    .slice()
    .sort((first, second) => first.stopNumber - second.stopNumber);

  const collapsedStopsCount = 1;

  const visibleStops = everyStopVisible
    ? sortedStops
    : sortedStops.slice(0, collapsedStopsCount);

  const remainingStopCount = sortedStops.length - collapsedStopsCount;

  const garageDepartureDate = transport.garageDepartureTime
    ? new Date(transport.garageDepartureTime)
    : null;

  /* A kiállási idő jelenjen meg először, ha van */
  const primaryDate = garageDepartureDate ?? departureDate;

  const formattedDate = formatWeekdayDate(primaryDate);
  const formattedPrimaryTime = formatTime(primaryDate);
  const formattedDepartureTime = formatTime(departureDate);

  const primaryTimeLabel = garageDepartureDate ? "Kiállási idő" : "Indulás";

  const canModify = transport.status === "PLANNED";

  const vehicleIcon =
    transport.vehicle.vehicleType === "CAR"
      ? "bi-car-front"
      : transport.vehicle.vehicleType === "MINIBUS"
        ? "bi-bus-front"
        : "bi-bus-front-fill";

  return (
    <article
      className={`card transport-card shadow-sm overflow-hidden h-100  ${
        transport.status === "COMPLETED"
          ? "border-success"
          : transport.status === "CANCELLED"
            ? "border-danger"
            : ""
      }`}
    >
      <div className="card-body p-3 d-flex flex-column">
        {/* Státusz, időpontok */}
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div className="min-w-0">
            <div className="small text-body-secondary mb-1">
              {formattedDate} - #{transport.id}
            </div>

            <div className="d-flex align-items-baseline gap-2">
              <span className="fs-2 fw-bold text-primary lh-1">
                {formattedPrimaryTime}
              </span>

              <span className="small fw-semibold text-body-secondary">
                {primaryTimeLabel}
              </span>
            </div>

            {garageDepartureDate && (
              <div className="small text-body-secondary mt-1">
                Indulás:{" "}
                <span className="fw-bold text-body">
                  {formattedDepartureTime}
                </span>
              </div>
            )}
          </div>

          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            {transport.status === "COMPLETED" && (
              <span
                className="d-inline-flex align-items-center justify-content-center text-success-emphasis transport-status-icon"
                aria-label="Teljesítve"
                title="Teljesítve"
              >
                <i className="bi bi-check-lg fs-4" aria-hidden="true" />
              </span>
            )}
            {transport.status === "CANCELLED" && (
              <span
                className="d-inline-flex align-items-center justify-content-center text-danger-emphasis transport-status-icon"
                aria-label="Törölve"
                title="Törölve"
              >
                <i className="bi bi-x-lg fs-4" aria-hidden="true"></i>
              </span>
            )}

            {variant === "DRIVER" && onOpenDetails && (
              <button
                type="button"
                className="btn btn-outline-primary d-inline-flex align-items-center justify-content-center p-0 details-icon-button"
                onClick={() => onOpenDetails(transport.id)}
                aria-label={`A(z) #${transport.id} fuvar részleteinek megnyitása`}
                aria-haspopup="dialog"
                title="Részletek"
              >
                <i className="bi bi-info-circle fs-5" aria-hidden="true" />
              </button>
            )}

            {variant === "MANAGER" && canModify && (
              <button
                type="button"
                className="btn btn-outline-primary d-inline-flex align-items-center justify-content-center p-0 details-icon-button"
                disabled={!onEdit}
                onClick={() => onEdit?.(transport)}
                aria-label={`A(z) #${transport.id} fuvar módosítása`}
                title="Módosítás"
              >
                <i className="bi bi-pencil-square fs-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        {/* Fő infó*/}

        <div className="route-summary d-flex flex-column gap-2 mb-2">
          <RoutePoint
            name={transport.departureAddress.name}
            city={transport.departureAddress.city}
            variant="start"
          />

          {visibleStops.map((stop) => (
            <RoutePoint
              key={stop.id}
              name={stop.address.name}
              city={stop.address.city}
              variant="middle"
            />
          ))}

          {remainingStopCount > 0 && (
            <button
              type="button"
              className="btn btn-link text-primary text-decoration-none text-start p-0 ms-4"
              onClick={() => setEveryStopVisible((current) => !current)}
              aria-expanded={everyStopVisible}
              aria-controls={`transport-stops-${transport.id}`}
            >
              <i
                className={`bi ${everyStopVisible ? "bi-chevron-up" : "bi-three-dots"} me-2`}
                aria-hidden="true"
              ></i>
              {everyStopVisible
                ? "Megállók elrejtése"
                : `+${remainingStopCount} további megálló`}
            </button>
          )}

          <RoutePoint
            name={transport.arrivalAddress.name}
            city={transport.arrivalAddress.city}
            variant="end"
          />
        </div>

        <div className="border-top pt-2">
          <div className="d-flex flex-column">
            {/* Útvonal: kiemelt adatok  */}
            <div className="d-flex flex-wrap gap-1 mb-2">
              <span className="badge bg-body-secondary text-body-emphasis">
                <i
                  className="bi bi-credit-card-2-front me-1"
                  aria-hidden="true"
                ></i>
                {transport.vehicle.licensePlate}
              </span>

              <span className="badge bg-body-secondary text-body-emphasis">
                <i className={`bi ${vehicleIcon} me-1`} aria-hidden="true"></i>
                {vehicleTypeLabels[transport.vehicle.vehicleType]}
              </span>

              <span className="badge bg-body-secondary text-body-emphasis fw-normal">
                <i className="bi bi-people me-1" aria-hidden="true"></i>
                <span className="fw-bold">{transport.passengerCount}</span>
                {" / "}
                {transport.vehicle.capacity}
              </span>
            </div>

            <div className="row g-3">
              {/* Megerendelő  */}
              <div className="col-6">
                <div className="small text-body-secondary">Megrendelő</div>

                <div className="fw-semibold text-break">
                  {transport.customer.name}
                </div>
              </div>

              {/*  Kapcsolattartó */}
              <div className="col-6">
                <div className="small text-body-secondary">Kapcsolattartó</div>

                <div className="fw-semibold text-break">
                  {transport.contact.name}
                </div>
              </div>
            </div>

            {variant === "MANAGER" && (
              <div className="mt-3">
                <div className="small text-body-secondary">Sofőr</div>

                {transport.driver ? (
                  <div className="fw-semibold text-break">
                    <i
                      className="bi bi-person-check me-1 text-success"
                      aria-hidden="true"
                    />
                    {transport.driver.lastName} {transport.driver.firstName}
                  </div>
                ) : (
                  <div className="fw-semibold text-warning-emphasis">
                    <i
                      className="bi bi-person-exclamation me-1"
                      aria-hidden="true"
                    />
                    Nincs kijelölve
                  </div>
                )}
              </div>
            )}

            {transport.description && (
              <div className="d-flex align-items-start p-1 mb-2 gap-2">
                <i
                  className="bi bi-info-circle-fill text-primary flex-shrink-0 mt-1"
                  aria-hidden="true"
                ></i>
                <div className="min-w-0">
                  <div className="small fw-bold text-body-secondary">
                    Megjegyzés
                  </div>
                  <div className="small text-break">
                    {transport.description}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {variant === "DRIVER" && canModify && (
          <div className="mt-auto pt-3">
            <button
              type="button"
              className="btn btn-primary w-100"
              disabled={!onComplete}
              onClick={() => onComplete?.(transport.id)}
            >
              <i className="bi bi-check-circle me-2" aria-hidden="true" />
              Teljesítés
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
