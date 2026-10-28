import type { TransportAddress } from "../types/transport";

interface AddressItemProps {
  label: string;
  address: TransportAddress;
  variant: "start" | "middle" | "end";
}

export function AddressItem({ label, address, variant }: AddressItemProps) {
  const dotClass =
    variant === "start"
      ? "bg-primary border-primary"
      : variant === "middle"
        ? "bg-white border-secondary"
        : "bg-secondary border-secondary";

  const streetAdress =
    `${address.postalCode} ${address.city}, ` +
    `${address.street} ${address.houseNumber}`;

  return (
    <div
      className={`address-route-item d-flex align-items-start gap-3 position-relative ${
        variant !== "end" ? "pb-3" : ""
      }`}
    >
      <span
        className={`address-route-dot border border-2 rounded-circle flex-shrink-0 position-relative ${dotClass} z-1 `}
        aria-hidden="true"
      />

      <div className="min-w-0 flex-grow-1">
        <div className="text-body-secondary small mb-1">{label}</div>

        <div className="text-break fw-bold">{address.name}</div>

        <div className="text-break">{streetAdress}</div>

        {address.country !== "Magyarország" && (
          <div className="text-body-secondary">{address.country}</div>
        )}

        {address.locationDetail && (
          <div className="text-body-secondary small text-break mt-1">
            <i className="bi bi-geo-alt me-1" aria-hidden="true"></i>
            {address.locationDetail}
          </div>
        )}
      </div>
    </div>
  );
}
