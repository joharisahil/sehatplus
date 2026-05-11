import { Navigate } from 'react-router-dom';

function AppointmentsPage() {
  return <Navigate to="/appointments/upcoming" replace />;
}

export default AppointmentsPage;
