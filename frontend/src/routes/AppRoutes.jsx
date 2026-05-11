import { Navigate, Route, Routes } from 'react-router-dom';

import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import DoctorsPage from '../pages/DoctorsPage';
import DepartmentsPage from '../pages/DepartmentsPage';
import SlotsPage from '../pages/SlotsPage';
import AppointmentsPage from '../pages/AppointmentsPage';
import UpcomingAppointmentsPage from '../pages/UpcomingAppointmentsPage';
import PastAppointmentsPage from '../pages/PastAppointmentsPage';
import PatientsPage from '../pages/PatientsPage';
import SettingsPage from '../pages/SettingsPage';
import LeaveManagementPage from '../pages/LeaveManagementPage';
import TenantManagementPage from '../pages/TenantManagementPage';
import NotFoundPage from '../pages/NotFoundPage';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute roles={['super_admin', 'admin', 'receptionist']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/slots" element={<SlotsPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/appointments/upcoming" element={<UpcomingAppointmentsPage />} />
          <Route path="/appointments/past" element={<PastAppointmentsPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/leaves" element={<LeaveManagementPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['super_admin']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/tenants" element={<TenantManagementPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
