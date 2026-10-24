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
  const departureDate = new Date(transport.departureTime);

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

  const primaryTimeLabel = garageDepartureDate ? "Kiállási idő" : "Indulás";

  const cComplete = transport.status === "PLANNED";

  const [detailOpen, setDetailOpen] = useState(false);

  return (
    <article className="card transport-card shadow-sm overflow-hidden">
      <div className="card-body p-3">
        {/* Státusz, időpontok */}
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div className="min-w-0">
            <div className="small text-body-secondary text-capitalize mb-1">
              {formattedDate}
            </div>
            <div className="d-flex align-itmes-baseline flex-wrap gap-2">
              <span className="fs-3 fw-bold text-primary lh-1">
                {formattedPrimaryTime}
              </span>
            </div>

            <span className="small fw-semibold text-body-secondary">
              {primaryTimeLabel}
            </span>
          </div>

          {garageDepartureDate && (
            <div className="small text-body-secondary mt-2">
              Indulás:{" "}
              <span className="fw-bold text-body">
                {formattedDepartureTime}
              </span>
            </div>
          )}
          <div className="flex-shrink-0">
            <StatusBadge status={transport.status} />
          </div>
        </div>
        {/* Útvonal */}
        <div className="d-flex flex-column gap-3 mb-3">
          <div className="d-flex align-items-start gap-3">
            <i
              className="bi bi-geo-alt-fill text-primary fs-5 flex-shrink-0"
              aria-hidden="true"
            ></i>
            {/* Indulás */}
            <div className="min-w-0">
              <div className="fw-bold text-break">
                {transport.departureAddress.name}
              </div>

              <div className="small text-body-secondary text-break">
                {transport.departureAddress.city}
              </div>
            </div>
          </div>
          {/* Köztes */}
          {transport.stops
            .slice()
            .sort((a, b) => a.stopNumber - b.stopNumber)
            .map((stop) => (
              <div key={stop.id} className="d-flex align-items-start gap-3">
                <i
                  className="bi bi-signpost-split text-secondary fs-5 flex-shrink-0"
                  aria-hidden="true"
                ></i>

                <div className="min-w-0">
                  <div className="small text-body-secondary">
                    {stop.stopNumber}. megálló
                  </div>

                  <div className="fw-bold text-break">{stop.address.name}</div>

                  <div className="small text-body-secondary text-break">
                    {stop.address.city}
                  </div>
                </div>
              </div>
            ))}

          {/* Érkezés*/}
          <div className="d-flex align-items-start gap-3">
            <i
              className="bi bi-geo-alt text-secondary fs-5 flex-shrink-0"
              aria-hidden="true"
            ></i>

            <div className="min-w-0">
              <div className="fw-bold text-break">
                {transport.arrivalAddress.name}
              </div>

              <div className="small text-body-secondary text-break">
                {transport.arrivalAddress.city}
              </div>
            </div>
          </div>
        </div>
        <div className="border-top pt-3">
          {/* Kiemelt adatok  */}
          <div className="d-flex flex-wrap gap-2 mb-3">
            <span className="badge bg-body-secondary text-body-emphasis">
              <i className="bi bi-people me-1" aria-hidden="true"></i>
              {transport.passengerCount} utas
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

            <span className="badge bg-body-secondary text-body-emphasis">
              #{transport.id}
            </span>
          </div>

          {/* Megerendelő  */}
          <div className="mb-3">
            <div className="small text-body-secondary">Megrendelő</div>

            <div className="fw-semibold text-break">
              {transport.customer.name}
            </div>
          </div>

          {/*  Kapcsolattartó */}
          <div className="mb-3">
            <div className="small text-body-secondary">Kapcsolattartó</div>

            <div className="fw-semibold text-break">
              {transport.contact.name}
            </div>

            {transport.contact.phone && (
              <a
                href={`tel:${transport.contact.phone.replace(/\s/g, "")}`}
                className="btn btn-outline-primary btn-sm mt-2"
                aria-label={`${transport.contact.name} hívása: ${transport.contact.phone}`}
              >
                <i className="bi bi-telephone me-2" aria-hidden="true"></i>
                {transport.contact.phone}
              </a>
            )}
          </div>

          {/*Leírás*/}
          {transport.description && (
            <p className="small text-body-secondary mb-3">
              {transport.description}
            </p>
          )}
        </div>
        <div className="row g-2">
          <div className={cComplete ? "col-12 col-sm-6" : "col-12"}>
            <button
              type="button"
              className="btn btn-outline-primary w-100"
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
                className="btn btn-primary w-100"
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
            <h3 className="h6 fw-bold mb-3">Részletes fuvaradatok</h3>

            <div className="d-flex flex-column gap-3">
              <DetailItem
                label="Teljes indulási cím"
                value={formatTransportAddress(transport.departureAddress)}
              />

              {transport.stops
                .slice()
                .sort((a, b) => a.stopNumber - b.stopNumber)
                .map((stop) => (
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
            </div>
          </div>
        )}
      </div>
    </article>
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
