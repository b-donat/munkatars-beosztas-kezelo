import { useState } from "react";

import { createTransportAddress } from "../api/transportAddressApi";
import type { TransportAddress } from "../types/transport";

import Modal from "./common/Modal";

interface CreateTransportAddressPopupProps {
  onClose: () => void;
  onCreated: (address: TransportAddress) => void | Promise<void>;
}

interface AddressErrors {
  name?: string;
  country?: string;
  postalCode?: string;
  city?: string;
  street?: string;
  houseNumber?: string;
  locationDetail?: string;
}

const POSTAL_CODE_PATTERN = /^[\p{L}\p{N} -]+$/u;

export default function CreateTransportAddressPopup({
  onClose,
  onCreated,
}: CreateTransportAddressPopupProps) {
  const [name, setName] = useState("");
  const [country, setCountry] = useState("Magyarország");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [street, setStreet] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [locationDetail, setLocationDetail] = useState("");

  const [errors, setErrors] = useState<AddressErrors>({});

  const [errorMsg, setErrorMsg] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearFieldError(field: keyof AddressErrors) {
    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setErrorMsg("");
  }

  async function handleCreate() {
    const input = {
      name: name.trim(),
      country: country.trim(),
      postalCode: postalCode.trim(),
      city: city.trim(),
      street: street.trim(),
      houseNumber: houseNumber.trim(),
      locationDetail: locationDetail.trim(),
    };

    const nextErrors: AddressErrors = {};

    if (!input.name) {
      nextErrors.name = "A helyszín neve kötelező.";
    } else if (input.name.length > 255) {
      nextErrors.name = "A helyszín neve legfeljebb 255 karakter lehet.";
    }

    if (!input.country) {
      nextErrors.country = "Az ország megadása kötelező.";
    } else if (input.country.length > 50) {
      nextErrors.country = "Az ország legfeljebb 50 karakter lehet.";
    }

    if (!input.postalCode) {
      nextErrors.postalCode = "Az irányítószám kötelező.";
    } else if (input.postalCode.length > 10) {
      nextErrors.postalCode = "Az irányítószám legfeljebb 10 karakter lehet.";
    } else if (!POSTAL_CODE_PATTERN.test(input.postalCode)) {
      nextErrors.postalCode =
        "Az irányítószám csak betűket, számokat, szóközt és kötőjelet tartalmazhat.";
    }

    if (!input.city) {
      nextErrors.city = "A település megadása kötelező.";
    } else if (input.city.length > 100) {
      nextErrors.city = "A település legfeljebb 100 karakter lehet.";
    }

    if (!input.street) {
      nextErrors.street = "Az közterület megadása kötelező.";
    } else if (input.street.length > 100) {
      nextErrors.street = "A közterület legfeljebb 100 karakter lehet.";
    }

    if (!input.houseNumber) {
      nextErrors.houseNumber = "A házszám megadása kötelező.";
    } else if (input.houseNumber.length > 20) {
      nextErrors.houseNumber = "A házszám legfeljebb 20 karakter lehet.";
    }

    if (input.locationDetail.length > 255) {
      nextErrors.locationDetail =
        "A helyszín részlete legfeljebb 255 karakter lehet.";
    }

    setErrors(nextErrors);
    setErrorMsg("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const createdAddress = await createTransportAddress(input);

      await onCreated(createdAddress);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "A cím létrehozása sikertelen.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      id="create-transport-address"
      open
      title="Új cím"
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
            id="new-address-name"
            type="text"
            className={`form-control ${errors.name ? "is-invalid" : ""}`}
            value={name}
            maxLength={255}
            disabled={isSubmitting}
            placeholder="Teszt Sportcsarnok"
            aria-invalid={Boolean(errors.name)}
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError("name");
            }}
          />

          <label htmlFor="new-address-name">Helyszín neve</label>

          {errors.name && <div className="invalid-feedback">{errors.name}</div>}
        </div>

        <div className="row g-3">
          <div className="col-12 col-sm-4">
            <div className="form-floating">
              <input
                id="new-address-postal-code"
                type="text"
                className={`form-control ${
                  errors.postalCode ? "is-invalid" : ""
                }`}
                value={postalCode}
                maxLength={10}
                inputMode="text"
                disabled={isSubmitting}
                placeholder="9700"
                aria-invalid={Boolean(errors.postalCode)}
                onChange={(event) => {
                  setPostalCode(event.target.value);

                  clearFieldError("postalCode");
                }}
              />

              <label htmlFor="new-address-postal-code">Irányítószám</label>

              {errors.postalCode && (
                <div className="invalid-feedback">{errors.postalCode}</div>
              )}
            </div>
          </div>

          <div className="col-12 col-sm-8">
            <div className="form-floating">
              <input
                id="new-address-city"
                type="text"
                className={`form-control ${errors.city ? "is-invalid" : ""}`}
                value={city}
                maxLength={100}
                disabled={isSubmitting}
                placeholder="Szombathely"
                aria-invalid={Boolean(errors.city)}
                onChange={(event) => {
                  setCity(event.target.value);
                  clearFieldError("city");
                }}
              />

              <label htmlFor="new-address-city">Település</label>

              {errors.city && (
                <div className="invalid-feedback">{errors.city}</div>
              )}
            </div>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-sm-8">
            <div className="form-floating">
              <input
                id="new-address-street"
                type="text"
                className={`form-control ${errors.street ? "is-invalid" : ""}`}
                value={street}
                maxLength={100}
                disabled={isSubmitting}
                placeholder="Sport tér"
                aria-invalid={Boolean(errors.street)}
                onChange={(event) => {
                  setStreet(event.target.value);
                  clearFieldError("street");
                }}
              />

              <label htmlFor="new-address-street">Közterület</label>

              {errors.street && (
                <div className="invalid-feedback">{errors.street}</div>
              )}
            </div>
          </div>

          <div className="col-12 col-sm-4">
            <div className="form-floating">
              <input
                id="new-address-house-number"
                type="text"
                className={`form-control ${
                  errors.houseNumber ? "is-invalid" : ""
                }`}
                value={houseNumber}
                maxLength={20}
                disabled={isSubmitting}
                placeholder="1."
                aria-invalid={Boolean(errors.houseNumber)}
                onChange={(event) => {
                  setHouseNumber(event.target.value);

                  clearFieldError("houseNumber");
                }}
              />

              <label htmlFor="new-address-house-number">Házszám</label>

              {errors.houseNumber && (
                <div className="invalid-feedback">{errors.houseNumber}</div>
              )}
            </div>
          </div>
        </div>

        <div className="form-floating">
          <input
            id="new-address-country"
            type="text"
            className={`form-control ${errors.country ? "is-invalid" : ""}`}
            value={country}
            maxLength={50}
            disabled={isSubmitting}
            placeholder="Magyarország"
            aria-invalid={Boolean(errors.country)}
            onChange={(event) => {
              setCountry(event.target.value);
              clearFieldError("country");
            }}
          />

          <label htmlFor="new-address-country">Ország</label>

          {errors.country && (
            <div className="invalid-feedback">{errors.country}</div>
          )}
        </div>

        <div>
          <label htmlFor="new-address-location-detail" className="form-label">
            Helyszín részlete
          </label>

          <textarea
            id="new-address-location-detail"
            className={`form-control ${
              errors.locationDetail ? "is-invalid" : ""
            }`}
            rows={3}
            value={locationDetail}
            maxLength={255}
            disabled={isSubmitting}
            placeholder="Például: főbejárat vagy vendégparkoló"
            aria-invalid={Boolean(errors.locationDetail)}
            onChange={(event) => {
              setLocationDetail(event.target.value);

              clearFieldError("locationDetail");
            }}
          />

          {errors.locationDetail && (
            <div className="invalid-feedback">{errors.locationDetail}</div>
          )}
        </div>
      </div>
    </Modal>
  );
}
