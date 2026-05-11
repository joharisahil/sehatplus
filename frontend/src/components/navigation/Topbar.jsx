import { FiLogOut } from 'react-icons/fi';
import { Link } from 'react-router-dom';

import Button from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

function Topbar() {
  const { user, tenant, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Workspace</p>
          <h2 className="text-xl font-bold text-slate-900">{tenant?.hospitalName || 'Platform Dashboard'}</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{user?.fullName}</span>
            <span className="ml-2 capitalize">{user?.normalizedRole?.replace('_', ' ')}</span>
          </div>
          <Link to="/settings">
            <Button variant="secondary">Settings</Button>
          </Link>
          <Button variant="ghost" onClick={logout}>
            <FiLogOut className="mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
