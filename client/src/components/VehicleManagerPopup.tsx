import { useState } from "react";

import { vehicleTypeLabels, type Vehicle } from "../types/transport";

import CreateVehiclePopup from "./CreateVehiclePopup";
import Modal from "./common/Modal";

interface VehicleManagerPopupProps {
  vehicles: Vehicle[];
  onClose: () => void;

  onVehicleCreated: (vehicle: Vehicle) => void | Promise<void>;

  onVehicleDeactivate: (vehicleId: number) => Promise<void>;
}

export default function VehicleManagerPopup({
  vehicles,
  onClose,
  onVehicleCreated,
  onVehicleDeactivate,
}: VehicleManagerPopupProps) {
  const [createOpen, setCreateOpen] = useState(false);

  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);

  const [deactivatingVehicleId, setDeactivatingVehicleId] = useState<
    number | null
  >(null);

  const [errorMsg, setErrorMsg] = useState("");

  async function handleDelete() {
    if (!vehicleToDelete) {
      return;
    }

    setDeactivatingVehicleId(vehicleToDelete.id);
    setErrorMsg("");

    try {
      await onVehicleDeactivate(vehicleToDelete.id);

      setVehicleToDelete(null);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "A jármű törlése sikertelen.",
      );
    } finally {
      setDeactivatingVehicleId(null);
    }
  }

  if (createOpen) {
    return (
      <CreateVehiclePopup
        onClose={() => setCreateOpen(false)}
        onCreated={async (createdVehicle) => {
          await onVehicleCreated(createdVehicle);

          setCreateOpen(false);
        }}
      />
    );
  }

  if (vehicleToDelete) {
    return (
      <Modal
        id={`delete-vehicle-${vehicleToDelete.id}`}
        open
        title="Jármű törlése"
        confirmText="Törlés"
        confirmVariant="danger"
        cancelText="Mégse"
        loadingText="Törlés..."
        isLoading={deactivatingVehicleId === vehicleToDelete.id}
        onConfirm={() => {
          void handleDelete();
        }}
        onClose={() => {
          if (deactivatingVehicleId === null) {
            setVehicleToDelete(null);
          }
        }}
      >
        <p className="mb-0">
          Biztosan törlöd a(z) <strong>{vehicleToDelete.licensePlate}</strong>{" "}
          rendszámú járművet?
        </p>
      </Modal>
    );
  }

  return (
    <Modal
      id="vehicle-manager"
      open
      title="Járművek"
      confirmText="Új jármű"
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

      {vehicles.length === 0 ? (
        <div className="text-center text-body-secondary py-4">
          <i className="bi bi-bus-front fs-2 d-block mb-2" aria-hidden="true" />

          <p className="mb-0">Még nincs aktív jármű.</p>
        </div>
      ) : (
        <div className="list-group list-group-flush">
          {vehicles.map((vehicle) => (
            <div key={vehicle.id} className="list-group-item px-0">
              <div className="d-flex align-items-center justify-content-between gap-3">
                <div className="min-w-0">
                  <div className="fw-semibold">{vehicle.licensePlate}</div>

                  <div className="small text-body-secondary">
                    {vehicleTypeLabels[vehicle.vehicleType]}
                    {" - "}
                    {vehicle.capacity} fő
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger flex-shrink-0"
                  title="Törlés"
                  aria-label={`${vehicle.licensePlate} törlése`}
                  disabled={deactivatingVehicleId !== null}
                  onClick={() => {
                    setErrorMsg("");
                    setVehicleToDelete(vehicle);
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
