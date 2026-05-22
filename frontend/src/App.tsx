import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { ProtectedRoute } from "./components/shared/ProtectedRoute";
import { LandingPage } from "./pages/LandingPage";
import { CallbackPage } from "./pages/CallbackPage";
import { VerifyEmailPage } from "./pages/VerifyEmailPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ReportsPage } from "./pages/ReportsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SalesRepTrainingPage } from "./pages/SalesRepTrainingPage";
import { SalesRepLeadsPage } from "./pages/SalesRepLeadsPage";
import AccountSettings from "./pages/AccountSettings";
import { TCOPage } from "./modules/tco/TCOPage";
import { SimulatorPage } from "./modules/simulator/SimulatorPage";
import { ESGPage } from "./modules/esg/ESGPage";
import { MatchmakerPage } from "./modules/matchmaker/MatchmakerPage";
import { AdminLayout } from "./pages/admin/AdminLayout";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/callback" element={<CallbackPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/modules/tco" element={<TCOPage />} />
          <Route path="/modules/simulator" element={<SimulatorPage />} />
          <Route path="/modules/esg" element={<ESGPage />} />
          <Route path="/modules/matchmaker" element={<MatchmakerPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/account/settings" element={<AccountSettings />} />
          <Route path="/sales-rep/training" element={<SalesRepTrainingPage />} />
          <Route path="/sales-rep/leads" element={<SalesRepLeadsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route element={<ProtectedRoute requiredRole="admin" />}>
            <Route path="/admin/*" element={<AdminLayout />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
