import { useState } from "react";

import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import TransportCard from "../components/TransportCard";
import ConfirmPopup from "../components/ConfirmPopup";
import SearchInput from "../components/SearchInput";
import TransportDetailsPopup from "../components/TransportDetailsPopup";
import OnCallSection from "../components/OnCallSection";

import { initialTransports } from "../data/mockTransport";

import type { Transport } from "../types/transport";
import { initialOnCallDays } from "../data/mockOnCall";

type WeekFilter = "CURRENT" | "NEXT";

type StatusFilter = "ALL" | "PLANNED" | "COMPLETED" | "CANCELLED";

function getStartDayOfWeek(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);

  const d = result.getDay();

  const dsinceMonday = d === 0 ? 6 : d - 1;

  result.setDate(result.getDate() - dsinceMonday);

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

  const transpDate = new Date(
    transport.garageDepartureTime ?? transport.departureTime,
  );

  return transpDate >= selectedWeekStart && transpDate < selectedWeekEnd;
}

function dateInSelectedWeek(
  dateValue: string,
  weekFilter: WeekFilter,
): boolean {
  const currentWeekStart = getStartDayOfWeek(new Date());
  const selectedWeekStart = new Date(currentWeekStart);

  if (weekFilter === "NEXT") {
    selectedWeekStart.setDate(selectedWeekStart.getDate() + 7);
  }

  const selectedWeekEnd = new Date(selectedWeekStart);
  selectedWeekEnd.setDate(selectedWeekEnd.getDate() + 7);

  const date = new Date(`${dateValue}T00:00:00`);

  return date >= selectedWeekStart && date < selectedWeekEnd;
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
      return firstUpcoming ? -1 : +1;
    }
    if (firstUpcoming) {
      return firstTime - secondTime;
    }
    return secondTime - firstTime;
  }

  return secondTime - firstTime;
}

