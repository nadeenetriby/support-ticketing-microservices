import { Navigate, Route, Routes } from 'react-router-dom';
import { ROLES } from '../auth/roles';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../layout/AppLayout';
import LoginPage from '../pages/LoginPage';
import CustomerHomePage from '../pages/customer/CustomerHomePage';
import StaffHomePage from '../pages/staff/StaffHomePage';
import StaffTicketsPage from '../pages/staff/StaffTicketsPage';
import StaffSupportPage from '../pages/staff/StaffSupportPage';
import StaffReportsPage from '../pages/staff/StaffReportsPage';
import StaffNotificationsPage from '../pages/staff/StaffNotificationsPage';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]} />}>
        <Route
          path="/customer"
          element={
            <AppLayout>
              <CustomerHomePage />
            </AppLayout>
          }
        />
      </Route>

      <Route
        element={<ProtectedRoute allowedRoles={[ROLES.STAFF]} />}
      >
        <Route
          path="/staff"
          element={
            <AppLayout>
              <StaffHomePage />
            </AppLayout>
          }
        />
        <Route
          path="/staff/tickets"
          element={
            <AppLayout>
              <StaffTicketsPage />
            </AppLayout>
          }
        />
        <Route
          path="/staff/support"
          element={
            <AppLayout>
              <StaffSupportPage />
            </AppLayout>
          }
        />
        <Route
          path="/staff/notifications"
          element={
            <AppLayout>
              <StaffNotificationsPage />
            </AppLayout>
          }
        />
        <Route
          path="/staff/reports"
          element={
            <AppLayout>
              <StaffReportsPage />
            </AppLayout>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
