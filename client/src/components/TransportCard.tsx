import StatusBadge from "./StatusBadge";

import {
  formatTransportAddress,
  vehicleTypeLabels,
  type Transport,
} from "../types/transport";

interface TransportCardProps {
  transport: Transport;
  selected: boolean;
  onSelect: (id: number) => void;
  onOpenDetails: (id: number) => void;
}

export default function TransportCard({
  transport,
  selected,
  onSelect,
  onOpenDetails,
}: TransportCardProps) {
  const departureDate = new Date(transport.departureTime);

  const formattedTime = departureDate.toLocaleTimeString("hu-HU", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedDate = departureDate.toLocaleDateString("hu-HU", {
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  const selectable = transport.status === "PLANNED";

  return (
    <article
      className={`card transport-card shadow-sm overflow-hidden ${
        selected ? "border-primary bg-primary-subtle" : "border"
      }`}
    >
      <div className="card-body p-3">
        {/* Státusz, idő */}
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div>
            <div className="fs-3 fw-bold text-primary">{formattedTime}</div>
            <div className="small text-body-secondary text-capitalize">
              {formattedDate}
            </div>
          </div>
          <StatusBadge status={transport.status} />
        </div>
        {/* Útvonal */}
        <div className="d-flex flex-column gap-3 mb-3">
          <div className="d-flex align-items-start gap-3">
            <i
              className="bi bi-geo-alt-fill text-primary fs-5 flex-shrink-0"
              aria-hidden="true"
            ></i>

            <div className="min-w-0">
              <div className="fw-bold text-break">
                {transport.departureAddress.name}
              </div>

              <div className="small text-body-secondary text-break">
                {formatTransportAddress(transport.departureAddress)}
              </div>
            </div>
          </div>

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
                    {formatTransportAddress(stop.address)}
                  </div>
                </div>
              </div>
            ))}
            
          {/* Érkezési cím */}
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
                {formatTransportAddress(transport.arrivalAddress)}
              </div>
            </div>
          </div>
        </div>

        <div className="border-top pt-3">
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

          <div className="mb-3">
            <div className="fw-semibold">{transport.customer.name}</div>

            {transport.description && (
              <p className="small text-body-secondary mb-0 mt-1">
                {transport.description}
              </p>
            )}
          </div>

          <div className="row g-2">
            <div className={selectable ? "col-6" : "col-12"}>
              <button
                type="button"
                className="btn btn-outline-primary w-100"
                onClick={() => onOpenDetails(transport.id)}
              >
                Részletek
              </button>
            </div>
            {selectable && (
              <div className="col-6">
                <button
                  type="button"
                  className={
                    selected
                      ? "btn btn-primary w-100"
                      : "btn btn-outline-secondary w-100"
                  }
                  onClick={() => onSelect(transport.id)}
                  aria-pressed={selected}
                >
                  {selected ? "Kijelölve" : "Kijelölés"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
