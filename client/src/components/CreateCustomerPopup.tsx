import { useState } from "react";

import { createTransportCustomer } from "../api/transportSupportApi";

import type { TransportCustomer } from "../types/transport";

import Modal from "./common/Modal";

interface CreateCustomerPopupProps {
  onClose: () => void;

  onCreated: (customer: TransportCustomer) => void | Promise<void>;
}

export default function CreateCustomerPopup({
  onClose,
  onCreated,
}: CreateCustomerPopupProps) {
  const [name, setName] = useState("");

  const [nameError, setNameError] = useState("");

  const [errorMsg, setErrorMsg] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleCreate() {
    const normalizedName = name.trim();

    if (!normalizedName) {
      setNameError("A csapat nevének megadása kötelező.");
      return;
    }

    if (normalizedName.length > 255) {
      setNameError("A csapat neve legfeljebb 255 karakter lehet.");
      return;
    }

    setNameError("");
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      const createdCustomer = await createTransportCustomer({
        name: normalizedName,
      });

      await onCreated(createdCustomer);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A csapat létrehozása sikertelen.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      id="create-transport-customer"
      open
      title="Új csapat"
      confirmText="Létrehozás"
      loadingText="Létrehozás..."
      cancelText="Mégse"
      isLoading={isSubmitting}
      confirmDisabled={!name.trim()}
      onConfirm={() => {
        void handleCreate();
      }}
      onClose={onClose}
    >
      <div className="d-flex flex-column gap-3">
        {errorMsg && (
          <div className="alert alert-danger mb-0" role="alert">
            {errorMsg}
          </div>
        )}

        <div className="form-floating">
          <input
            id="create-customer-name"
            type="text"
            className={`form-control ${nameError ? "is-invalid" : ""}`}
            value={name}
            maxLength={255}
            disabled={isSubmitting}
            placeholder="Csapat neve"
            autoComplete="organization"
            autoFocus
            onChange={(event) => {
              setName(event.target.value);
              setNameError("");
              setErrorMsg("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && name.trim() && !isSubmitting) {
                event.preventDefault();
                void handleCreate();
              }
            }}
          />

          <label htmlFor="create-customer-name">Csapat neve</label>

          {nameError && <div className="invalid-feedback">{nameError}</div>}
        </div>
      </div>
    </Modal>
  );
}
