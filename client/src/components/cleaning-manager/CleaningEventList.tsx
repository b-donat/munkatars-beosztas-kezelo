import { useEffect, useState } from "react";

import {
  deactivateCleaningEventTemplate,
  getCleaningEventTemplates,
  type CleaningEventTemplate,
} from "../../api/cleaningEventApi";

import EmptyState from "../EmptyState";
import ErrorMessage from "../ErrorMessage";
import SearchInput from "../SearchInput";
import Modal from "../common/Modal";

import CreateCleaningEventTemplatePopup from "./CreateCleaningEventTemplatePopup";
import CreateCleaningEventPopup from "./CreateCleaningEventPopup";

function formatOffset(offsetMinutes: number): string {
  if (offsetMinutes === 0) {
    return "Az esemény kezdetekor";
  }

  const absoluteMinutes = Math.abs(offsetMinutes);
  const hours = Math.floor(absoluteMinutes / 60);
  const minutes = absoluteMinutes % 60;

  const parts = [
    hours > 0 ? `${hours} óra` : "",
    minutes > 0 ? `${minutes} perc` : "",
  ].filter(Boolean);

  return `${parts.join(" ")} ${
    offsetMinutes < 0 ? "az esemény előtt" : "az esemény után"
  }`;
}

export default function CleaningEventList() {
  const [templates, setTemplates] = useState<CleaningEventTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [search, setSearch] = useState("");

  const [createTemplateOpen, setCreateTemplateOpen] = useState(false);
  const [createEventOpen, setCreateEventOpen] = useState(false);

  const [deactivatingTemplate, setDeactivatingTemplate] =
    useState<CleaningEventTemplate | null>(null);

  const [deactivating, setDeactivating] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadTemplates() {
      setLoading(true);
      setErrorMsg("");

      try {
        const loadedTemplates = await getCleaningEventTemplates();

        if (active) {
          setTemplates(loadedTemplates);
        }
      } catch (error) {
        if (active) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : "Az eseménysablonok betöltése sikertelen.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadTemplates();

    return () => {
      active = false;
    };
  }, []);

  const normalizedSearch = search.trim().toLocaleLowerCase("hu-HU");

  const visibleTemplates = templates.filter((template) => {
    if (!normalizedSearch) {
      return true;
    }

    const searchableText = [
      template.name,

      ...template.taskTemplates.flatMap((task) => [
        task.title,
        task.location.name,
        task.location.roomNumber ?? "",
        task.location.area.name,
        task.cleaner?.firstName ?? "",
        task.cleaner?.lastName ?? "",
      ]),
    ]
      .join(" ")
      .toLocaleLowerCase("hu-HU");

    return searchableText.includes(normalizedSearch);
  });

  async function handleDeactivateTemplate() {
    if (!deactivatingTemplate || deactivating) {
      return;
    }

    const templateId = deactivatingTemplate.id;

    setDeactivating(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      await deactivateCleaningEventTemplate(templateId);

      setTemplates((currentTemplates) =>
        currentTemplates.filter((template) => template.id !== templateId),
      );

      setSearch("");
      setDeactivatingTemplate(null);
      setSuccessMsg("Az eseménysablon deaktiválása sikeres.");
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Az eseménysablon deaktiválása sikertelen.",
      );
    } finally {
      setDeactivating(false);
    }
  }

  return (
    <section className="d-flex flex-column gap-3">
      <div className="row g-2 align-items-center">
        <div className="col min-w-0">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setErrorMsg("");
              setSuccessMsg("");
            }}
            placeholder="Sablon, feladat vagy helyszín keresése..."
            mobilePlaceholder="Keresés..."
            ariaLabel="Eseménysablonok keresése"
            disabled={loading}
          />
        </div>

        {/* Mobil */}
        <div className="col-auto d-sm-none">
          <div className="dropdown h-100">
            <button
              type="button"
              className="btn btn-primary dropdown-toggle h-100"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              aria-label="Létrehozási műveletek"
              disabled={loading}
            >
              <i className="bi bi-plus-lg" aria-hidden="true" />
            </button>

            <ul className="dropdown-menu dropdown-menu-end">
              <li>
                <button
                  type="button"
                  className="dropdown-item"
                  disabled={loading || templates.length === 0}
                  onClick={() => {
                    setErrorMsg("");
                    setSuccessMsg("");
                    setCreateEventOpen(true);
                  }}
                >
                  <i className="bi bi-calendar-plus me-2" aria-hidden="true" />
                  Új esemény
                </button>
              </li>

              <li>
                <button
                  type="button"
                  className="dropdown-item"
                  disabled={loading}
                  onClick={() => {
                    setErrorMsg("");
                    setSuccessMsg("");
                    setCreateEventOpen(true);
                  }}
                >
                  <i
                    className="bi bi-file-earmark-plus me-2"
                    aria-hidden="true"
                  />
                  Új eseménysablon
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Asztali nézet */}
        <div className="col-auto d-none d-sm-block">
          <button
            type="button"
            className="btn btn-outline-primary text-nowrap"
            disabled={loading}
            onClick={() => {
              setErrorMsg("");
              setSuccessMsg("");
              setCreateTemplateOpen(true);
            }}
          >
            <i className="bi bi-file-earmark-plus me-2" aria-hidden="true" />
            Új sablon
          </button>
        </div>

        <div className="col-auto d-none d-sm-block">
          <button
            type="button"
            className="btn btn-primary text-nowrap"
            disabled={loading || templates.length === 0}
            title={
              templates.length === 0
                ? "Először hozz létre egy eseménysablont."
                : undefined
            }
            onClick={() => {
              setErrorMsg("");
              setSuccessMsg("");
              setCreateEventOpen(true);
            }}
          >
            <i className="bi bi-calendar-plus me-2" aria-hidden="true" />
            Új esemény
          </button>
        </div>
      </div>

      {successMsg && (
        <div
          className="alert alert-success alert-dismissible mb-0"
          role="status"
        >
          {successMsg}

          <button
            type="button"
            className="btn-close"
            aria-label="Bezárás"
            onClick={() => setSuccessMsg("")}
          />
        </div>
      )}

      {errorMsg && (
        <ErrorMessage message={errorMsg} onClose={() => setErrorMsg("")} />
      )}
      {loading ? (
        <div className="text-center py-5">
          <div
            className="spinner-border text-primary"
            role="status"
            aria-label="Eseménysablonok betöltése"
          />
        </div>
      ) : templates.length === 0 ? (
        <EmptyState
          icon="bi-calendar-event"
          message="Még nincs eseménysablon."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setErrorMsg("");
                setSuccessMsg("");
                setCreateTemplateOpen(true);
              }}
            >
              <i className="bi bi-file-earmark-plus me-2" aria-hidden="true" />
              Első sablon létrehozása
            </button>
          }
        />
      ) : visibleTemplates.length === 0 ? (
        <EmptyState
          icon="bi-search"
          message="Nincs a keresésnek megfelelő eseménysablon."
          action={
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => {
                setSearch("");
                setErrorMsg("");
                setSuccessMsg("");
              }}
            >
              <i className="bi bi-x-lg me-2" aria-hidden="true" />
              Keresés törlése
            </button>
          }
        />
      ) : (
        <div className="vstack gap-2">
          {visibleTemplates.map((template) => (
            <article
              key={template.id}
              className="card border shadow-sm overflow-hidden"
            >
              <div className="card-header task-section-head border-0 px-3 py-2 text-white d-flex align-items-center justify-content-between gap-2">
                <div className="min-w-0 text-truncate">
                  <span className="fw-bold">{template.name}</span>

                  <span className="fw-normal ms-2">
                    ({template.taskTemplates.length} feladat)
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-light flex-shrink-0"
                  title="Deaktiválás"
                  aria-label={`${template.name} deaktiválása`}
                  onClick={() => {
                    setErrorMsg("");
                    setSuccessMsg("");
                    setDeactivatingTemplate(template);
                  }}
                >
                  <i className="bi bi-archive" aria-hidden="true" />
                </button>
              </div>

              <div className="list-group list-group-flush">
                {template.taskTemplates.map((task) => (
                  <div key={task.id} className="list-group-item px-3 py-2">
                    <div className="row g-2 align-items-center">
                      <div className="col-12 col-md-5 min-w-0">
                        <div className="fw-semibold text-break">
                          {task.title}
                        </div>

                        <div className="small text-body-secondary text-truncate">
                          {task.location.area.name}
                          {" - "}
                          {task.location.roomNumber
                            ? `${task.location.roomNumber} - ${task.location.name}`
                            : task.location.name}
                        </div>
                      </div>

                      <div className="col-6 col-md-3">
                        <span className="small text-body-secondary">
                          {formatOffset(task.offsetMinutes)}
                        </span>
                      </div>

                      <div className="col-6 col-md-4 text-end">
                        {task.cleaner ? (
                          <span className="small text-body-secondary">
                            {task.cleaner.lastName} {task.cleaner.firstName}
                          </span>
                        ) : (
                          <span className="small text-warning-emphasis">
                            <i
                              className="bi bi-people me-1"
                              aria-hidden="true"
                            />
                            Bárki elvállalhatja
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
      {createTemplateOpen && (
        <CreateCleaningEventTemplatePopup
          open
          onClose={() => setCreateTemplateOpen(false)}
          onCreated={(createdTemplate) => {
            setTemplates((currentTemplates) =>
              [...currentTemplates, createdTemplate].sort((first, second) =>
                first.name.localeCompare(second.name, "hu-HU"),
              ),
            );

            setSearch("");
            setCreateTemplateOpen(false);
            setSuccessMsg("Az eseménysablon sikeresen létrejött.");
          }}
        />
      )}

      {createEventOpen && (
        <CreateCleaningEventPopup
          open
          templates={templates}
          onClose={() => setCreateEventOpen(false)}
          onCreated={(createdEvent) => {
            setCreateEventOpen(false);

            setSuccessMsg(
              `${createdEvent.createdCount} takarítási feladat létrejött a(z) ${createdEvent.name} eseményhez.`,
            );
          }}
        />
      )}

      {deactivatingTemplate && (
        <Modal
          id="deactivate-cleaning-event-template"
          open
          title="Eseménysablon deaktiválása"
          confirmText="Deaktiválás"
          loadingText="Deaktiválás..."
          cancelText="Mégse"
          isLoading={deactivating}
          onConfirm={() => {
            void handleDeactivateTemplate();
          }}
          onClose={() => {
            if (!deactivating) {
              setDeactivatingTemplate(null);
            }
          }}
        >
          <p className="mb-2">
            Biztosan deaktiválod a(z){" "}
            <strong>{deactivatingTemplate.name}</strong> eseménysablont?
          </p>

          <p className="small text-body-secondary mb-0">
            A korábban létrehozott események és takarítási feladatok nem
            változnak.
          </p>
        </Modal>
      )}
    </section>
  );
}