export default function DriverPage() {
  const [transports, setTransports] = useState<Transport[]>(initialTransports);

  const [completeTransportId, setCompleteTransportId] = useState<number | null>(
    null,
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [weekFilter, setWeekFilter] = useState<WeekFilter>("CURRENT");
  const [detailsTransportId, setDetailsTransportId] = useState<number | null>(
    null,
  );

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const onCallDays = initialOnCallDays;

  const detailsTransport =
    transports.find((transport) => transport.id === detailsTransportId) ?? null;

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const weekTransports = transports.filter((transport) =>
    inSelectedWeek(weekFilter, transport),
  );

  const visibleOnCallDays = onCallDays
    .filter((onCallDay) => dateInSelectedWeek(onCallDay.date, weekFilter))
    .sort(
      (first, second) =>
        new Date(`${first.date}T00:00:00`).getTime() -
        new Date(`${second.date}T00:00:00`).getTime(),
    );

  const activeWeekTransports = weekTransports.filter(
    (transport) => transport.status !== "CANCELLED",
  );

  const completedTransportCount = activeWeekTransports.filter(
    (transport) => transport.status === "COMPLETED",
  ).length;

  const totalTransportCount = activeWeekTransports.length;

  const visibleTransp = weekTransports
    .filter((transport) => {
      if (statusFilter === "ALL") {
        return true;
      }

      return transport.status === statusFilter;
    })
    .filter((transport) => {
      if (normalizedSearch === "") {
        return true;
      }

      const searchValues = [
        String(transport.id),
        transport.customer.name,
        transport.contact.name,
        transport.contact.email,
        transport.contact.phone,
        transport.departureAddress.name,
        transport.departureAddress.city,
        transport.arrivalAddress.name,
        transport.arrivalAddress.city,
        transport.description,
        transport.vehicle.licensePlate,

        ...transport.stops.flatMap((stop) => [
          stop.address.name,
          stop.address.city,
        ]),
      ];

      return searchValues.some((value) =>
        value?.toLocaleLowerCase("hu-HU").includes(normalizedSearch),
      );
    })
    .sort(compareTransports);

  function handleWeekChange(newWeekFilter: WeekFilter) {
    setWeekFilter(newWeekFilter);
    setStatusFilter("ALL");
    setSearch("");
  }

  function handleRequestComplete(id: number) {
    setCompleteTransportId(id);
  }

  const selectedTransport =
    transports.find((t) => t.id === completeTransportId) ?? null;

  function handleCloseConfirm() {
    if (!isSubmitting) {
      setCompleteTransportId(null);
    }
  }

  async function handleCompleteTransport() {
    if (completeTransportId === null) {
      return;
    }
    setIsSubmitting(true);

    try {
      // Itt lesz majd egy Api
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 2500);
      });

      setTransports((cTransports) =>
        cTransports.map((t) =>
          t.id === completeTransportId
            ? {
                ...t,
                status: "COMPLETED",
              }
            : t,
        ),
      );

      setCompleteTransportId(null);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Sofőr felület"></Header>

      <PageContainer>
        <div className="d-flex align-items-center justify-content-between">
          <h2 className="h5 mb-0">Fuvarjaim</h2>

          <div
            className="d-flex align-items-baseline gap-2"
            aria-label={`${completedTransportCount} teljesített fuvar, összesen ${totalTransportCount} teljesíthető fuvar`}
          >
            <strong className="fs-5 text-body">
              {completedTransportCount}
            </strong>

            <span className="text-body-secondary">/</span>

            <span className="fs-5 text-body-secondary">
              {totalTransportCount}
            </span>
          </div>
        </div>
        <div
          className="btn-group w-100 shadow-sm"
          role="group"
          aria-label="Megjelenített hét"
        >
          <button
            type="button"
            className={`btn ${weekFilter === "CURRENT" ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => handleWeekChange("CURRENT")}
            aria-pressed={weekFilter === "CURRENT"}
          >
            Aktuális hét
          </button>

          <button
            type="button"
            className={`btn ${weekFilter === "NEXT" ? "btn-primary" : "btn-outline-primary"}`}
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
              placeholder="Keresés..."
            />
          </div>

          <div className="col-12 col-md-4 col-lg-3">
            <div className="dropdown h-100">
              <button
                type="button"
                className="btn dropdown-toggle dropdown-filter w-100 h-100 d-flex align-items-center justify-content-between filter-control shadow-sm"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                aria-label="fuvarok szűrése státusz szerint"
              >
                {statusFilter === "ALL"
                  ? "Minden státusz"
                  : statusFilter === "PLANNED"
                    ? "Tervezett"
                    : statusFilter === "COMPLETED"
                      ? "Teljesítve"
                      : "Törölve"}
              </button>

              <ul className="dropdown-menu w-100">
                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${statusFilter === "ALL" ? "active" : ""}`}
                    onClick={() => setStatusFilter("ALL")}
                  >
                    Minden státusz
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${statusFilter === "PLANNED" ? "active" : ""}`}
                    onClick={() => setStatusFilter("PLANNED")}
                  >
                    Tervezett
                  </button>
                </li>

                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${statusFilter === "COMPLETED" ? "active" : ""}`}
                    onClick={() => setStatusFilter("COMPLETED")}
                  >
                    Teljesítve
                  </button>
                </li>

                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${statusFilter === "CANCELLED" ? "active" : ""}`}
                    onClick={() => setStatusFilter("CANCELLED")}
                  >
                    Törölve
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Ügyeletek */}
        {visibleOnCallDays.length > 0 && (
          <div className="d-flex flex-column gap-2">
            {visibleOnCallDays.map((callDay) => (
              <OnCallSection key={callDay.id} onCallDay={callDay} />
            ))}
          </div>
        )}

        {/*Fuvarlista */}
        {visibleTransp.length > 0 ? (
          <div className="row g-3 align-items-start">
            {visibleTransp.map((transp) => (
              <div key={transp.id} className="col-12 col-xl-6">
                <TransportCard
                  transport={transp}
                  onComplete={handleRequestComplete}
                  onOpenDetails={setDetailsTransportId}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-body-secondary py-5">
            <i
              className={`bi ${normalizedSearch ? "bi-search" : statusFilter !== "ALL" ? "bi-funnel" : visibleOnCallDays.length > 0 ? "bi-bus-front" : "bi-calendar-x"} fs-2 d-block mb-2`}
              aria-hidden="true"
            ></i>

            <p className="mb-0">
              {normalizedSearch
                ? "Nincs találat."
                : statusFilter !== "ALL"
                  ? "Nincs ilyen státuszú fuvar."
                  : visibleOnCallDays.length > 0
                    ? "Nincs fuvar, csak ügyelet."
                    : "Nincs beosztás erre a hétre."}
            </p>
          </div>
        )}
      </PageContainer>

      <TransportDetailsPopup
        transport={detailsTransport}
        onClose={() => setDetailsTransportId(null)}
      />
      <ConfirmPopup
        open={selectedTransport !== null}
        title="Fuvar teljesítése"
        message={
          selectedTransport
            ? `Biztosan teljesítettként jelölöd a(z) #${selectedTransport.id} számú fuvart?`
            : ""
        }
        confText="Igen, teljesítve"
        cancText="Mégse"
        loading={isSubmitting}
        onConfirm={handleCompleteTransport}
        onClose={handleCloseConfirm}
      />
    </div>
  );
}
