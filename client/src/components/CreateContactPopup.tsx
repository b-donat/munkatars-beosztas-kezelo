import { useState } from "react";

import { createTransportContact } from "../api/transportSupportApi";

import type { TransportContact } from "../types/transport";

import Modal from "./common/Modal";

interface CreateContactPopupProps {
  onClose: () => void;

  onCreated: (contact: TransportContact) => void | Promise<void>;
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
}

export default function CreateContactPopup({
  onClose,
  onCreated,
}: CreateContactPopupProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [errorMsg, setErrorMsg] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearError(field: keyof FormErrors) {
    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setErrorMsg("");
  }

  async function handleCreate() {
    const normalizedName = name.trim();
    const normalizedPhone = phone.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const nextErrors: FormErrors = {};

    if (!normalizedName) {
      nextErrors.name = "A kapcsolattartó neve kötelező.";
    } else if (normalizedName.length > 255) {
      nextErrors.name = "A név legfeljebb 255 karakter lehet.";
    }

    if (normalizedPhone.length > 25) {
      nextErrors.phone = "A telefonszám legfeljebb 25 karakter lehet.";
    } else if (normalizedPhone && !/^[0-9+() /-]+$/.test(normalizedPhone)) {
      nextErrors.phone = "A telefonszám formátuma érvénytelen.";
    }

    if (normalizedEmail.length > 255) {
      nextErrors.email = "Az e-mail-cím legfeljebb 255 karakter lehet.";
    } else if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      nextErrors.email = "Érvénytelen e-mail-cím.";
    }

    const missingContactMethod = !normalizedPhone && !normalizedEmail;

    if (missingContactMethod) {
      setErrorMsg("Legalább telefonszám vagy e-mail-cím megadása kötelező.");
    } else {
      setErrorMsg("");
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || missingContactMethod) {
      return;
    }

    setIsSubmitting(true);

    try {
      const createdContact = await createTransportContact({
        name: normalizedName,
        phone: normalizedPhone || null,
        email: normalizedEmail || null,
      });

      await onCreated(createdContact);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A kapcsolattartó létrehozása sikertelen.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      id="create-transport-contact"
      open
      title="Új kapcsolattartó"
      confirmText="Létrehozás"
      loadingText="Létrehozás..."
      cancelText="Mégse"
      isLoading={isSubmitting}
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
            id="create-contact-name"
            type="text"
            className={`form-control ${errors.name ? "is-invalid" : ""}`}
            value={name}
            maxLength={255}
            disabled={isSubmitting}
            placeholder="Név"
            onChange={(event) => {
              setName(event.target.value);
              clearError("name");
            }}
          />

          <label htmlFor="create-contact-name">Név</label>

          {errors.name && <div className="invalid-feedback">{errors.name}</div>}
        </div>

        <div className="form-floating">
          <input
            id="create-contact-phone"
            type="tel"
            className={`form-control ${errors.phone ? "is-invalid" : ""}`}
            value={phone}
            maxLength={25}
            disabled={isSubmitting}
            placeholder="Telefonszám"
            onChange={(event) => {
              setPhone(event.target.value);
              clearError("phone");
            }}
          />

          <label htmlFor="create-contact-phone">Telefonszám</label>

          {errors.phone && (
            <div className="invalid-feedback">{errors.phone}</div>
          )}
        </div>

        <div className="form-floating">
          <input
            id="create-contact-email"
            type="email"
            className={`form-control ${errors.email ? "is-invalid" : ""}`}
            value={email}
            maxLength={255}
            disabled={isSubmitting}
            placeholder="E-mail-cím"
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
          />

          <label htmlFor="create-contact-email">E-mail-cím</label>

          {errors.email && (
            <div className="invalid-feedback">{errors.email}</div>
          )}
        </div>

        <div className="form-text">
          Legalább telefonszám vagy e-mail-cím megadása kötelező.
        </div>
      </div>
    </Modal>
  );
}
