import { useState } from "react";

import Header from "../components/Header";
import PageContainer from "../components/PageContainer";

import AdminUsersSection from "../components/admin/AdminUsersSection";
import AdminAreasSection from "../components/admin/AdminAreasSection";
import AdminLocationsSection from "../components/admin/AdminLocationsSection";

import "./adminPage.css";

type AdminSection = "USERS" | "AREAS" | "LOCATIONS";

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState<AdminSection>("USERS");
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [createAreaOpen, setCreateAreaOpen] = useState(false);

  const [createLocationOpen, setCreateLocationOpen] = useState(false);

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Admin" />

      <PageContainer wide>
        <div className="row g-2 align-items-center mb-2">
          <div className="col-12 col-md">
            <nav
              className="row g-2 h-100"
              aria-label="Adminisztrációs területek"
            >
              <div className="col-6 col-md-auto">
                <button
                  type="button"
                  className={`btn py-2 px-3 w-100 text-nowrap ${
                    activeSection === "USERS"
                      ? "btn-primary"
                      : "btn-outline-primary"
                  }`}
                  onClick={() => {
                    setCreateAreaOpen(false);
                    setCreateLocationOpen(false);
                    setActiveSection("USERS");
                  }}
                >
                  <i className="bi bi-people me-2" aria-hidden="true" />
                  Felhasználók
                </button>
              </div>

              <div className="col-6 col-md-auto">
                <button
                  type="button"
                  className={`btn py-2 px-3 w-100 text-nowrap ${
                    activeSection === "AREAS"
                      ? "btn-primary"
                      : "btn-outline-primary"
                  }`}
                  onClick={() => {
                    setCreateUserOpen(false);
                    setCreateLocationOpen(false);
                    setActiveSection("AREAS");
                  }}
                >
                  <i className="bi bi-map me-2" aria-hidden="true" />
                  Területek
                </button>
              </div>
              <div className="col-6 col-md-auto">
                <button
                  type="button"
                  className={`btn w-100 py-2 px-3 text-nowrap ${
                    activeSection === "LOCATIONS"
                      ? "btn-primary"
                      : "btn-outline-primary"
                  }`}
                  onClick={() => {
                    setCreateUserOpen(false);
                    setCreateAreaOpen(false);
                    setActiveSection("LOCATIONS");
                  }}
                >
                  <i className="bi bi-geo-alt me-2" aria-hidden="true" />
                  Helyszínek
                </button>
              </div>
            </nav>
          </div>

          <div className="col-12 col-md-auto d-flex align-items-stretch">
            {activeSection === "USERS" && (
              <button
                type="button"
                className="btn btn-primary py-2 px-3 w-100 text-nowrap"
                onClick={() => setCreateUserOpen(true)}
              >
                <i className="bi bi-person-plus-fill me-2" aria-hidden="true" />
                Új felhasználó
              </button>
            )}

            {activeSection === "AREAS" && (
              <button
                type="button"
                className="btn btn-primary w-100 py-2 px-3 text-nowrap"
                onClick={() => setCreateAreaOpen(true)}
              >
                <i className="bi bi-map-fill me-2" aria-hidden="true" />
                Új terület
              </button>
            )}
            {activeSection === "LOCATIONS" && (
              <button
                type="button"
                className="btn btn-primary w-100 py-2 px-3 text-nowrap"
                onClick={() => setCreateLocationOpen(true)}
              >
                <i className="bi bi-geo-alt-fill me-2" aria-hidden="true" />
                Új helyszín
              </button>
            )}
          </div>
        </div>

        {activeSection === "USERS" && (
          <AdminUsersSection
            createOpen={createUserOpen}
            onCreateClose={() => setCreateUserOpen(false)}
          />
        )}

        {activeSection === "AREAS" && (
          <AdminAreasSection
            createOpen={createAreaOpen}
            onCreateClose={() => setCreateAreaOpen(false)}
          />
        )}
        {activeSection === "LOCATIONS" && (
          <AdminLocationsSection
            createOpen={createLocationOpen}
            onCreateClose={() => setCreateLocationOpen(false)}
          />
        )}
      </PageContainer>
    </div>
  );
}
