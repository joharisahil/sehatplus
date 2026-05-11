import { FiActivity, FiCalendar, FiClock, FiGrid, FiHome, FiLayers, FiSettings, FiUsers } from 'react-icons/fi';
import { NavLink } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';

const tenantLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/appointments', label: 'Appointments', icon: FiCalendar },
  { to: '/doctors', label: 'Doctors', icon: FiUsers },
  { to: '/departments', label: 'Departments', icon: FiLayers },
  { to: '/slots', label: 'Slots', icon: FiClock },
  { to: '/patients', label: 'Patients', icon: FiActivity },
  { to: '/leaves', label: 'Leaves', icon: FiGrid },
  { to: '/settings', label: 'Settings', icon: FiSettings }
];

function Sidebar() {
  const { user } = useAuth();
  const links =
    user?.normalizedRole === 'super_admin'
      ? [
          { to: '/dashboard', label: 'Dashboard', icon: FiHome },
          { to: '/tenants', label: 'Tenants', icon: FiUsers },
          { to: '/settings', label: 'Settings', icon: FiSettings }
        ]
      : tenantLinks;

  return (
    <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-slate-200 bg-white lg:block">
      <div className="border-b border-slate-200 px-6 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">ClinicFlow</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{import.meta.env.VITE_APP_NAME || 'ClinicFlow SaaS'}</h1>
      </div>
      <nav className="space-y-1 px-4 py-6">
        {links.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              <Icon className="text-lg" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
