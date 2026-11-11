import { useState } from "react";

import { createTransport, updateTransport } from "../api/transportApi";

import type {
  Transport,
  TransportAddress,
  TransportContact,
  TransportCustomer,
  TransportDriver,
  Vehicle,
} from "../types/transport";

import Modal from "./common/Modal";

interface TransportFormPopupProps {
  transport?: Transport;

  customers: TransportCustomer[];
  contacts: TransportContact[];
  drivers: TransportDriver[];
  vehicles: Vehicle[];
  addresses: TransportAddress[];

  onClose: () => void;

  onSaved: (transport: Transport) => void | Promise<void>;
}

interface FormErrors {
  customerId?: string;
  contactId?: string;
  vehicleId?: string;
  departureAddressId?: string;
  arrivalAddressId?: string;
  departureTime?: string;
  garageDepartureTime?: string;
  expectedArrivalTime?: string;
  passengerCount?: string;
  description?: string;
}

function toDateTimeLocal(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

function toIsoOrNull(value: string): string | null {
  if (!value) {
    return null;
  }

  return new Date(value).toISOString();
}

function syncDate(sourceValue: string, targetValue: string): string {
  if (!sourceValue) {
    return targetValue;
  }

  const sourceDate = new Date(sourceValue);

  if (Number.isNaN(sourceDate.getTime())) {
    return targetValue;
  }

  const targetDate = targetValue
    ? new Date(targetValue)
    : new Date(sourceValue);

  if (Number.isNaN(targetDate.getTime())) {
    return sourceValue;
  }

  targetDate.setFullYear(
    sourceDate.getFullYear(),
    sourceDate.getMonth(),
    sourceDate.getDate(),
  );

  return toDateTimeLocal(targetDate.toISOString());
}

export default function TransportFormPopup({
  transport,
  customers,
  contacts,
  drivers,
  vehicles,
  addresses,
  onClose,
  onSaved,
}: TransportFormPopupProps) {
  const [customerId, setCustomerId] = useState(
    transport ? String(transport.customer.id) : "",
  );

  const [contactId, setContactId] = useState(
    transport ? String(transport.contact.id) : "",
  );

  const [vehicleId, setVehicleId] = useState(
    transport ? String(transport.vehicle.id) : "",
  );

  const [driverId, setDriverId] = useState(
    transport?.driver ? String(transport.driver.id) : "",
  );

  const [departureAddressId, setDepartureAddressId] = useState(
    transport ? String(transport.departureAddress.id) : "",
  );

  const [arrivalAddressId, setArrivalAddressId] = useState(
    transport ? String(transport.arrivalAddress.id) : "",
  );

  const [departureTime, setDepartureTime] = useState(
    toDateTimeLocal(transport?.departureTime),
  );

  const [garageDepartureTime, setGarageDepartureTime] = useState(
    toDateTimeLocal(transport?.garageDepartureTime),
  );

  const [expectedArrivalTime, setExpectedArrivalTime] = useState(
    toDateTimeLocal(transport?.expectedArrivalTime),
  );

  const [passengerCount, setPassengerCount] = useState(
    transport ? String(transport.passengerCount) : "",
  );

  const [description, setDescription] = useState(transport?.description ?? "");

  const [status, setStatus] = useState<Transport["status"]>(
    transport?.status ?? "PLANNED",
  );

  const [stopAddressIds, setStopAddressIds] = useState<string[]>(
    transport
      ? transport.stops
          .slice()
          .sort((first, second) => first.stopNumber - second.stopNumber)
          .map((stop) => String(stop.address.id))
      : [],
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = transport !== undefined;

  const fieldIdPrefix = transport
    ? `edit-transport-${transport.id}`
    : "create-transport";

  const selectedVehicle = vehicles.find(
    (vehicle) => vehicle.id === Number(vehicleId),
  );

  const selectableStopAddresses = addresses.filter((address) => {
    const addressId = String(address.id);

    return (
      addressId !== departureAddressId &&
      addressId !== arrivalAddressId &&
      !stopAddressIds.includes(addressId)
    );
  });

  function clearError(field: keyof FormErrors) {
    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setErrorMsg("");
  }

  function addStop(selectedAddressId: string) {
    if (!selectedAddressId) {
      return;
    }

    setStopAddressIds((current) => {
      if (current.includes(selectedAddressId)) {
        return current;
      }

      return [...current, selectedAddressId];
    });

    setErrorMsg("");
  }

  function removeStop(index: number) {
    setStopAddressIds((current) =>
      current.filter((_, currentIndex) => currentIndex !== index),
    );

    setErrorMsg("");
  }

  async function handleSave() {
    const nextErrors: FormErrors = {};

    if (!customerId) {
      nextErrors.customerId = "Válassz megrendelőt.";
    }

    if (!contactId) {
      nextErrors.contactId = "Válassz kapcsolattartót.";
    }

    if (!vehicleId) {
      nextErrors.vehicleId = "Válassz járművet.";
    }

    if (!departureAddressId) {
      nextErrors.departureAddressId = "Válassz indulási címet.";
    }

    if (!arrivalAddressId) {
      nextErrors.arrivalAddressId = "Válassz érkezési címet.";
    }

    if (!departureTime) {
      nextErrors.departureTime = "Az indulási idő kötelező.";
    }

    const parsedPassengerCount = Number(passengerCount);

    if (
      !Number.isSafeInteger(parsedPassengerCount) ||
      parsedPassengerCount < 1
    ) {
      nextErrors.passengerCount = "Az utaslétszám pozitív egész szám legyen.";
    } else if (
      selectedVehicle &&
      parsedPassengerCount > selectedVehicle.capacity
    ) {
      nextErrors.passengerCount =
        `A kiválasztott jármű kapacitása ` + `${selectedVehicle.capacity} fő.`;
    }

    if (description.trim().length > 20) {
      nextErrors.description = "A megjegyzés legfeljebb 20 karakter lehet.";
    }

    if (departureTime) {
      const departureDate = new Date(departureTime);

      if (
        garageDepartureTime &&
        new Date(garageDepartureTime).getTime() > departureDate.getTime()
      ) {
        nextErrors.garageDepartureTime =
          "A kiállási idő nem lehet későbbi az indulásnál.";
      }

      if (
        expectedArrivalTime &&
        new Date(expectedArrivalTime).getTime() < departureDate.getTime()
      ) {
        nextErrors.expectedArrivalTime =
          "Az érkezési idő nem lehet korábbi az indulásnál.";
      }
    }

    const hasDuplicateStops =
      new Set(stopAddressIds).size !== stopAddressIds.length;

    const hasEndpointAsStop =
      stopAddressIds.includes(departureAddressId) ||
      stopAddressIds.includes(arrivalAddressId);

    if (hasDuplicateStops) {
      setErrorMsg("Ugyanaz a köztes megálló csak egyszer szerepelhet.");
    } else if (hasEndpointAsStop) {
      setErrorMsg(
        "A köztes megálló nem lehet azonos az indulási vagy érkezési címmel.",
      );
    } else {
      setErrorMsg("");
    }

    setErrors(nextErrors);

    if (
      Object.keys(nextErrors).length > 0 ||
      hasDuplicateStops ||
      hasEndpointAsStop
    ) {
      return;
    }

    setIsSubmitting(true);

    try {
      const input = {
        customerId: Number(customerId),
        contactId: Number(contactId),
        vehicleId: Number(vehicleId),
        driverId: driverId ? Number(driverId) : null,

        departureAddressId: Number(departureAddressId),
        arrivalAddressId: Number(arrivalAddressId),

        departureTime: new Date(departureTime).toISOString(),
        garageDepartureTime: toIsoOrNull(garageDepartureTime),
        expectedArrivalTime: toIsoOrNull(expectedArrivalTime),

        passengerCount: parsedPassengerCount,
        description: description.trim() || null,
        stopAddressIds: stopAddressIds.map(Number),

        status,
      };

      const savedTransport =
        transport !== undefined
          ? await updateTransport(transport.id, input)
          : await createTransport(input);

      await onSaved(savedTransport);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : transport
            ? "A fuvar módosítása sikertelen."
            : "A fuvar létrehozása sikertelen.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      id={transport ? `edit-transport-${transport.id}` : "create-transport"}
      title={transport ? `Fuvar módosítása · #${transport.id}` : "Új fuvar"}
      open
      scrollable
      confirmText={isEditing ? "Mentés" : "Létrehozás"}
      cancelText="Mégse"
      loadingText={isEditing ? "Mentés..." : "Létrehozás..."}
      isLoading={isSubmitting}
      onConfirm={() => {
        void handleSave();
      }}
      onClose={onClose}
    >
      <div className="d-flex flex-column gap-3">
        {errorMsg && (
          <div className="alert alert-danger mb-0" role="alert">
            {errorMsg}
          </div>
        )}

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <div className="form-floating">
              <select
                id={`${fieldIdPrefix}-customer`}
                className={`form-select ${
                  errors.customerId ? "is-invalid" : ""
                }`}
                value={customerId}
                disabled={isSubmitting}
                onChange={(event) => {
                  setCustomerId(event.target.value);
                  clearError("customerId");
                }}
              >
                <option value="">Válassz megrendelőt</option>

                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>

              <label htmlFor={`${fieldIdPrefix}-customer`}>Megrendelő</label>

              {errors.customerId && (
                <div className="invalid-feedback">{errors.customerId}</div>
              )}
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="form-floating">
              <select
                id={`${fieldIdPrefix}-status`}
                className="form-select"
                value={status}
                disabled={isSubmitting || !isEditing}
                aria-disabled={isSubmitting || !isEditing}
                onChange={(event) => {
                  setStatus(event.target.value as Transport["status"]);
                  setErrorMsg("");
                }}
              >
                <option value="PLANNED">Tervezett</option>

                <option value="COMPLETED">Teljesítve</option>

                <option value="CANCELLED">Törölve</option>
              </select>

              <label htmlFor={`${fieldIdPrefix}-status`}>Státusz</label>
            </div>
          </div>

          <div className="col-12">
            <div className="form-floating">
              <select
                id={`${fieldIdPrefix}-contact`}
                className={`form-select ${
                  errors.contactId ? "is-invalid" : ""
                }`}
                value={contactId}
                disabled={isSubmitting}
                onChange={(event) => {
                  setContactId(event.target.value);
                  clearError("contactId");
                }}
              >
                <option value="">Válassz kapcsolattartót</option>

                {contacts.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.name}
                  </option>
                ))}
              </select>

              <label htmlFor={`${fieldIdPrefix}-contact`}>Kapcsolattartó</label>

              {errors.contactId && (
                <div className="invalid-feedback">{errors.contactId}</div>
              )}
            </div>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <div className="form-floating">
              <select
                id={`${fieldIdPrefix}-vehicle`}
                className={`form-select ${
                  errors.vehicleId ? "is-invalid" : ""
                }`}
                value={vehicleId}
                disabled={isSubmitting}
                onChange={(event) => {
                  setVehicleId(event.target.value);
                  clearError("vehicleId");
                  clearError("passengerCount");
                }}
              >
                <option value="">Válassz járművet</option>

                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.licensePlate}
                    {" - "}
                    {vehicle.capacity} fő
                  </option>
                ))}
              </select>

              <label htmlFor={`${fieldIdPrefix}-vehicle`}>Jármű</label>

              {errors.vehicleId && (
                <div className="invalid-feedback">{errors.vehicleId}</div>
              )}
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="form-floating">
              <select
                id={`${fieldIdPrefix}-driver`}
                className="form-select"
                value={driverId}
                disabled={isSubmitting}
                onChange={(event) => {
                  setDriverId(event.target.value);
                  setErrorMsg("");
                }}
              >
                <option value="">Nincs kijelölve</option>

                {drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.lastName} {driver.firstName}
                  </option>
                ))}
              </select>

              <label htmlFor={`${fieldIdPrefix}-driver`}>Sofőr</label>
            </div>
          </div>
        </div>

        <div className="form-floating">
          <select
            id={`${fieldIdPrefix}-departure-address`}
            className={`form-select ${
              errors.departureAddressId ? "is-invalid" : ""
            }`}
            value={departureAddressId}
            disabled={isSubmitting}
            onChange={(event) => {
              const newAddressId = event.target.value;

              setDepartureAddressId(newAddressId);
              clearError("departureAddressId");

              setStopAddressIds((current) =>
                current.filter((addressId) => addressId !== newAddressId),
              );
            }}
          >
            <option value="">Válassz indulási címet</option>

            {addresses.map((address) => (
              <option key={address.id} value={address.id}>
                {address.name}
                {" - "}
                {address.city}
              </option>
            ))}
          </select>

          <label htmlFor={`${fieldIdPrefix}-departure-address`}>
            Indulási cím
          </label>

          {errors.departureAddressId && (
            <div className="invalid-feedback">{errors.departureAddressId}</div>
          )}
        </div>

        <div className="form-floating">
          <select
            id={`${fieldIdPrefix}-arrival-address`}
            className={`form-select ${
              errors.arrivalAddressId ? "is-invalid" : ""
            }`}
            value={arrivalAddressId}
            disabled={isSubmitting}
            onChange={(event) => {
              const newAddressId = event.target.value;

              setArrivalAddressId(newAddressId);
              clearError("arrivalAddressId");

              setStopAddressIds((current) =>
                current.filter((addressId) => addressId !== newAddressId),
              );
            }}
          >
            <option value="">Válassz érkezési címet</option>

            {addresses.map((address) => (
              <option key={address.id} value={address.id}>
                {address.name}
                {" - "}
                {address.city}
              </option>
            ))}
          </select>

          <label htmlFor={`${fieldIdPrefix}-arrival-address`}>
            Érkezési cím
          </label>

          {errors.arrivalAddressId && (
            <div className="invalid-feedback">{errors.arrivalAddressId}</div>
          )}
        </div>

        <div className="form-floating">
          <select
            id={`${fieldIdPrefix}-pending-stop`}
            className="form-select"
            value=""
            disabled={
              isSubmitting ||
              !departureAddressId ||
              !arrivalAddressId ||
              selectableStopAddresses.length === 0
            }
            onChange={(event) => {
              addStop(event.target.value);
            }}
          >
            <option value="">Válassz köztes címet</option>

            {selectableStopAddresses.map((address) => (
              <option key={address.id} value={address.id}>
                {address.name}
                {" - "}
                {address.postalCode} {address.city}
              </option>
            ))}
          </select>

          <label htmlFor={`${fieldIdPrefix}-pending-stop`}>
            Köztes megálló hozzáadása
          </label>
        </div>

        {stopAddressIds.length > 0 && (
          <div className="d-flex flex-column gap-2">
            {stopAddressIds.map((stopAddressId, index) => {
              const address = addresses.find(
                (item) => item.id === Number(stopAddressId),
              );

              if (!address) {
                return null;
              }

              return (
                <div
                  key={stopAddressId}
                  className="form-floating position-relative"
                >
                  <input
                    id={`${fieldIdPrefix}-stop-${index}`}
                    type="text"
                    className="form-control pe-5"
                    value={`${address.name} · ${address.postalCode} ${address.city}`}
                    placeholder={`${index + 1}. köztes megálló`}
                    readOnly
                  />

                  <label htmlFor={`${fieldIdPrefix}-stop-${index}`}>
                    {index + 1}. köztes megálló
                  </label>

                  <button
                    type="button"
                    className="btn btn-sm btn-link text-danger position-absolute top-50 end-0 translate-middle-y me-2 p-1"
                    title="Megálló eltávolítása"
                    aria-label={`${address.name} eltávolítása`}
                    disabled={isSubmitting}
                    onClick={() => {
                      removeStop(index);
                    }}
                  >
                    <i className="bi bi-x-lg" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <div className="form-floating">
              <input
                id={`${fieldIdPrefix}-garage-departure`}
                type="datetime-local"
                className={`form-control ${
                  errors.garageDepartureTime ? "is-invalid" : ""
                }`}
                value={garageDepartureTime}
                disabled={isSubmitting}
                placeholder="Kiállási idő"
                onChange={(event) => {
                  const newGarageDepartureTime = event.target.value;

                  setGarageDepartureTime(newGarageDepartureTime);

                  clearError("garageDepartureTime");

                  if (newGarageDepartureTime) {
                    const garageDate = new Date(newGarageDepartureTime);

                    garageDate.setMinutes(garageDate.getMinutes() + 15);

                    setDepartureTime(toDateTimeLocal(garageDate.toISOString()));

                    clearError("departureTime");
                    clearError("expectedArrivalTime");
                  }
                }}
              />

              <label htmlFor={`${fieldIdPrefix}-garage-departure`}>
                Kiállási idő
              </label>

              {errors.garageDepartureTime && (
                <div className="invalid-feedback">
                  {errors.garageDepartureTime}
                </div>
              )}
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="form-floating">
              <input
                id={`${fieldIdPrefix}-departure`}
                type="datetime-local"
                className={`form-control ${
                  errors.departureTime ? "is-invalid" : ""
                }`}
                value={departureTime}
                disabled={isSubmitting}
                placeholder="Indulási idő"
                onChange={(event) => {
                  const newDepartureTime = event.target.value;

                  setDepartureTime(newDepartureTime);

                  if (newDepartureTime) {
                    setExpectedArrivalTime(
                      syncDate(newDepartureTime, expectedArrivalTime),
                    );
                  }

                  clearError("departureTime");
                  clearError("garageDepartureTime");
                  clearError("expectedArrivalTime");
                }}
              />

              <label htmlFor={`${fieldIdPrefix}-departure`}>Indulási idő</label>

              {errors.departureTime && (
                <div className="invalid-feedback">{errors.departureTime}</div>
              )}
            </div>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <div className="form-floating">
              <input
                id={`${fieldIdPrefix}-expected-arrival`}
                type="datetime-local"
                className={`form-control ${
                  errors.expectedArrivalTime ? "is-invalid" : ""
                }`}
                value={expectedArrivalTime}
                disabled={isSubmitting}
                placeholder="Várható érkezés"
                onChange={(event) => {
                  setExpectedArrivalTime(event.target.value);
                  clearError("expectedArrivalTime");
                }}
              />

              <label htmlFor={`${fieldIdPrefix}-expected-arrival`}>
                Várható érkezés
              </label>

              {errors.expectedArrivalTime && (
                <div className="invalid-feedback">
                  {errors.expectedArrivalTime}
                </div>
              )}
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="form-floating">
              <input
                id={`${fieldIdPrefix}-passenger-count`}
                type="number"
                className={`form-control ${
                  errors.passengerCount ? "is-invalid" : ""
                }`}
                value={passengerCount}
                min={1}
                max={selectedVehicle?.capacity}
                step={1}
                inputMode="numeric"
                disabled={isSubmitting}
                placeholder="Utaslétszám"
                onChange={(event) => {
                  setPassengerCount(event.target.value);
                  clearError("passengerCount");
                }}
              />

              <label htmlFor={`${fieldIdPrefix}-passenger-count`}>
                Utaslétszám
              </label>

              {errors.passengerCount && (
                <div className="invalid-feedback">{errors.passengerCount}</div>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="form-floating">
            <input
              id={`${fieldIdPrefix}-description`}
              type="text"
              className={`form-control ${
                errors.description ? "is-invalid" : ""
              }`}
              value={description}
              maxLength={20}
              disabled={isSubmitting}
              placeholder="Megjegyzés"
              onChange={(event) => {
                setDescription(event.target.value);
                clearError("description");
              }}
            />

            <label htmlFor={`${fieldIdPrefix}-description`}>Megjegyzés</label>

            {errors.description && (
              <div className="invalid-feedback">{errors.description}</div>
            )}
          </div>

          <div className="form-text text-end">{description.length}/20</div>
        </div>
      </div>
    </Modal>
  );
}
