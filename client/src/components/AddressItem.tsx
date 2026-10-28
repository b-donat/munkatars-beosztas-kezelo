import type { TransportAddress } from "../types/transport";

interface AddressItemProps {
  label: string;
  address: TransportAddress;
}

export function AddressItem({ label, address }: AddressItemProps) {
  const streetAdress =
    `${address.postalCode} ${address.city}, ` +
    `${address.street} ${address.houseNumber}`;

  return (
    <div className="border-bottom pb-2 pt-1">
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
  );
}
