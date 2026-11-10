import { useState } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";
import SearchInput from "../components/SearchInput";
import TransportCard from "../components/TransportCard";
import TransportDetailsPopup from "../components/TransportDetailsPopup";

import { initialTransports } from "../data/mockTransport";

import type { Transport } from "../types/transport";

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
  const [transports] = useState<Transport[]>(initialTransports);

  const [search, setSearch] = useState("");

  const [weekFilter, setWeekFilter] = useState<WeekFilter>("CURRENT");

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [detailsTransportId, setDetailsTransportId] = useState<number | null>(
    null,
  );

  const [assigningTransport, setAssigningTransport] =
    useState<Transport | null>(null);

  const [editingTransport, setEditingTransport] = useState<Transport | null>(
    null,
  );

  const [createTransportOpen, setCreateTransportOpen] = useState(false);

  const detailsTransport =
    transports.find((transport) => transport.id === detailsTransportId) ?? null;

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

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
          <div className="col-12 col-md">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Fuvar, helyszín, jármű vagy kapcsolattartó keresése..."
            />
          </div>

          <div className="col col-md-4 col-lg-3">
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

          <div className="col-auto">
            <button
              type="button"
              className="btn btn-primary h-100 text-nowrap"
              onClick={() => setCreateTransportOpen(true)}
              aria-label="Új fuvar létrehozása"
            >
              <i className="bi bi-plus-lg" aria-hidden="true" />

              <span className="d-none d-sm-inline ms-2">Új fuvar</span>
            </button>
          </div>
        </div>

        {assigningTransport && (
          <div
            className="alert alert-info alert-dismissible mb-0"
            role="status"
          >
            Sofőr kijelölése a(z) <strong>#{assigningTransport.id}</strong>{" "}
            számú fuvarhoz.
            <button
              type="button"
              className="btn-close"
              aria-label="Bezárás"
              onClick={() => setAssigningTransport(null)}
            />
          </div>
        )}

        {editingTransport && (
          <div
            className="alert alert-warning alert-dismissible mb-0"
            role="status"
          >
            A(z) <strong>#{editingTransport.id}</strong> számú fuvar módosítása.
            <button
              type="button"
              className="btn-close"
              aria-label="Bezárás"
              onClick={() => setEditingTransport(null)}
            />
          </div>
        )}

        {createTransportOpen && (
          <div
            className="alert alert-success alert-dismissible mb-0"
            role="status"
          >
            Új fuvar létrehozása.
            <button
              type="button"
              className="btn-close"
              aria-label="Bezárás"
              onClick={() => setCreateTransportOpen(false)}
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
                  onOpenDetails={setDetailsTransportId}
                  onAssignDriver={setAssigningTransport}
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

      <TransportDetailsPopup
        transport={detailsTransport}
        onClose={() => setDetailsTransportId(null)}
      />
    </div>
  );
}
