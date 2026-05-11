import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';

function SettingsPage() {
  const { tenant, user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Tenant account details and subscription overview.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Hospital Profile</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Hospital Name</dt>
              <dd className="font-medium text-slate-900">{tenant?.hospitalName || '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Hospital Phone</dt>
              <dd className="font-medium text-slate-900">{tenant?.hospitalPhone || '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">WhatsApp Number ID</dt>
              <dd className="font-medium text-slate-900">{tenant?.phoneNumberId || '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Subscription</dt>
              <dd><StatusBadge value={tenant?.subscriptionStatus} /></dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Signed-In Account</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Name</dt>
              <dd className="font-medium text-slate-900">{user?.fullName || '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium text-slate-900">{user?.email || '-'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Role</dt>
              <dd className="font-medium capitalize text-slate-900">{user?.normalizedRole?.replace('_', ' ') || '-'}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}

export default SettingsPage;
