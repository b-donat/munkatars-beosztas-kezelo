import { useState } from "react";

import {
  formatTransportAddress,
  type TransportAddress,
} from "../types/transport";

import CreateTransportAddressPopup from "./CreateTransportAddressPopup";
import Modal from "./common/Modal";

interface AddressManagerPopupProps {
  addresses: TransportAddress[];
  onClose: () => void;
  onAddressCreated: (address: TransportAddress) => void | Promise<void>;
  onAddressDelete: (addressId: number) => Promise<void>;
}

export default function AddressManagerPopup({
  addresses,
  onClose,
  onAddressCreated,
  onAddressDelete,
}: AddressManagerPopupProps) {
  const [createOpen, setCreateOpen] = useState(false);

  const [addressToDelete, setAddressToDelete] =
    useState<TransportAddress | null>(null);

  const [isDeleting, setIsDeleting] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");

  async function handleDelete() {
    if (!addressToDelete) {
      return;
    }

    setIsDeleting(true);
    setErrorMsg("");

    try {
      await onAddressDelete(addressToDelete.id);
      setAddressToDelete(null);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "A cím törlése sikertelen.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  if (createOpen) {
    return (
      <CreateTransportAddressPopup
        onClose={() => setCreateOpen(false)}
        onCreated={async (createdAddress) => {
          await onAddressCreated(createdAddress);
          setCreateOpen(false);
        }}
      />
    );
  }

  if (addressToDelete) {
    return (
      <Modal
        id={`delete-address-${addressToDelete.id}`}
        open
        title="Cím törlése"
        confirmText="Törlés"
        confirmVariant="danger"
        cancelText="Mégse"
        loadingText="Törlés..."
        isLoading={isDeleting}
        onConfirm={() => {
          void handleDelete();
        }}
        onClose={() => {
          if (!isDeleting) {
            setAddressToDelete(null);
          }
        }}
      >
        <p className="mb-2">Biztosan törlöd ezt a címet?</p>

        <div className="fw-semibold">{addressToDelete.name}</div>

        <div className="small text-body-secondary">
          {formatTransportAddress(addressToDelete)}
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      id="address-manager"
      open
      title="Címek"
      confirmText="Új cím"
      cancelText="Bezárás"
      onConfirm={() => {
        setErrorMsg("");
        setCreateOpen(true);
      }}
      onClose={onClose}
    >
      {errorMsg && (
        <div className="alert alert-danger mb-3" role="alert">
          {errorMsg}
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="text-center text-body-secondary py-4">
          <i className="bi bi-geo-alt fs-2 d-block mb-2" aria-hidden="true" />

          <p className="mb-0">Még nincs aktív cím.</p>
        </div>
      ) : (
        <div className="list-group list-group-flush">
          {addresses.map((address) => (
            <div key={address.id} className="list-group-item px-0">
              <div className="d-flex align-items-start justify-content-between gap-3">
                <div className="min-w-0">
                  <div className="fw-semibold">{address.name}</div>

                  <div className="small text-body-secondary text-break">
                    {formatTransportAddress(address)}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger flex-shrink-0"
                  title="Törlés"
                  aria-label={`${address.name} törlése`}
                  onClick={() => {
                    setErrorMsg("");
                    setAddressToDelete(address);
                  }}
                >
                  <i className="bi bi-trash" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
