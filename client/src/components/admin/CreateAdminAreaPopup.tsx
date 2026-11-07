



import { useState } from "react";

import Modal from "../common/Modal";
import ErrorMessage from "../ErrorMessage";

import { createAdminArea, type AdminArea } from "../../api/adminAreaApi";

interface CreateAdminAreaPopupProps {
  open: boolean;
  onClose: () => void;
  onCreated: (area: AdminArea) => void;
}

export default function CreateAdminAreaPopup({
  open,
  onClose,
  onCreated,
}: CreateAdminAreaPopupProps) {
  const [name, setName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleClose() {
    if (isLoading) {
      return;
    }

    setName("");
    setErrorMsg("");
    onClose();
  }

  async function handleCreate() {
    if (isLoading) {
      return;
    }

    const normalizedName = name.trim();

    if (!normalizedName) {
      setErrorMsg("Add meg a terület nevét.");
      return;
    }

    if (normalizedName.length > 100) {
      setErrorMsg("A terület neve legfeljebb 100 karakter lehet.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const createdArea = await createAdminArea({
        name: normalizedName,
      });

      setName("");
      onCreated(createdArea);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A terület létrehozása sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal
      id="create-area"
      open={open}
      title="Új terület"
      confirmText="Létrehozás"
      loadingText="Létrehozás..."
      isLoading={isLoading}
      confirmDisabled={!name.trim()}
      onConfirm={() => void handleCreate()}
      onClose={handleClose}
    >
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}

      <div className="form-floating">
        <input
          type="text"
          id="create-area-name"
          className="form-control"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Terület neve"
          maxLength={100}
          disabled={isLoading}
          required
        />

        <label htmlFor="create-area-name">Terület neve</label>
      </div>
    </Modal>
  );
}
