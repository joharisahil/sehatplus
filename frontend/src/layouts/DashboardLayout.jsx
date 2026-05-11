import { Outlet } from 'react-router-dom';

import Sidebar from '../components/navigation/Sidebar';
import Topbar from '../components/navigation/Topbar';

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex">
        <Sidebar />
        <div className="min-h-screen flex-1 lg:ml-72">
          <Topbar />
          <main className="px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
