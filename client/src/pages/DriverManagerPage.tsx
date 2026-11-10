import { useEffect, useState } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import SearchInput from "../components/SearchInput";
import TransportCard from "../components/TransportCard";
import EditTransportPopup from "../components/EditTransportPopup";
import VehicleManagerPopup from "../components/VehicleManagerPopup";
import Modal from "../components/common/Modal";

import { initialTransports, mockDrivers } from "../data/mockTransport";

import type { Transport, TransportAddress, Vehicle } from "../types/transport";

import { deactivateVehicle, getVehicles } from "../api/vehicleApi";

import AddressManagerPopup from "../components/AddressManagerPopup";

import {
  deleteTransportAddress,
  getTransportAddresses,
} from "../api/transportAddressApi";

type WeekFilter = "CURRENT" | "NEXT";

type StatusFilter = "ALL" | "PLANNED" | "COMPLETED" | "CANCELLED";

function getStartDayOfWeek(date: Date): Date {
  const result = new Date(date);

  result.setHours(0, 0, 0, 0);

  const day = result.getDay();
  const daysSinceMonday = day === 0 ? 6 : day - 1;

  result.setDate(result.getDate() - daysSinceMonday);

  return result;
}

function inSelectedWeek(weekFilter: WeekFilter, transport: Transport): boolean {
  const currentWeekStart = getStartDayOfWeek(new Date());
  const selectedWeekStart = new Date(currentWeekStart);

  if (weekFilter === "NEXT") {
    selectedWeekStart.setDate(selectedWeekStart.getDate() + 7);
  }

  const selectedWeekEnd = new Date(selectedWeekStart);

  selectedWeekEnd.setDate(selectedWeekEnd.getDate() + 7);

  const transportDate = new Date(
    transport.garageDepartureTime ?? transport.departureTime,
  );

  return transportDate >= selectedWeekStart && transportDate < selectedWeekEnd;
}

const transportStatusPriority: Record<Transport["status"], number> = {
  PLANNED: 0,
  COMPLETED: 1,
  CANCELLED: 2,
};

function getTransportTime(transport: Transport): number {
  return new Date(
    transport.garageDepartureTime ?? transport.departureTime,
  ).getTime();
}

function compareTransports(first: Transport, second: Transport): number {
  const statusDifference =
    transportStatusPriority[first.status] -
    transportStatusPriority[second.status];

  if (statusDifference !== 0) {
    return statusDifference;
  }

  const firstTime = getTransportTime(first);
  const secondTime = getTransportTime(second);

  if (first.status === "PLANNED") {
    const now = Date.now();

    const firstUpcoming = firstTime >= now;
    const secondUpcoming = secondTime >= now;

    if (firstUpcoming !== secondUpcoming) {
      return firstUpcoming ? -1 : 1;
    }

    if (firstUpcoming) {
      return firstTime - secondTime;
    }

    return secondTime - firstTime;
  }

  return secondTime - firstTime;
}

function getStatusFilterLabel(statusFilter: StatusFilter): string {
  switch (statusFilter) {
    case "PLANNED":
      return "Tervezett";

    case "COMPLETED":
      return "Teljesítve";

    case "CANCELLED":
      return "Törölve";

    default:
      return "Minden státusz";
  }
}

