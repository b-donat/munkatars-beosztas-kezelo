import { Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";

import CleanerManagerPage from "./pages/CleanerManagerPage";
import CleanerPage from "./pages/CleanerPage";

import DriverPage from "./pages/DriverPage";

import MaintenanceManagerPage from "./pages/MaintenanceManagerPage";
import MaintenancePage from "./pages/MaintenancePage";

import AdminPage from "./pages/AdminPage";

import ProtectedRoute from "./auth/ProtectedRoute";
import type { UserRole } from "./types/auth";
import type { ReactElement } from "react";

function protectedPage(page: ReactElement, allowedRoles: UserRole[]) {
  return <ProtectedRoute allowedRoles={allowedRoles}>{page}</ProtectedRoute>;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-otp" element={<VerifyOtpPage />} />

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
        path="/driver"
        element={protectedPage(<DriverPage />, ["DRIVER"])}
      />

      <Route
        path="dirver-manager"
        element={protectedPage(<DriverPage />, ["DRIVER_MANAGER"])}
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

      <Route path="/admin" element={protectedPage(<AdminPage />, ["ADMIN"])} />

      <Route path="*" element={<LoginPage />} />
    </Routes>
  );
}

export default App;
