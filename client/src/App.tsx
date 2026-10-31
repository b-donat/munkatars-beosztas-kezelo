import { Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import CleanerPage from "./pages/CleanerPage";
import DriverPage from "./pages/DriverPage";
import MaintenancePage from "./pages/MaintenancePage";
import CleanerManagerPage from "./pages/CleanerManagerPage";
import MaintenanceManagerPage from "./pages/MaintenanceManagerPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-otp" element={<VerifyOtpPage />} />
      <Route path="/cleaner" element={<CleanerPage />} />
      <Route path="/driver" element={<DriverPage />} />
      <Route path="/maintenance" element={<MaintenancePage />} />
      <Route path="/cleaner-manager" element={<CleanerManagerPage />} />
      <Route path="/maintenance-manager" element={<MaintenanceManagerPage />} />
    </Routes>
  );
}

export default App;
