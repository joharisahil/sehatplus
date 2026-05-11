import { useEffect, useState } from 'react';

import Card from '../components/ui/Card';
import Loader from '../components/feedback/Loader';
import StatCard from '../components/ui/StatCard';
import Table from '../components/ui/Table';
import EmptyState from '../components/feedback/EmptyState';
import StatusBadge from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import { tenantService } from '../services/tenantService';
import { currency, dateTime } from '../utils/formatters';

function DashboardPage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [todayFeed, setTodayFeed] = useState([]);
  const [tenantStats, setTenantStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        if (user?.normalizedRole === 'super_admin') {
          const tenantResponse = await tenantService.list({ page: 1, limit: 50 });
          const activeCount = tenantResponse.data.filter((tenant) => tenant.isActive).length;

          setTenantStats({
            totalTenants: tenantResponse.meta.total,
            activeTenants: activeCount,
            suspendedTenants: tenantResponse.data.filter((tenant) => !tenant.isActive).length
          });
          return;
        }

        const [overviewData, revenueData, todayData] = await Promise.all([
          dashboardService.getOverview(),
          dashboardService.getRevenueStats(),
          dashboardService.getTodayAppointments({ page: 1, limit: 5 })
        ]);

        setOverview(overviewData);
        setRevenue(revenueData);
        setTodayFeed(todayData.data);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return <Loader label="Loading dashboard..." />;
  }

  if (user?.normalizedRole === 'super_admin') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Platform Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">High-level visibility across clinic tenants on the platform.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Total Tenants" value={tenantStats?.totalTenants || 0} hint="All registered clinics and hospitals" />
          <StatCard label="Active Tenants" value={tenantStats?.activeTenants || 0} hint="Currently operational tenants" />
          <StatCard label="Inactive Tenants" value={tenantStats?.suspendedTenants || 0} hint="Disabled or suspended tenants" />
        </div>
        <Card>
          <EmptyState title="Platform controls are ready" description="Use Tenant Management to onboard, suspend, or remove clinics from the platform." />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Daily performance at a glance for your clinic team.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Appointments" value={overview?.totalAppointments || 0} hint="All time bookings" />
        <StatCard label="Today’s Appointments" value={overview?.todayAppointments || 0} hint="Today’s patient load" />
        <StatCard label="Active Doctors" value={overview?.activeDoctorsCount || 0} hint="Doctors available in the system" />
        <StatCard label="Patients" value={overview?.patientsCount || 0} hint="Registered patients across the tenant" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Recent Bookings</h2>
              <p className="text-sm text-slate-500">Latest appointments scheduled for today.</p>
            </div>
          </div>
          <Table
            columns={[
              { key: 'patient', title: 'Patient', render: (row) => row.patientId?.fullName || '-' },
              { key: 'doctor', title: 'Doctor', render: (row) => row.doctorId?.fullName || '-' },
              { key: 'time', title: 'Time', render: (row) => dateTime(row.appointmentDate) },
              { key: 'tokenLabel', title: 'Token' },
              { key: 'status', title: 'Status', render: (row) => <StatusBadge value={row.status} /> }
            ]}
            rows={todayFeed}
            emptyState={<EmptyState title="No appointments today" description="New bookings will appear here automatically." />}
          />
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Revenue Snapshot</h2>
          <p className="mt-1 text-sm text-slate-500">Current range based on booked consultation fees.</p>
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Total Revenue</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{currency(revenue?.totalRevenue || 0)}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Appointments</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{revenue?.appointmentsCount || 0}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Average Ticket</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{currency(revenue?.averageRevenuePerAppointment || 0)}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default DashboardPage;
