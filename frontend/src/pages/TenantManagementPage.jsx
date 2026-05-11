import { useEffect, useState } from 'react';
import { FiPlus, FiPower, FiTrash2 } from 'react-icons/fi';

import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/feedback/EmptyState';
import Loader from '../components/feedback/Loader';
import Pagination from '../components/ui/Pagination';
import StatusBadge from '../components/ui/StatusBadge';
import Table from '../components/ui/Table';
import TenantModal from '../components/forms/TenantModal';
import { useToast } from '../context/ToastContext';
import { tenantService } from '../services/tenantService';

function TenantManagementPage() {
  const { showToast } = useToast();
  const [tenants, setTenants] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const load = async (targetPage = page) => {
    setLoading(true);
    try {
      const response = await tenantService.list({ page: targetPage, limit: 10 });
      setTenants(response.data);
      setMeta(response.meta);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1);
  }, []);

  const createTenant = async (values) => {
    try {
      setSaving(true);
      await tenantService.create(values);
      showToast({ title: 'Tenant created', message: 'New clinic tenant registered successfully.' });
      setModalOpen(false);
      await load(1);
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Create failed',
        message: error.response?.data?.message || 'Unable to create tenant.'
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleTenant = async (tenant) => {
    try {
      if (tenant.isActive) {
        await tenantService.disable(tenant.id, 'Disabled from dashboard');
      } else {
        await tenantService.enable(tenant.id);
      }

      showToast({
        title: tenant.isActive ? 'Tenant disabled' : 'Tenant enabled',
        message: `${tenant.hospitalName} updated successfully.`
      });
      await load(page);
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Update failed',
        message: error.response?.data?.message || 'Unable to update tenant.'
      });
    }
  };

  const deleteTenant = async (tenantId) => {
    try {
      await tenantService.remove(tenantId);
      showToast({ title: 'Tenant deleted', message: 'Tenant archived successfully.' });
      await load(page);
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        message: error.response?.data?.message || 'Unable to delete tenant.'
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tenant Management</h1>
          <p className="mt-1 text-sm text-slate-500">Super admin controls for clinics and hospitals on the platform.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <FiPlus className="mr-2" />
          Add Tenant
        </Button>
      </div>

      <Card>
        {loading ? (
          <Loader label="Loading tenants..." />
        ) : (
          <>
            <Table
              columns={[
                { key: 'hospitalName', title: 'Hospital' },
                { key: 'hospitalPhone', title: 'Phone' },
                { key: 'phoneNumberId', title: 'WhatsApp ID' },
                { key: 'subscriptionStatus', title: 'Subscription', render: (row) => <StatusBadge value={row.subscriptionStatus} /> },
                {
                  key: 'actions',
                  title: 'Actions',
                  render: (row) => (
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => toggleTenant(row)}>
                        <FiPower />
                      </Button>
                      <Button variant="danger" onClick={() => deleteTenant(row.id)}>
                        <FiTrash2 />
                      </Button>
                    </div>
                  )
                }
              ]}
              rows={tenants}
              emptyState={<EmptyState title="No tenants yet" description="Register the first clinic or hospital tenant to start onboarding customers." />}
            />
            <Pagination meta={meta} onChange={(nextPage) => { setPage(nextPage); load(nextPage); }} />
          </>
        )}
      </Card>

      <TenantModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={createTenant} loading={saving} />
    </div>
  );
}

export default TenantManagementPage;
