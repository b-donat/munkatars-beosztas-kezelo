import { useState } from "react";

import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import TransportCard from "../components/TransportCard";

import { initialTransports } from "../data/mockTransport";

export default function DriverPage() {
  const [selectedTransportId, setSelectedTransportId] = useState<number | null>(
    null,
  );

  const [openDetailTransportId, setOpenDetailsTransportId] = useState<
    number | null
  >(null);

  function handleSelect(id: number) {
    setSelectedTransportId((cId) => (cId === id ? null : id));
  }

  function handleOpenDetails(id: number) {
    setOpenDetailsTransportId(id);
  }

  return (
    <div className="min-vh-100">
      <Header pageTitle="Sofőr felület"></Header>

      <PageContainer>
        <div className="d-flex align-items-center justify-content-between">
          <h2 className="h5 mb-0">Fuvarjaim</h2>
          <span className="text-body-secondary">
            {initialTransports.length} fuvar
          </span>
        </div>

        {initialTransports.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {initialTransports.map((transp) => (
              <TransportCard
                key={transp.id}
                transport={transp}
                selected={selectedTransportId === transp.id}
                onSelect={handleSelect}
                onOpenDetails={handleOpenDetails}
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-body-secondary py-5">
            <i
              className="bi bi-bus-front fs-1 d-block mb-2"
              aria-hidden="true"
            ></i>
            <p className="mb-0">Nincs megjeleníthető fuvar.</p>
          </div>
        )}
      </PageContainer>

      {openDetailTransportId !== null && (
        <div className="alert alert-info m-3">
          A megnyitott fuvar azonosítója: #{openDetailTransportId}
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary ms-3"
            onClick={() => setOpenDetailsTransportId(null)}
          >
            Bezárás
          </button>
        </div>
      )}
    </div>
  );
}
