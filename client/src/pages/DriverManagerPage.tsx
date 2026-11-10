import { useEffect, useState } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import SearchInput from "../components/SearchInput";
import TransportCard from "../components/TransportCard";
import TransportFormPopup from "../components/TransportFormPopup";
import VehicleManagerPopup from "../components/VehicleManagerPopup";

import { getTransports } from "../api/transportApi";

import { deactivateVehicle, getVehicles } from "../api/vehicleApi";

import AddressManagerPopup from "../components/AddressManagerPopup";
import ContactManagerPopup from "../components/ContactManagerPopup";
import CustomerManagerPopup from "../components/CustomerManagerPopup";

import type {
  Transport,
  TransportAddress,
  TransportContact,
  TransportCustomer,
  TransportDriver,
  Vehicle,
} from "../types/transport";

import {
  getTransportContacts,
  getTransportCustomers,
  getTransportDrivers,
} from "../api/transportSupportApi";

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
  const [transports, setTransports] = useState<Transport[]>([]);
  const [transportsLoading, setTransportsLoading] = useState(true);
  const [transportsError, setTransportsError] = useState("");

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

  const [createTransportOpen, setCreateTransportOpen] = useState(false);

  const [customers, setCustomers] = useState<TransportCustomer[]>([]);
  const [contacts, setContacts] = useState<TransportContact[]>([]);
  const [drivers, setDrivers] = useState<TransportDriver[]>([]);
  const [supportDataLoading, setSupportDataLoading] = useState(true);
  const [supportDataError, setSupportDataError] = useState("");

  const [customerManagerOpen, setCustomerManagerOpen] = useState(false);
  const [contactManagerOpen, setContactManagerOpen] = useState(false);

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");
  async function refreshAddresses() {
    setAddressesLoading(true);
    setAddressesError("");

    try {
      const loadedAddresses = await getTransportAddresses();

      setAddresses(loadedAddresses);
    } catch (error) {
      setAddressesError(
        error instanceof Error
          ? error.message
          : "A címek betöltése sikertelen.",
      );
    } finally {
      setAddressesLoading(false);
    }
  }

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

  useEffect(() => {
    let cancelled = false;

    async function loadInitialTransports() {
      try {
        const loadedTransports = await getTransports();

        if (!cancelled) {
          setTransports(loadedTransports);
        }
      } catch (error) {
        if (!cancelled) {
          setTransportsError(
            error instanceof Error
              ? error.message
              : "A fuvarok betöltése sikertelen.",
          );
        }
      } finally {
        if (!cancelled) {
          setTransportsLoading(false);
        }
      }
    }

    void loadInitialTransports();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadSupportData() {
      try {
        const [loadedCustomers, loadedContacts, loadedDrivers] =
          await Promise.all([
            getTransportCustomers(),
            getTransportContacts(),
            getTransportDrivers(),
          ]);

        if (!cancelled) {
          setCustomers(loadedCustomers);
          setContacts(loadedContacts);
          setDrivers(loadedDrivers);
        }
      } catch (error) {
        if (!cancelled) {
          setSupportDataError(
            error instanceof Error
              ? error.message
              : "A fuvaradatok betöltése sikertelen.",
          );
        }
      } finally {
        if (!cancelled) {
          setSupportDataLoading(false);
        }
      }
    }

    void loadSupportData();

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
          <div className="col-12 col-lg-4">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Fuvar keresése..."
            />
          </div>

          <div className="col-12 col-sm-6 col-lg-2">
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

          <div className="col-12 col-sm-6 col-lg-6">
            <div className="row g-2 h-100">
              <div className="col-4">
                <div className="dropdown h-100">
                  <button
                    type="button"
                    className="btn btn-outline-primary dropdown-toggle w-100 h-100 text-nowrap"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    aria-label="Törzsadatok kezelése"
                  >
                    <i className="bi bi-database" aria-hidden="true" />

                    <span className="d-none d-xl-inline ms-2">Törzsadatok</span>
                  </button>

                  <ul className="dropdown-menu">
                    <li>
                      <button
                        type="button"
                        className="dropdown-item"
                        onClick={() => {
                          setEditingTransport(null);
                          setCreateTransportOpen(false);
                          setVehicleManagerOpen(false);
                          setCustomerManagerOpen(false);
                          setContactManagerOpen(false);
                          setAddressManagerOpen(true);

                          void refreshAddresses();
                        }}
                      >
                        <i className="bi bi-geo-alt me-2" aria-hidden="true" />
                        Címek
                      </button>
                    </li>

                    <li>
                      <button
                        type="button"
                        className="dropdown-item"
                        onClick={() => {
                          setEditingTransport(null);
                          setCreateTransportOpen(false);
                          setVehicleManagerOpen(false);
                          setAddressManagerOpen(false);
                          setContactManagerOpen(false);
                          setCustomerManagerOpen(true);
                        }}
                      >
                        <i className="bi bi-people me-2" aria-hidden="true" />
                        Csapatok
                      </button>
                    </li>

                    <li>
                      <button
                        type="button"
                        className="dropdown-item"
                        onClick={() => {
                          setEditingTransport(null);
                          setCreateTransportOpen(false);
                          setVehicleManagerOpen(false);
                          setAddressManagerOpen(false);
                          setCustomerManagerOpen(false);
                          setContactManagerOpen(true);
                        }}
                      >
                        <i
                          className="bi bi-person-lines-fill me-2"
                          aria-hidden="true"
                        />
                        Kapcsolattartók
                      </button>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="col-4">
                <button
                  type="button"
                  className="btn btn-outline-primary w-100 h-100 text-nowrap"
                  title="Járművek"
                  disabled={vehiclesLoading}
                  onClick={() => {
                    setEditingTransport(null);
                    setCreateTransportOpen(false);
                    setAddressManagerOpen(false);
                    setCustomerManagerOpen(false);
                    setContactManagerOpen(false);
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

              <div className="col-4">
                <button
                  type="button"
                  className="btn btn-primary w-100 h-100 text-nowrap"
                  title="Új fuvar"
                  disabled={
                    supportDataLoading ||
                    vehiclesLoading ||
                    addressesLoading ||
                    customers.length === 0 ||
                    contacts.length === 0 ||
                    vehicles.length === 0 ||
                    addresses.length === 0
                  }
                  onClick={() => {
                    setEditingTransport(null);
                    setAddressManagerOpen(false);
                    setCustomerManagerOpen(false);
                    setContactManagerOpen(false);
                    setVehicleManagerOpen(false);
                    setCreateTransportOpen(true);
                  }}
                  aria-label="Új fuvar létrehozása"
                >
                  {supportDataLoading || vehiclesLoading || addressesLoading ? (
                    <span
                      className="spinner-border spinner-border-sm"
                      aria-hidden="true"
                    />
                  ) : (
                    <i className="bi bi-plus-lg" aria-hidden="true" />
                  )}

                  <span className="d-none d-xl-inline ms-2">Új fuvar</span>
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
        {transportsError && (
          <div
            className="alert alert-danger alert-dismissible mb-0"
            role="alert"
          >
            {transportsError}

            <button
              type="button"
              className="btn-close"
              aria-label="Bezárás"
              onClick={() => setTransportsError("")}
            />
          </div>
        )}

        {supportDataError && (
          <div
            className="alert alert-danger alert-dismissible mb-0"
            role="alert"
          >
            {supportDataError}

            <button
              type="button"
              className="btn-close"
              aria-label="Bezárás"
              onClick={() => setSupportDataError("")}
            />
          </div>
        )}

        {transportsLoading ? (
          <div className="text-center py-5">
            <span className="spinner-border" aria-hidden="true" />

            <p className="text-body-secondary mt-2 mb-0">
              Fuvarok betöltése...
            </p>
          </div>
        ) : visibleTransports.length > 0 ? (
          <div className="row g-3 align-items-start">
            {visibleTransports.map((transport) => (
              <div key={transport.id} className="col-12 col-xl-6">
                <TransportCard
                  transport={transport}
                  variant="MANAGER"
                  onEdit={(transport) => {
                    setCreateTransportOpen(false);
                    setVehicleManagerOpen(false);
                    setAddressManagerOpen(false);
                    setCustomerManagerOpen(false);
                    setContactManagerOpen(false);
                    setEditingTransport(transport);
                  }}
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
        <TransportFormPopup
          key={editingTransport.id}
          transport={editingTransport}
          customers={customers}
          contacts={contacts}
          drivers={drivers}
          vehicles={vehicles}
          addresses={addresses}
          onClose={() => {
            setEditingTransport(null);
          }}
          onSaved={(savedTransport) => {
            setTransports((currentTransports) =>
              currentTransports
                .map((currentTransport) =>
                  currentTransport.id === savedTransport.id
                    ? savedTransport
                    : currentTransport,
                )
                .sort(compareTransports),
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

      {createTransportOpen && (
        <TransportFormPopup
          customers={customers}
          contacts={contacts}
          drivers={drivers}
          vehicles={vehicles}
          addresses={addresses}
          onClose={() => {
            setCreateTransportOpen(false);
          }}
          onSaved={(savedTransport) => {
            setTransports((currentTransports) =>
              [
                ...currentTransports.filter(
                  (currentTransport) =>
                    currentTransport.id !== savedTransport.id,
                ),
                savedTransport,
              ].sort(compareTransports),
            );

            setCreateTransportOpen(false);
          }}
        />
      )}

      {contactManagerOpen && (
        <ContactManagerPopup
          contacts={contacts}
          onClose={() => {
            setContactManagerOpen(false);
          }}
          onContactCreated={(createdContact) => {
            setContacts((currentContacts) =>
              [
                ...currentContacts.filter(
                  (contact) => contact.id !== createdContact.id,
                ),
                createdContact,
              ].sort((first, second) =>
                first.name.localeCompare(second.name, "hu-HU"),
              ),
            );
          }}
          onContactErased={(contactId) => {
            setContacts((currentContacts) =>
              currentContacts.filter((contact) => contact.id !== contactId),
            );
          }}
        />
      )}

      {customerManagerOpen && (
        <CustomerManagerPopup
          customers={customers}
          onClose={() => {
            setCustomerManagerOpen(false);
          }}
          onCustomerCreated={(createdCustomer) => {
            setCustomers((currentCustomers) =>
              [
                ...currentCustomers.filter(
                  (customer) => customer.id !== createdCustomer.id,
                ),
                createdCustomer,
              ].sort((first, second) =>
                first.name.localeCompare(second.name, "hu-HU"),
              ),
            );
          }}
          onCustomerDeactivate={(customerId) => {
            setCustomers((currentCustomers) =>
              currentCustomers.filter((customer) => customer.id !== customerId),
            );
          }}
        />
      )}

      {contactManagerOpen && (
        <ContactManagerPopup
          contacts={contacts}
          onClose={() => {
            setContactManagerOpen(false);
          }}
          onContactCreated={(createdContact) => {
            setContacts((currentContacts) =>
              [
                ...currentContacts.filter(
                  (contact) => contact.id !== createdContact.id,
                ),
                createdContact,
              ].sort((first, second) =>
                first.name.localeCompare(second.name, "hu-HU"),
              ),
            );
          }}
          onContactErased={(contactId) => {
            setContacts((currentContacts) =>
              currentContacts.filter((contact) => contact.id !== contactId),
            );
          }}
        />
      )}

      {customerManagerOpen && (
        <CustomerManagerPopup
          customers={customers}
          onClose={() => {
            setCustomerManagerOpen(false);
          }}
          onCustomerCreated={(createdCustomer) => {
            setCustomers((currentCustomers) =>
              [
                ...currentCustomers.filter(
                  (customer) => customer.id !== createdCustomer.id,
                ),
                createdCustomer,
              ].sort((first, second) =>
                first.name.localeCompare(second.name, "hu-HU"),
              ),
            );
          }}
          onCustomerDeactivate={(customerId) => {
            setCustomers((currentCustomers) =>
              currentCustomers.filter((customer) => customer.id !== customerId),
            );
          }}
        />
      )}
    </div>
  );
}
