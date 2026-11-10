import { useState } from "react";

import { createVehicle } from "../api/vehicleApi";
import type { Vehicle, VehicleType } from "../types/transport";

import Modal from "./common/Modal";

interface CreateVehiclePopupProps {
  onClose: () => void;
  onCreated: (vehicle: Vehicle) => void | Promise<void>;
}

const LICENSE_PLATE_PATTERN = /^[A-Z0-9-]+$/;

const MAX_VEHICLE_CAPACITY = 100;

export default function CreateVehiclePopup({
  onClose,
  onCreated,
}: CreateVehiclePopupProps) {
  const [licensePlate, setLicensePlate] = useState("");

  const [vehicleType, setVehicleType] = useState<VehicleType>("CAR");

  const [capacity, setCapacity] = useState("");

  const [licensePlateError, setLicensePlateError] = useState("");

  const [capacityError, setCapacityError] = useState("");

  const [errorMsg, setErrorMsg] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleCreate() {
    const normalizedLicensePlate = licensePlate.trim().toUpperCase();

    const parsedCapacity = Number(capacity);

    setLicensePlateError("");
    setCapacityError("");
    setErrorMsg("");

    let hasValidationError = false;

    if (!normalizedLicensePlate) {
      setLicensePlateError("A rendszám megadása kötelező.");

      hasValidationError = true;
    } else if (normalizedLicensePlate.length > 15) {
      setLicensePlateError("A rendszám legfeljebb 15 karakter lehet.");

      hasValidationError = true;
    } else if (!LICENSE_PLATE_PATTERN.test(normalizedLicensePlate)) {
      setLicensePlateError(
        "A rendszám csak betűket, számokat és kötőjelet tartalmazhat.",
      );

      hasValidationError = true;
    }

    if (
      capacity.trim() === "" ||
      !Number.isSafeInteger(parsedCapacity) ||
      parsedCapacity < 1 ||
      parsedCapacity > MAX_VEHICLE_CAPACITY
    ) {
      setCapacityError(
        `A férőhelyek száma 1 és ${MAX_VEHICLE_CAPACITY} közötti egész szám lehet.`,
      );

      hasValidationError = true;
    }

    if (hasValidationError) {
      return;
    }

    setIsSubmitting(true);

    try {
      const createdVehicle = await createVehicle({
        licensePlate: normalizedLicensePlate,
        vehicleType,
        capacity: parsedCapacity,
      });

      await onCreated(createdVehicle);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A jármű létrehozása sikertelen.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      id="create-vehicle"
      open
      title="Új jármű"
      confirmText="Létrehozás"
      cancelText="Mégse"
      loadingText="Létrehozás..."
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
            id="create-vehicle-license-plate"
            type="text"
            className={`form-control text-uppercase ${
              licensePlateError ? "is-invalid" : ""
            }`}
            value={licensePlate}
            maxLength={15}
            pattern="[A-Z0-9-]+"
            disabled={isSubmitting}
            autoComplete="off"
            placeholder="ABC-123"
            aria-invalid={Boolean(licensePlateError)}
            aria-describedby={
              licensePlateError
                ? "create-vehicle-license-plate-error"
                : undefined
            }
            onChange={(event) => {
              const normalizedValue = event.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9-]/g, "");

              setLicensePlate(normalizedValue);
              setLicensePlateError("");
              setErrorMsg("");
            }}
          />

          <label htmlFor="create-vehicle-license-plate">Rendszám</label>

          {licensePlateError && (
            <div
              id="create-vehicle-license-plate-error"
              className="invalid-feedback"
            >
              {licensePlateError}
            </div>
          )}
        </div>

        <div className="form-floating">
          <select
            id="create-vehicle-type"
            className="form-select"
            value={vehicleType}
            disabled={isSubmitting}
            onChange={(event) => {
              setVehicleType(event.target.value as VehicleType);

              setErrorMsg("");
            }}
          >
            <option value="CAR">Személyautó</option>

            <option value="MINIBUS">Kisbusz</option>

            <option value="BUS">Busz</option>
          </select>

          <label htmlFor="create-vehicle-type">Járműtípus</label>
        </div>

        <div className="form-floating">
          <input
            id="create-vehicle-capacity"
            type="number"
            className={`form-control ${capacityError ? "is-invalid" : ""}`}
            value={capacity}
            min={1}
            max={MAX_VEHICLE_CAPACITY}
            step={1}
            required
            inputMode="numeric"
            disabled={isSubmitting}
            placeholder="18"
            aria-invalid={Boolean(capacityError)}
            aria-describedby={
              capacityError ? "create-vehicle-capacity-error" : undefined
            }
            onChange={(event) => {
              setCapacity(event.target.value);
              setCapacityError("");
              setErrorMsg("");
            }}
          />

          <label htmlFor="create-vehicle-capacity">Férőhelyek száma</label>

          {capacityError && (
            <div
              id="create-vehicle-capacity-error"
              className="invalid-feedback"
            >
              {capacityError}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
