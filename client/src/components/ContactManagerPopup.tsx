import { useState } from "react";

import type { TransportContact } from "../types/transport";

import { eraseTransportContact } from "../api/transportSupportApi";

import Modal from "./common/Modal";
import CreateContactPopup from "./CreateContactPopup";

interface ContactManagerPopupProps {
  contacts: TransportContact[];

  onClose: () => void;

  onContactCreated: (contact: TransportContact) => void | Promise<void>;

  onContactErased: (contactId: number) => void | Promise<void>;
}

export default function ContactManagerPopup({
  contacts,
  onClose,
  onContactCreated,
  onContactErased,
}: ContactManagerPopupProps) {
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const [contactToErase, setContactToErase] = useState<TransportContact | null>(
    null,
  );

  const [isErasing, setIsErasing] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const filteredContacts = contacts.filter((contact) => {
    if (!normalizedSearch) {
      return true;
    }

    return [contact.name, contact.phone ?? "", contact.email ?? ""].some(
      (value) => value.toLocaleLowerCase("hu-HU").includes(normalizedSearch),
    );
  });

  async function handleErase() {
    if (!contactToErase) {
      return;
    }

    setIsErasing(true);
    setErrorMsg("");

    try {
      await eraseTransportContact(contactToErase.id);

      await onContactErased(contactToErase.id);

      setContactToErase(null);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A személyes adatok törlése sikertelen.",
      );
    } finally {
      setIsErasing(false);
    }
  }

  if (createOpen) {
    return (
      <CreateContactPopup
        onClose={() => {
          setCreateOpen(false);
        }}
        onCreated={async (createdContact) => {
          await onContactCreated(createdContact);

          setCreateOpen(false);
        }}
      />
    );
  }

  if (contactToErase) {
    return (
      <Modal
        id={`erase-contact-${contactToErase.id}`}
        open
        title="Személyes adatok törlése"
        confirmText="Törlés"
        loadingText="Törlés..."
        cancelText="Mégse"
        confirmVariant="danger"
        isLoading={isErasing}
        onConfirm={() => {
          void handleErase();
        }}
        onClose={() => {
          if (!isErasing) {
            setContactToErase(null);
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

          <div className="alert alert-warning mb-0" role="alert">
            A kapcsolattartó neve, telefonszáma és e-mail-címe véglegesen
            törlődik.
          </div>

          <div>
            <div className="fw-semibold">{contactToErase.name}</div>

            {contactToErase.phone && (
              <div className="text-body-secondary">{contactToErase.phone}</div>
            )}

            {contactToErase.email && (
              <div className="text-body-secondary">{contactToErase.email}</div>
            )}
          </div>

          <p className="mb-0 text-body-secondary">
            A korábbi fuvarokban „Törölt kapcsolattartó” fog megjelenni. Ez a
            művelet nem vonható vissza.
          </p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      id="contact-manager"
      open
      scrollable
      title="Kapcsolattartók"
      confirmText="Új kapcsolattartó"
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
            placeholder="Keresés név, telefon vagy e-mail alapján..."
            aria-label="Kapcsolattartók keresése"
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
              onClick={() => setSearch("")}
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

      {filteredContacts.length === 0 ? (
        <div className="text-center text-body-secondary py-4">
          <i
            className={`bi ${
              normalizedSearch ? "bi-search" : "bi-person-lines-fill"
            } fs-2 d-block mb-2`}
            aria-hidden="true"
          />

          <p className="mb-0">
            {normalizedSearch
              ? "Nincs a keresésnek megfelelő kapcsolattartó."
              : "Még nincs aktív kapcsolattartó."}
          </p>
        </div>
      ) : (
        <div className="list-group list-group-flush">
          {filteredContacts.map((contact) => (
            <div key={contact.id} className="list-group-item px-0">
              <div className="d-flex align-items-center justify-content-between gap-3">
                <div className="min-w-0">
                  <div className="fw-semibold">{contact.name}</div>

                  {contact.phone && (
                    <div className="small text-body-secondary">
                      <i className="bi bi-telephone me-2" aria-hidden="true" />
                      {contact.phone}
                    </div>
                  )}

                  {contact.email && (
                    <div className="small text-body-secondary text-break">
                      <i className="bi bi-envelope me-2" aria-hidden="true" />
                      {contact.email}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger flex-shrink-0"
                  title="Személyes adatok törlése"
                  aria-label={`${contact.name} személyes adatainak törlése`}
                  onClick={() => {
                    setErrorMsg("");
                    setContactToErase(contact);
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
