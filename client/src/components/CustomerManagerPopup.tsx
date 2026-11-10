import { useState } from "react";

import { deactivateTransportCustomer } from "../api/transportSupportApi";

import type { TransportCustomer } from "../types/transport";

import CreateCustomerPopup from "./CreateCustomerPopup";
import Modal from "./common/Modal";

interface CustomerManagerPopupProps {
  customers: TransportCustomer[];

  onClose: () => void;

  onCustomerCreated: (customer: TransportCustomer) => void | Promise<void>;

  onCustomerDeactivate: (customerId: number) => void | Promise<void>;
}

export default function CustomerManagerPopup({
  customers,
  onClose,
  onCustomerCreated,
  onCustomerDeactivate,
}: CustomerManagerPopupProps) {
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const [customerToDeactivate, setCustomerToDeactivate] =
    useState<TransportCustomer | null>(null);

  const [isDeactivating, setIsDeactivating] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const filteredCustomers = customers.filter((customer) => {
    if (!normalizedSearch) {
      return true;
    }

    return customer.name.toLocaleLowerCase("hu-HU").includes(normalizedSearch);
  });

  async function handleDeactivate() {
    if (!customerToDeactivate) {
      return;
    }

    setIsDeactivating(true);
    setErrorMsg("");

    try {
      await deactivateTransportCustomer(customerToDeactivate.id);

      await onCustomerDeactivate(customerToDeactivate.id);

      setCustomerToDeactivate(null);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A csapat inaktiválása sikertelen.",
      );
    } finally {
      setIsDeactivating(false);
    }
  }

  if (createOpen) {
    return (
      <CreateCustomerPopup
        onClose={() => {
          setCreateOpen(false);
        }}
        onCreated={async (createdCustomer) => {
          await onCustomerCreated(createdCustomer);
          setCreateOpen(false);
        }}
      />
    );
  }

  if (customerToDeactivate) {
    return (
      <Modal
        id={`deactivate-customer-${customerToDeactivate.id}`}
        open
        title="Csapat inaktiválása"
        confirmText="Inaktiválás"
        loadingText="Inaktiválás..."
        cancelText="Mégse"
        confirmVariant="danger"
        isLoading={isDeactivating}
        onConfirm={() => {
          void handleDeactivate();
        }}
        onClose={() => {
          if (!isDeactivating) {
            setCustomerToDeactivate(null);
            setErrorMsg("");
          }
        }}
      >
        <div className="d-flex flex-column gap-3">
          {errorMsg && (
            <div className="alert alert-danger mb-0" role="alert">
              {errorMsg}
            </div>
          )}

          <div>Biztosan inaktiválod ezt a csapatot?</div>

          <div className="fw-semibold">{customerToDeactivate.name}</div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      id="customer-manager"
      open
      scrollable
      title="Csapatok"
      confirmText="Új csapat"
      cancelText="Bezárás"
      bodyHeader={
        <div className="input-group">
          <span className="input-group-text">
            <i className="bi bi-search" aria-hidden="true" />
          </span>

          <input
            type="search"
            className="form-control"
            value={search}
            placeholder="Keresés csapatnév alapján..."
            aria-label="Csapatok keresése"
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />

          {search && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              title="Keresés törlése"
              aria-label="Keresés törlése"
              onClick={() => {
                setSearch("");
              }}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          )}
        </div>
      }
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

      {filteredCustomers.length === 0 ? (
        <div className="text-center text-body-secondary py-4">
          <i
            className={`bi ${
              normalizedSearch ? "bi-search" : "bi-people"
            } fs-2 d-block mb-2`}
            aria-hidden="true"
          />

          <p className="mb-0">
            {normalizedSearch
              ? "Nincs a keresésnek megfelelő csapat."
              : "Még nincs aktív csapat."}
          </p>
        </div>
      ) : (
        <div className="list-group list-group-flush">
          {filteredCustomers.map((customer) => (
            <div key={customer.id} className="list-group-item px-0">
              <div className="d-flex align-items-center justify-content-between gap-3">
                <div className="min-w-0">
                  <div className="fw-semibold text-break">{customer.name}</div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger flex-shrink-0"
                  title="Csapat inaktiválása"
                  aria-label={`${customer.name} inaktiválása`}
                  onClick={() => {
                    setErrorMsg("");
                    setCustomerToDeactivate(customer);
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
