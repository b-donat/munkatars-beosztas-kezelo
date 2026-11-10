import { useState } from "react";

import type { Transport, TransportDriver } from "../types/transport";

import Modal from "./common/Modal";

interface EditTransportPopupProps {
  transport: Transport;
  drivers: TransportDriver[];
  onClose: () => void;
  onSave: (transport: Transport) => void;
}

export default function EditTransportPopup({
  transport,
  drivers,
  onClose,
  onSave,
}: EditTransportPopupProps) {
  const [driverId, setDriverId] = useState(
    transport.driverId?.toString() ?? "",
  );

  const [passengerCount, setPassengerCount] = useState(
    transport.passengerCount.toString(),
  );

  const [description, setDescription] = useState(transport.description ?? "");
  const [errorMsg, setErrorMsg] = useState("");

  function handleSave() {
    const selectedDriver =
      driverId === ""
        ? null
        : (drivers.find((driver) => driver.id === Number(driverId)) ?? null);

    const parsedPassengerCount = Number(passengerCount);

    if (
      passengerCount.trim() === "" ||
      !Number.isInteger(parsedPassengerCount) ||
      parsedPassengerCount < 0 ||
      parsedPassengerCount > transport.vehicle.capacity
    ) {
      setErrorMsg(
        `Az utaslétszám 0 és ${transport.vehicle.capacity} között lehet.`,
      );
      return;
    }

    setErrorMsg("");

    onSave({
      ...transport,
      driverId: selectedDriver?.id ?? null,
      driver: selectedDriver,
      passengerCount: parsedPassengerCount,
      description: description.trim() || null,
    });
  }

  return (
    <Modal
      id={`edit-transport-${transport.id}`}
      open
      title={`Fuvar módosítása · #${transport.id}`}
      confirmText="Mentés"
      cancelText="Mégse"
      onConfirm={handleSave}
      onClose={onClose}
    >
      <div className="d-flex flex-column gap-3">
        {errorMsg && (
          <div
            id={`edit-passenger-error-${transport.id}`}
            className="alert alert-danger mb-0"
            role="alert"
          >
            {errorMsg}
          </div>
        )}

        <div className="form-floating">
          <select
            id={`edit-driver-${transport.id}`}
            className="form-select"
            value={driverId}
            onChange={(event) => {
              setDriverId(event.target.value);
              setErrorMsg("");
            }}
          >
            <option value="">Nincs kijelölt sofőr</option>

            {drivers.map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.lastName} {driver.firstName}
              </option>
            ))}
          </select>

          <label htmlFor={`edit-driver-${transport.id}`}>Sofőr</label>
        </div>

        <div className="form-floating">
          <input
            id={`edit-passenger-count-${transport.id}`}
            type="number"
            className={`form-control ${errorMsg ? "is-invalid" : ""}`}
            min={0}
            max={transport.vehicle.capacity}
            step={1}
            value={passengerCount}
            aria-invalid={Boolean(errorMsg)}
            aria-describedby={
              errorMsg ? `edit-passenger-error-${transport.id}` : undefined
            }
            onChange={(event) => {
              setPassengerCount(event.target.value);
              setErrorMsg("");
            }}
          />

          <label htmlFor={`edit-passenger-count-${transport.id}`}>
            Utaslétszám, maximum {transport.vehicle.capacity}
          </label>
        </div>

        <div>
          <label
            htmlFor={`edit-description-${transport.id}`}
            className="form-label"
          >
            Megjegyzés
          </label>

          <textarea
            id={`edit-description-${transport.id}`}
            className="form-control"
            rows={5}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Megjegyzés a fuvarhoz"
          />
        </div>
      </div>
    </Modal>
  );
}
