import { useState } from "react";

import Modal from "../common/Modal";
import ConfirmPopup from "../ConfirmPopup";
import ErrorMessage from "../ErrorMessage";

import {
  setAdminAreaStatus,
  updateAdminArea,
  type AdminArea,
} from "../../api/adminAreaApi";

interface UpdateAdminAreaPopupProps {
  area: AdminArea | null;
  onClose: () => void;
  onUpdated: (area: AdminArea) => void;
}

export default function UpdateAdminAreaPopup({
  area,
  onClose,
  onUpdated,
}: UpdateAdminAreaPopupProps) {
  if (!area) {
    return null;
  }

  return (
    <UpdateAdminAreaForm
      key={area.id}
      area={area}
      onClose={onClose}
      onUpdated={onUpdated}
    />
  );
}

interface UpdateAdminAreaFormProps {
  area: AdminArea;
  onClose: () => void;
  onUpdated: (area: AdminArea) => void;
}

function UpdateAdminAreaForm({
  area,
  onClose,
  onUpdated,
}: UpdateAdminAreaFormProps) {
  const [name, setName] = useState(area.name);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [showUpdateConfirm, setShowUpdateConfirm] = useState(false);

  const [showStatusConfirm, setShowStatusConfirm] = useState(false);

  const normalizedName = name.trim();
  const valueUnchanged = normalizedName === area.name;

  function handleUpdateRequest() {
    if (isLoading) {
      return;
    }

    if (!normalizedName) {
      setErrorMsg("Add meg a terület nevét.");
      return;
    }

    if (normalizedName.length > 100) {
      setErrorMsg("A terület neve legfeljebb 100 karakter lehet.");
      return;
    }

    setErrorMsg("");
    setShowUpdateConfirm(true);
  }

  async function handleUpdate() {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const updatedArea = await updateAdminArea(area.id, {
        name: normalizedName,
      });

      setShowUpdateConfirm(false);
      onUpdated(updatedArea);
    } catch (error) {
      setShowUpdateConfirm(false);
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A terület módosítása sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleStatusChange() {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const updatedArea = await setAdminAreaStatus(area.id, !area.isActive);

      setShowStatusConfirm(false);
      onUpdated(updatedArea);
    } catch (error) {
      setShowStatusConfirm(false);
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A terület állapotának módosítása sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleClose() {
    if (isLoading) {
      return;
    }

    setErrorMsg("");
    onClose();
  }

  return (
    <>
      <Modal
        id={`edit-area-${area.id}`}
        open={!showUpdateConfirm && !showStatusConfirm}
        title="Terület szerkesztése"
        confirmText="Módosítás"
        loadingText="Módosítás..."
        isLoading={isLoading}
        confirmDisabled={!normalizedName || valueUnchanged}
        footerStart={
          <button
            type="button"
            className={`btn ${
              area.isActive ? "btn-outline-danger" : "btn-outline-success"
            }`}
            disabled={isLoading}
            onClick={() => setShowStatusConfirm(true)}
          >
            {area.isActive ? "Deaktiválás" : "Aktiválás"}
          </button>
        }
        onConfirm={handleUpdateRequest}
        onClose={handleClose}
      >
        {errorMsg && (
          <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
        )}

        <div className="form-floating">
          <input
            type="text"
            id={`edit-area-${area.id}-name`}
            className="form-control"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Terület neve"
            maxLength={100}
            disabled={isLoading}
            required
          />

          <label htmlFor={`edit-area-${area.id}-name`}>Terület neve</label>
        </div>
      </Modal>

      <ConfirmPopup
        open={showUpdateConfirm}
        title="Módosítások mentése"
        message={`Biztosan módosítod a(z) „${area.name}” területet?`}
        confText="Módosítás"
        cancText="Mégse"
        confVariant="primary"
        loading={isLoading}
        loadingText="Módosítás..."
        onConfirm={() => void handleUpdate()}
        onClose={() => setShowUpdateConfirm(false)}
      />

      <ConfirmPopup
        open={showStatusConfirm}
        title={area.isActive ? "Terület deaktiválása" : "Terület aktiválása"}
        message={
          area.isActive
            ? `Biztosan deaktiválod a(z) „${area.name}” területet? A területhez tartozó összes helyszín is automatikusan deaktíválódik.`
            : `Biztosan aktiválod a(z) „${area.name}” területet? A hozzá tartozó helyszínek nem aktiválódnak automatikusan.`
        }
        confText={area.isActive ? "Deaktiválás" : "Aktiválás"}
        cancText="Mégse"
        confVariant={area.isActive ? "danger" : "primary"}
        loading={isLoading}
        loadingText={area.isActive ? "Deaktiválás..." : "Aktiválás..."}
        onConfirm={() => void handleStatusChange()}
        onClose={() => setShowStatusConfirm(false)}
      />
    </>
  );
}
