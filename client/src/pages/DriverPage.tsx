import { useState } from "react";

import PageContainer from "../components/PageContainer";
import Header from "../components/Header";
import TransportCard from "../components/TransportCard";
import ConfirmPopup from "../components/ConfirmPopup";

import { initialTransports } from "../data/mockTransport";

import type { Transport } from "../types/transport";

export default function DriverPage() {
  const [transports, setTransports] = useState<Transport[]>(initialTransports);

  const [completeTransportId, setCompleteTransportId] = useState<number | null>(
    null,
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedTransport =
    transports.find((t) => t.id === completeTransportId) ?? null;

  function handleRequestComplete(id: number) {
    setCompleteTransportId(id);
  }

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
        <div className="d-flex align-items-center justify-content-between gap-3">
          <h2 className="h5 mb-0">Fuvarjaim</h2>
          <span className="text-body-secondary text-nowrap">
            {transports.length} fuvar
          </span>
        </div>

        {transports.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {transports.map((transp) => (
              <TransportCard
                key={transp.id}
                transport={transp}
                onComplete={handleRequestComplete}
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