export default function DriverManagerPage() {
  const [transports, setTransports] = useState<Transport[]>(initialTransports);
  const [search, setSearch] = useState("");
  const [weekFilter, setWeekFilter] = useState<WeekFilter>("CURRENT");

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [editingTransport, setEditingTransport] = useState<Transport | null>(
    null,
  );

  const [vehicleManagerOpen, setVehicleManagerOpen] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [vehiclesError, setVehiclesError] = useState("");

  const [addressManagerOpen, setAddressManagerOpen] = useState(false);
  const [addresses, setAddresses] = useState<TransportAddress[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addressesError, setAddressesError] = useState("");

  const [taskManagerOpen, setTaskManagerOpen] = useState(false);

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  useEffect(() => {
    let cancelled = false;

    async function loadInitialVehicles() {
      try {
        const loadedVehicles = await getVehicles();

        if (!cancelled) {
          setVehicles(loadedVehicles);
        }
      } catch (error) {
        if (!cancelled) {
          setVehiclesError(
            error instanceof Error
              ? error.message
              : "A járművek betöltése sikertelen.",
          );
        }
      } finally {
        if (!cancelled) {
          setVehiclesLoading(false);
        }
      }
    }

    void loadInitialVehicles();

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleTransports = transports
    .filter((transport) => inSelectedWeek(weekFilter, transport))
    .filter((transport) => {
      if (statusFilter === "ALL") {
        return true;
      }

      return transport.status === statusFilter;
    })
    .filter((transport) => {
      if (!normalizedSearch) {
        return true;
      }

      const searchValues: string[] = [
        String(transport.id),
        transport.customer.name ?? "",
        transport.contact.name ?? "",
        transport.contact.email ?? "",
        transport.contact.phone ?? "",
        transport.departureAddress.name ?? "",
        transport.departureAddress.city ?? "",
        transport.arrivalAddress.name ?? "",
        transport.arrivalAddress.city ?? "",
        transport.description ?? "",
        transport.vehicle.licensePlate ?? "",
        transport.driver?.firstName ?? "",
        transport.driver?.lastName ?? "",

        ...transport.stops.flatMap((stop) => [
          stop.address.name ?? "",
          stop.address.city ?? "",
        ]),
      ];

      return searchValues.some((value) =>
        value.toLocaleLowerCase("hu-HU").includes(normalizedSearch),
      );
    })
    .sort(compareTransports);

  function handleWeekChange(newWeekFilter: WeekFilter) {
    setWeekFilter(newWeekFilter);
    setStatusFilter("ALL");
    setSearch("");
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialAddresses() {
      try {
        const loadedAddresses = await getTransportAddresses();

        if (!cancelled) {
          setAddresses(loadedAddresses);
        }
      } catch (error) {
        if (!cancelled) {
          setAddressesError(
            error instanceof Error
              ? error.message
              : "A címek betöltése sikertelen.",
          );
        }
      } finally {
        if (!cancelled) {
          setAddressesLoading(false);
        }
      }
    }

    void loadInitialAddresses();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Sofőrvezetői felület" />

      <PageContainer>
        <div
          className="btn-group w-100 shadow-sm"
          role="group"
          aria-label="Megjelenített hét"
        >
          <button
            type="button"
            className={`btn w-50 ${
              weekFilter === "CURRENT" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => handleWeekChange("CURRENT")}
            aria-pressed={weekFilter === "CURRENT"}
          >
            Aktuális hét
          </button>

          <button
            type="button"
            className={`btn w-50 ${
              weekFilter === "NEXT" ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => handleWeekChange("NEXT")}
            aria-pressed={weekFilter === "NEXT"}
          >
            Következő hét
          </button>
        </div>

        <div className="row gx-3 gy-2">
          <div className="col-12 col-lg-5">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Fuvar, helyszín, jármű vagy kapcsolattartó keresése..."
            />
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="dropdown h-100">
              <button
                type="button"
                className="btn dropdown-toggle dropdown-filter w-100 h-100 d-flex align-items-center justify-content-between filter-control shadow-sm"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                aria-label="Fuvarok szűrése státusz szerint"
              >
                {getStatusFilterLabel(statusFilter)}
              </button>

              <ul className="dropdown-menu w-100">
                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${
                      statusFilter === "ALL" ? "active" : ""
                    }`}
                    onClick={() => setStatusFilter("ALL")}
                  >
                    Minden státusz
                  </button>
                </li>

                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${
                      statusFilter === "PLANNED" ? "active" : ""
                    }`}
                    onClick={() => setStatusFilter("PLANNED")}
                  >
                    Tervezett
                  </button>
                </li>

                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${
                      statusFilter === "COMPLETED" ? "active" : ""
                    }`}
                    onClick={() => setStatusFilter("COMPLETED")}
                  >
                    Teljesítve
                  </button>
                </li>

                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${
                      statusFilter === "CANCELLED" ? "active" : ""
                    }`}
                    onClick={() => setStatusFilter("CANCELLED")}
                  >
                    Törölve
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-4">
            <div className="row g-2 h-100">
              <div className="col-4">
                <button
                  type="button"
                  title="Feladatok"
                  className="btn btn-primary w-100 h-100 text-nowrap"
                  onClick={() => {
                    setEditingTransport(null);
                    setAddressManagerOpen(false);
                    setVehicleManagerOpen(false);
                    setTaskManagerOpen(true);
                  }}
                  aria-label="Feladatok kezelése"
                >
                  <i className="bi bi-list-task" aria-hidden="true" />

                  <span className="d-none d-xl-inline ms-2">Feladatok</span>
                </button>
              </div>

              <div className="col-4">
                <button
                  type="button"
                  className="btn btn-outline-primary w-100 h-100 text-nowrap"
                  disabled={addressesLoading}
                  title="Címek"
                  onClick={() => {
                    setEditingTransport(null);
                    setTaskManagerOpen(false);
                    setVehicleManagerOpen(false);
                    setAddressManagerOpen(true);
                  }}
                  aria-label="Címek kezelése"
                >
                  {addressesLoading ? (
                    <span
                      className="spinner-border spinner-border-sm"
                      aria-hidden="true"
                    />
                  ) : (
                    <i className="bi bi-geo-alt" aria-hidden="true" />
                  )}

                  <span className="d-none d-xl-inline ms-2">Címek</span>
                </button>
              </div>

              <div className="col-4">
                <button
                  type="button"
                  className="btn btn-outline-primary w-100 h-100 text-nowrap"
                  title="Járművek"
                  disabled={vehiclesLoading}
                  onClick={() => {
                    setEditingTransport(null);
                    setTaskManagerOpen(false);
                    setAddressManagerOpen(false);
                    setVehicleManagerOpen(true);
                  }}
                  aria-label="Járművek kezelése"
                >
                  {vehiclesLoading ? (
                    <span
                      className="spinner-border spinner-border-sm"
                      aria-hidden="true"
                    />
                  ) : (
                    <i className="bi bi-bus-front" aria-hidden="true" />
                  )}

                  <span className="d-none d-xl-inline ms-2">Járművek</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {vehiclesError && (
          <div
            className="alert alert-danger alert-dismissible mb-0"
            role="alert"
          >
            {vehiclesError}

            <button
              type="button"
              className="btn-close"
              aria-label="Bezárás"
              onClick={() => setVehiclesError("")}
            />
          </div>
        )}

        {addressesError && (
          <div
            className="alert alert-danger alert-dismissible mb-0"
            role="alert"
          >
            {addressesError}

            <button
              type="button"
              className="btn-close"
              aria-label="Bezárás"
              onClick={() => setAddressesError("")}
            />
          </div>
        )}

        {visibleTransports.length > 0 ? (
          <div className="row g-3 align-items-start">
            {visibleTransports.map((transport) => (
              <div key={transport.id} className="col-12 col-xl-6">
                <TransportCard
                  transport={transport}
                  variant="MANAGER"
                  onEdit={setEditingTransport}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-body-secondary py-5">
            <i
              className={`bi ${
                normalizedSearch
                  ? "bi-search"
                  : statusFilter !== "ALL"
                    ? "bi-funnel"
                    : "bi-calendar-x"
              } fs-2 d-block mb-2`}
              aria-hidden="true"
            />

            <p className="mb-0">
              {normalizedSearch
                ? "Nincs találat."
                : statusFilter !== "ALL"
                  ? "Nincs ilyen státuszú fuvar."
                  : "Nincs fuvar erre a hétre."}
            </p>
          </div>
        )}
      </PageContainer>
      {editingTransport && (
        <EditTransportPopup
          key={editingTransport.id}
          transport={editingTransport}
          drivers={mockDrivers}
          onClose={() => setEditingTransport(null)}
          onSave={(updatedTransport) => {
            setTransports((currentTransports) =>
              currentTransports.map((transport) =>
                transport.id === updatedTransport.id
                  ? updatedTransport
                  : transport,
              ),
            );

            setEditingTransport(null);
          }}
        />
      )}

      {vehicleManagerOpen && (
        <VehicleManagerPopup
          vehicles={vehicles}
          onClose={() => setVehicleManagerOpen(false)}
          onVehicleCreated={(createdVehicle) => {
            setVehicles((currentVehicles) =>
              [
                ...currentVehicles.filter(
                  (vehicle) => vehicle.id !== createdVehicle.id,
                ),
                createdVehicle,
              ].sort((first, second) =>
                first.licensePlate.localeCompare(second.licensePlate, "hu-HU"),
              ),
            );
          }}
          onVehicleDeactivate={async (vehicleId) => {
            await deactivateVehicle(vehicleId);

            setVehicles((currentVehicles) =>
              currentVehicles.filter((vehicle) => vehicle.id !== vehicleId),
            );
          }}
        />
      )}

      {addressManagerOpen && (
        <AddressManagerPopup
          addresses={addresses}
          onClose={() => setAddressManagerOpen(false)}
          onAddressCreated={(createdAddress) => {
            setAddresses((currentAddresses) =>
              [
                ...currentAddresses.filter(
                  (address) => address.id !== createdAddress.id,
                ),
                createdAddress,
              ].sort((first, second) => {
                const cityComparison = first.city.localeCompare(
                  second.city,
                  "hu-HU",
                );

                return cityComparison !== 0
                  ? cityComparison
                  : first.name.localeCompare(second.name, "hu-HU");
              }),
            );
          }}
          onAddressDelete={async (addressId) => {
            await deleteTransportAddress(addressId);

            setAddresses((currentAddresses) =>
              currentAddresses.filter((address) => address.id !== addressId),
            );
          }}
        />
      )}

      {taskManagerOpen && (
        <Modal
          id="transport-task-manager"
          open
          title="Feladatok"
          confirmText="Új fuvar"
          cancelText="Bezárás"
          onConfirm={() => {
            console.log("Új fuvar létrehozása");
          }}
          onClose={() => setTaskManagerOpen(false)}
        >
          <div className="text-center text-body-secondary py-4">
            <i
              className="bi bi-list-task fs-2 d-block mb-2"
              aria-hidden="true"
            />

            <p className="mb-0">
              A fuvarfeladatok kezelése még nincs elkészítve.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
