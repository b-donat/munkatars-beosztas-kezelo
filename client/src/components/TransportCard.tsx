import StatusBadge from "./StatusBadge";

import { useState } from "react";

import {
  formatTransportAddress,
  vehicleTypeLabels,
  type Transport,
} from "../types/transport";

interface TransportCardProps {
  transport: Transport;
  onComplete: (id: number) => void;
}

export default function TransportCard({
  transport,
  onComplete,
}: TransportCardProps) {
  const [detailOpen, setDetailOpen] = useState(false);

  const departureDate = new Date(transport.departureTime);

  const sortedStops = transport.stops
    .slice()
    .sort((first, second) => first.stopNumber - second.stopNumber);

  const visibleStops = sortedStops.slice(0, 2);
  const remainingStopCount = sortedStops.length - visibleStops.length;

  const garageDepartureDate = transport.garageDepartureTime
    ? new Date(transport.garageDepartureTime)
    : null;

  /* A kiállási idő jelenjen meg először, ha van */
  const primaryDate = garageDepartureDate ?? departureDate;

  const formattedDate = primaryDate.toLocaleDateString("hu-HU", {
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  const formattedPrimaryTime = primaryDate.toLocaleTimeString("hu-HU", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedDepartureTime = departureDate.toLocaleTimeString("hu-HU", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedExpectedArrival = transport.expectedArrivalTime
    ? new Date(transport.expectedArrivalTime).toLocaleString("hu-HU", {
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const primaryTimeLabel = garageDepartureDate ? "Kiállási idő" : "Indulás";

  const cComplete = transport.status === "PLANNED";

  return (
    <article className="card transport-card shadow-sm overflow-hidden">
      <div className="card-body p-2 p-sm-3">
        {/* Státusz, időpontok */}
        <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
          <div className="min-w-0">
            <div className="small text-body-secondary text-capitalize mb-1">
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

          <div className="flex-shrink-0">
            <StatusBadge status={transport.status} />
          </div>
        </div>
        {/* Fő infó*/}
        <div className="row g-2 align-items-start">
          {/* Útvonal: Bal oldal*/}
          <div className="col-12 col-lg-6">
            <div className="route-summary d-flex flex-column gap-2">
              <RoutePoint
                name={transport.departureAddress.name}
                city={transport.departureAddress.city}
                label="Indulási hely"
                variant="start"
              />

              {visibleStops.map((stop) => (
                <RoutePoint
                  key={stop.id}
                  name={stop.address.name}
                  city={stop.address.city}
                  label={`${stop.stopNumber}. megálló`}
                  variant="middle"
                />
              ))}

              {remainingStopCount > 0 && (
                <button
                  type="button"
                  className="btn btn-link text-primary text-decoration-none text-start p-0 ms-4"
                  onClick={() => setDetailOpen(true)}
                  aria-controls={`transport-details-${transport.id}`}
                >
                  <i className="bi bi-three-dots me-2" aria-hidden="true"></i>+
                  {remainingStopCount} további megállók
                </button>
              )}

              <RoutePoint
                name={transport.arrivalAddress.name}
                city={transport.arrivalAddress.city}
                label="Érkezési hely"
                variant="end"
              />
            </div>
          </div>

          {/* Útvonal: Jobb oldal  */}
          <div className="transport-info-column col-12 col-lg-6">
            <div className="d-flex flex-column">
              {/* Útvonal: kiemelt adatok  */}
              <div className="d-flex flex-wrap gap-2 mb-2">
                <span className="badge bg-body-secondary text-body-emphasis">
                  <i className="bi bi-people me-1" aria-hidden="true"></i>
                  <span className="fw-bold">{transport.passengerCount}</span>
                  {" / "}
                  {transport.vehicle.capacity}
                </span>

                <span className="badge bg-body-secondary text-body-emphasis">
                  <i className="bi bi-bus-front me-1" aria-hidden="true"></i>
                  {vehicleTypeLabels[transport.vehicle.vehicleType]}
                </span>

                <span className="badge bg-body-secondary text-body-emphasis">
                  <i
                    className="bi bi-credit-card-2-front me-1"
                    aria-hidden="true"
                  ></i>
                  {transport.vehicle.licensePlate}
                </span>
              </div>

              {/* Megerendelő  */}
              <div className="mb-2">
                <div className="small text-body-secondary">Megrendelő</div>

                <div className="fw-semibold text-break">
                  {transport.customer.name}
                </div>
              </div>

              {/*  Kapcsolattartó */}
              <div className="mb-2">
                <div className="small text-body-secondary">Kapcsolattartó</div>

                <div className="fw-semibold text-break">
                  {transport.contact.name}
                </div>
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {transport.contact.phone && (
                    <a
                      href={`tel:${transport.contact.phone.replace(/\s/g, "")}`}
                      className="btn btn-outline-primary btn-sm"
                      aria-label={`${transport.contact.name} hívása: ${transport.contact.phone}`}
                    >
                      <i
                        className="bi bi-telephone me-2"
                        aria-hidden="true"
                      ></i>
                      Hívás
                    </a>
                  )}
                  {transport.contact.email && (
                    <a
                      href={`mailto:${transport.contact.email}`}
                      className="btn btn-outline-primary btn-sm"
                      aria-label={`${transport.contact.name} email írása: ${transport.contact.email}`}
                    >
                      <i className="bi bi-envelope me-2" aria-hidden="true"></i>
                      Email
                    </a>
                  )}
                </div>
              </div>
              {/*Leírás*/}
              {transport.description && (
                <div className="small text-body-secondary mt-1">
                  <i className="bi bi-info-circle me-2" aria-hidden="true" />
                  {transport.description}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="row g-2 mt-2">
          <div className={cComplete ? "col-12 col-sm-6" : "col-12"}>
            <button
              type="button"
              className="btn btn-outline-primary btn w-100"
              onClick={() => setDetailOpen((c) => !c)}
              aria-expanded={detailOpen}
              aria-controls={`transport-details-${transport.id}`}
            >
              <i
                className={`bi ${detailOpen ? "bi-chevron-up" : "bi-chevron-down"} me-2`}
                aria-hidden="true"
              ></i>
              {detailOpen ? "Részletek bezárása" : "Részletek"}
            </button>
          </div>

          {cComplete && (
            <div className="col-12 col-sm-6">
              <button
                type="button"
                className="btn btn-primary btn w-100"
                onClick={() => onComplete(transport.id)}
              >
                <i className="bi bi-check-circle me-2" aria-hidden="true"></i>
                Teljesítettnek jelölés
              </button>
            </div>
          )}
        </div>

        {detailOpen && (
          <div
            id={`transport-details-${transport.id}`}
            className="border-top mt-3 pt-3"
          >
            <h3 className="h6 fw-bold mb-3">További adatok</h3>

            <div className="d-flex flex-column gap-3">
              <DetailItem
                label="Teljes indulási cím"
                value={formatTransportAddress(transport.departureAddress)}
              />

              {sortedStops.map((stop) => (
                <DetailItem
                  key={stop.id}
                  label={`${stop.stopNumber}. köztes megálló`}
                  value={`${stop.address.name}, ${formatTransportAddress(stop.address)}`}
                />
              ))}

              <DetailItem
                label="Teljes érkezési cím"
                value={formatTransportAddress(transport.arrivalAddress)}
              />

              {formattedExpectedArrival && (
                <DetailItem
                  label="Várható érkezés"
                  value={formattedExpectedArrival}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

interface RoutePointProps {
  name: string;
  city: string;
  label?: string;
  variant: "start" | "middle" | "end";
}

function RoutePoint({ name, city, label, variant }: RoutePointProps) {
  const dotClass =
    variant === "start"
      ? "bg-primary border-primary"
      : variant === "middle"
        ? "bg-white border-secondary"
        : "bg-secondary border-secondary";

  return (
    <div className="route-point d-flex align-items-start gap-3 position-relative">
      <span
        className={`route-point-dot border border-2 rounded-circle flex-shrink-0 mt-1 position-relative z-1 ${dotClass}`}
        aria-hidden="true"
      ></span>
      <div className="min-w-0">
        {label && <div className="small text-body-secondary">{label}</div>}

        <div className="fw-bold text-break">{name}</div>

        <div className="small text-body-secondary text-break">{city}</div>
      </div>
    </div>
  );
}

interface DetailItemProps {
  label: string;
  value: string;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div>
      <div className="small text-body-secondary">{label}</div>
      <div className="fw-semibold text-break">{value}</div>
    </div>
  );
}
