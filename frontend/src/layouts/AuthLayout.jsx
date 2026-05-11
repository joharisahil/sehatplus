import { Outlet } from 'react-router-dom';

function AuthLayout() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_34%),linear-gradient(180deg,#f8fafc_0%,#eefbf5_100%)]">
      <Outlet />
    </div>
  );
}

export default AuthLayout;
