import { useState } from "react";

import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import TransportCard from "../components/TransportCard";
import ConfirmPopup from "../components/ConfirmPopup";
import SearchInput from "../components/SearchInput";
import TransportDetailsPopup from "../components/TransportDetailsPopup";

import { initialTransports } from "../data/mockTransport";

import type { Transport } from "../types/transport";

type WeekFilter = "CURRENT" | "NEXT";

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

  const detailsTransport =
    transports.find((transport) => transport.id === detailsTransportId) ?? null;

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const visibleTransp = transports
    .filter((transport) => inSelectedWeek(weekFilter, transport))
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
    .sort((first, second) => {
      const firstDate = new Date(
        first.garageDepartureTime ?? first.departureTime,
      );

      const secondDate = new Date(
        second.garageDepartureTime ?? second.departureTime,
      );

      return firstDate.getTime() - secondDate.getTime();
    });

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
          <span className="text-body-secondary fw-bold">
            {visibleTransp.length} fuvar
          </span>
        </div>

        <div
          className="btn-group w-100"
          role="group"
          aria-label="Megjelenített hét"
        >
          <button
            type="button"
            className={`btn ${weekFilter === "CURRENT" ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => setWeekFilter("CURRENT")}
            aria-pressed={weekFilter === "CURRENT"}
          >
            Aktuális hét
          </button>

          <button
            type="button"
            className={`btn ${weekFilter === "NEXT" ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => setWeekFilter("NEXT")}
            aria-pressed={weekFilter === "NEXT"}
          >
            Következő hét
          </button>
        </div>

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Útvonal, rendszám vagy megrendelő keresése..."
        />

        {visibleTransp.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {visibleTransp.map((transport) => (
              <TransportCard
                key={transport.id}
                transport={transport}
                onComplete={handleRequestComplete}
                onOpenDetails={setDetailsTransportId}
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-body-secondary py-5">
            <i
              className="bi bi-search fs-2 d-block mb-2"
              aria-hidden="true"
            ></i>

            <p className="mb-0">Nincs a keresésnek megfelelő fuvar.</p>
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
