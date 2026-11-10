import type { ReactElement } from "react";
import { Route, Routes } from "react-router-dom";

import ProtectedRoute from "./auth/ProtectedRoute";

import AdminPage from "./pages/AdminPage";
import CleanerManagerPage from "./pages/CleanerManagerPage";
import CleanerPage from "./pages/CleanerPage";
import DriverManagerPage from "./pages/DriverManagerPage";
import DriverPage from "./pages/DriverPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import LoginPage from "./pages/LoginPage";
import MaintenanceManagerPage from "./pages/MaintenanceManagerPage";
import MaintenancePage from "./pages/MaintenancePage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";

import type { UserRole } from "./types/auth";

function protectedPage(page: ReactElement, allowedRoles: UserRole[]) {
  return <ProtectedRoute allowedRoles={allowedRoles}>{page}</ProtectedRoute>;
}

export default function App() {
  return (
    <Routes>
      {/* Nyilvános útvonalak */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-otp" element={<VerifyOtpPage />} />

      {/* Védett útvonalak */}
      <Route path="/admin" element={protectedPage(<AdminPage />, ["ADMIN"])} />

      <Route
        path="/cleaner-manager"
        element={protectedPage(<CleanerManagerPage />, [
          "CLEANING_MANAGER",
          "CLEANING_COORDINATOR",
        ])}
      />

      <Route
        path="/cleaner"
        element={protectedPage(<CleanerPage />, ["CLEANER"])}
      />

      <Route
        path="/driver-manager"
        element={protectedPage(<DriverManagerPage />, ["DRIVER_MANAGER"])}
      />

      <Route
        path="/driver"
        element={protectedPage(<DriverPage />, ["DRIVER"])}
      />

      <Route
        path="/maintenance-manager"
        element={protectedPage(<MaintenanceManagerPage />, [
          "MAINTENANCE_MANAGER",
        ])}
      />

      <Route
        path="/maintenance"
        element={protectedPage(<MaintenancePage />, ["MAINTENANCE_WORKER"])}
      />

      <Route path="*" element={<LoginPage />} />
    </Routes>
  );
}
