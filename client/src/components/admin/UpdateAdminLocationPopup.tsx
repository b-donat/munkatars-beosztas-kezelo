import { useEffect, useMemo, useState } from "react";

import Modal from "../common/Modal";
import ConfirmPopup from "../ConfirmPopup";
import ErrorMessage from "../ErrorMessage";

import { getAdminAreas, type AdminArea } from "../../api/adminAreaApi";

import {
  setAdminLocationStatus,
  updateAdminLocation,
  type AdminLocation,
} from "../../api/adminLocationApi";

interface UpdateAdminLocationPopupProps {
  location: AdminLocation | null;
  onClose: () => void;
  onUpdated: (location: AdminLocation) => void;
}

export default function UpdateAdminLocationPopup({
  location,
  onClose,
  onUpdated,
}: UpdateAdminLocationPopupProps) {
  if (!location) {
    return null;
  }

  return (
    <UpdateAdminLocationForm
      key={location.id}
      location={location}
      onClose={onClose}
      onUpdated={onUpdated}
    />
  );
}

interface UpdateAdminLocationFormProps {
  location: AdminLocation;
  onClose: () => void;
  onUpdated: (location: AdminLocation) => void;
}

function UpdateAdminLocationForm({
  location,
  onClose,
  onUpdated,
}: UpdateAdminLocationFormProps) {
  const [name, setName] = useState(location.name);

  const [areaId, setAreaId] = useState(String(location.areaId));

  const [areas, setAreas] = useState<AdminArea[]>([]);

  const [loadingAreas, setLoadingAreas] = useState(true);

  const [isLoading, setIsLoading] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");

  const [showUpdateConfirm, setShowUpdateConfirm] = useState(false);

  const [showStatusConfirm, setShowStatusConfirm] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAreas() {
      setLoadingAreas(true);
      setErrorMsg("");

      try {
        const loadedAreas = await getAdminAreas();

        if (!active) {
          return;
        }

        setAreas(loadedAreas);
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
  }, []);

  const selectableAreas = useMemo(() => {
    return areas.filter((area) => area.isActive || area.id === location.areaId);
  }, [areas, location.areaId]);

  const normalizedName = name.trim();
  const selectedAreaId = Number(areaId);

  const valuesUnchanged =
    normalizedName === location.name && selectedAreaId === location.areaId;

  function handleClose() {
    if (isLoading) {
      return;
    }

    setErrorMsg("");
    setShowUpdateConfirm(false);
    setShowStatusConfirm(false);
    onClose();
  }

  function handleUpdateRequest() {
    if (isLoading || loadingAreas) {
      return;
    }

    if (!normalizedName) {
      setErrorMsg("Add meg a helyszín nevét.");
      return;
    }

    if (normalizedName.length > 100) {
      setErrorMsg("A helyszín neve legfeljebb 100 karakter lehet.");
      return;
    }

    if (!Number.isInteger(selectedAreaId) || selectedAreaId < 1) {
      setErrorMsg("Válassz területet.");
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
      const updatedLocation = await updateAdminLocation(location.id, {
        name: normalizedName,
        areaId: selectedAreaId,
      });

      setShowUpdateConfirm(false);
      onUpdated(updatedLocation);
    } catch (error) {
      setShowUpdateConfirm(false);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A helyszín módosítása sikertelen.",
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
      const updatedLocation = await setAdminLocationStatus(
        location.id,
        !location.isActive,
      );

      setShowStatusConfirm(false);
      onUpdated(updatedLocation);
    } catch (error) {
      setShowStatusConfirm(false);

      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A helyszín állapotának módosítása sikertelen.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Modal
        id={`update-location-${location.id}`}
        open={!showUpdateConfirm && !showStatusConfirm}
        title="Helyszín szerkesztése"
        confirmText="Módosítás"
        loadingText="Módosítás..."
        isLoading={isLoading}
        confirmDisabled={
          loadingAreas || !normalizedName || !areaId || valuesUnchanged
        }
        footerStart={
          <button
            type="button"
            className={`btn ${
              location.isActive ? "btn-outline-danger" : "btn-outline-success"
            }`}
            disabled={isLoading}
            onClick={() => setShowStatusConfirm(true)}
          >
            {location.isActive ? "Deaktiválás" : "Aktiválás"}
          </button>
        }
        onConfirm={handleUpdateRequest}
        onClose={handleClose}
      >
        {errorMsg && (
          <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
        )}

        <div className="form-floating mb-3">
          <select
            id={`update-location-${location.id}-area`}
            className="form-select"
            value={areaId}
            onChange={(event) => setAreaId(event.target.value)}
            disabled={isLoading || loadingAreas}
            required
          >
            <option value="" disabled>
              {loadingAreas ? "Területek betöltése..." : "Válassz területet"}
            </option>

            {selectableAreas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
                {!area.isActive ? " (inaktív)" : ""}
              </option>
            ))}
          </select>

          <label htmlFor={`update-location-${location.id}-area`}>Terület</label>
        </div>

        <div className="form-floating">
          <input
            type="text"
            id={`update-location-${location.id}-name`}
            className="form-control"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Helyszín neve"
            maxLength={100}
            disabled={isLoading}
            required
          />

          <label htmlFor={`update-location-${location.id}-name`}>
            Helyszín neve
          </label>
        </div>
      </Modal>

      <ConfirmPopup
        open={showUpdateConfirm}
        title="Módosítások mentése"
        message={`Biztosan módosítod a(z) „${location.name}” helyszínt?`}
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
        title={
          location.isActive ? "Helyszín deaktiválása" : "Helyszín aktiválása"
        }
        message={
          location.isActive
            ? `Biztosan deaktiválod a(z) „${location.name}” helyszínt?`
            : `Biztosan aktiválod a(z) „${location.name}” helyszínt?`
        }
        confText={location.isActive ? "Deaktiválás" : "Aktiválás"}
        cancText="Mégse"
        confVariant={location.isActive ? "danger" : "primary"}
        loading={isLoading}
        loadingText={location.isActive ? "Deaktiválás..." : "Aktiválás..."}
        onConfirm={() => void handleStatusChange()}
        onClose={() => setShowStatusConfirm(false)}
      />
    </>
  );
}
