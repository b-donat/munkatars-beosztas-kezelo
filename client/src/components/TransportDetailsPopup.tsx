import { formatTransportAddress, type Transport } from "../types/transport";
import { formatDateTime } from "../utils/dateFormat";
import useModalBehavior from "../hooks/useModalBehavior";

interface TransportDetailsPopupProps {
  transport: Transport | null;
  onClose: () => void;
}

interface DetailItemProps {
  label: string;
  value: string;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div className="border-bottom pb-2">
      <div className="small text-body-secondary">{label}</div>
      <div className="fw-semibold text-break">{value}</div>
    </div>
  );
}

export default function TransportDetailsPopup({
  transport,
  onClose,
}: TransportDetailsPopupProps) {
  useModalBehavior(transport !== null, onClose);

  if (!transport) {
    return null;
  }

  const sortedStops = transport.stops
    .slice()
    .sort((first, second) => first.stopNumber - second.stopNumber);

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`transport-details-title-${transport.id}`}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable transport-details-dialog">
          <div className="modal-content border-0 shadow">
            <div className="modal-header">
              <div className="min-w-0">
                <h2
                  id={`transport-details-title-${transport.id}`}
                  className="modal-title fs-5"
                >
                  #{transport.id} - Fuvar részletei
                </h2>
              </div>
              <button
                type="button"
                className="btn-close p-3"
                onClick={onClose}
                aria-label="Bezárás"
              />
            </div>

            <div className="modal-body pb-3">
              <section className="mb-4">
                <div className="d-flex flex-column gap-2">
                  <DetailItem
                    label="Indulási hely"
                    value={`${transport.departureAddress.name}, ${formatTransportAddress(
                      transport.departureAddress,
                    )}`}
                  />

                  {sortedStops.map((stop) => (
                    <DetailItem
                      key={stop.id}
                      label={`${stop.stopNumber}. köztes megálló`}
                      value={`${stop.address.name}, ${formatTransportAddress(stop.address)}`}
                    />
                  ))}
                  <DetailItem
                    label="Érkezési hely"
                    value={`${transport.arrivalAddress.name}, ${formatTransportAddress(
                      transport.arrivalAddress,
                    )}`}
                  />
                </div>
              </section>
              <div className="row g-3">
                <div className="col-12 col-md-5">
                  {transport.expectedArrivalTime && (
                    <section className="mb-2">
                      <h3 className="h6 fw-bold mb-2">Várható érkezés</h3>

                      <div className="fw-semibold">
                        {formatDateTime(transport.expectedArrivalTime)}
                      </div>
                    </section>
                  )}
                </div>

                <div className="col-12 col-md-7">
                  <h3 className="h6 fw-bold mb-2">Kapcsolattartó</h3>
                  <div className="fw-semibold">{transport.contact.name}</div>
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
                        />
                        {transport.contact.phone}
                      </a>
                    )}

                    {transport.contact.email && (
                      <a
                        href={`mailto:${transport.contact.email}`}
                        className="btn btn-outline-primary btn-sm"
                        aria-label={`${transport.contact.name} e-mail írása: ${transport.contact.email}`}
                      >
                        <i
                          className="bi bi-envelope me-2"
                          aria-hidden="true"
                        ></i>
                        Email
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" aria-hidden="true"></div>
    </>
  );
}
