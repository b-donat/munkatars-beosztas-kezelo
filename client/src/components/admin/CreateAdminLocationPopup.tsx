import { useEffect, useState } from "react";

import Modal from "../common/Modal";
import ErrorMessage from "../ErrorMessage";

import { getAdminAreas, type AdminArea } from "../../api/adminAreaApi";

import {
  createAdminLocation,
  type AdminLocation,
} from "../../api/adminLocationApi";

interface CreateAdminLocationsPopupProps {
  open: boolean;
  onClose: () => void;
  onCreated: (location: AdminLocation) => void;
}

export default function CreateAdminLocationPopup({
  open,
  onClose,
  onCreated,
}: CreateAdminLocationsPopupProps) {
  const [name, setName] = useState("");
  const [areaId, setAreaId] = useState("");
  const [areas, setAreas] = useState<AdminArea[]>([]);

  const [loadingAreas, setLoadingAreas] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    let active = true;

    async function loadAreas() {
      setLoadingAreas(true);
      setErrorMsg("");

      try {
        const loadedAreas = await getAdminAreas();

        if (!active) {
          return;
        }

        const activeAreas = loadedAreas.filter((area) => area.isActive);

        setAreas(activeAreas);

        setAreaId((currentAreaId) => {
          if (currentAreaId) {
            return currentAreaId;
          }

          return activeAreas[0] ? String(activeAreas[0].id) : "";
        });
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "A területek betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoadingAreas(false);
        }
      }
    }

    void loadAreas();

    return () => {
      active = false;
    };
  }, [open]);

  function handleClose() {
    if (isLoading) {
      return;
    }

    setName("");
    setAreaId("");
    setErrorMsg("");
    onClose();
  }

  async function handleCreate() {
    if (isLoading || loadingAreas) {
      return;
    }

    const normalizedName = name.trim();
    const selectedAreaId = Number(areaId);

    if (!normalizedName) {
      setErrorMsg("Add meg a helyszín nevét.");
      return;
    }

    if (!Number.isInteger(selectedAreaId) || selectedAreaId < 1) {
      setErrorMsg("Válassz területet.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const createdLocation = await createAdminLocation({
        name: normalizedName,
        areaId: selectedAreaId,
      });

      setName("");
      setAreaId("");
      onCreated(createdLocation);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A helyszín létrehozása sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Modal
      id="create-location"
      open={open}
      title="Új helyszín"
      confirmText="Létrehozás"
      loadingText="Létrehozás..."
      isLoading={isLoading}
      confirmDisabled={loadingAreas || !name.trim() || !areaId}
      onConfirm={() => void handleCreate()}
      onClose={handleClose}
    >
      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}

      <div className="form-floating mb-3">
        <select
          id="create-location-area"
          className="form-select"
          value={areaId}
          onChange={(event) => setAreaId(event.target.value)}
          disabled={isLoading || loadingAreas}
          required
        >
          <option value="" disabled>
            {loadingAreas ? "Területek betöltése..." : "Válassz területet"}
          </option>

          {areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name}
            </option>
          ))}
        </select>

        <label htmlFor="create-location-area">Terület</label>
      </div>

      <div className="form-floating">
        <input
          type="text"
          id="create-location-name"
          className="form-control"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Helyszín neve"
          maxLength={100}
          disabled={isLoading}
          required
        />

        <label htmlFor="create-location-name">Helyszín neve</label>
      </div>
    </Modal>
  );
}
