import { useEffect, useState } from 'react';
import { FiCalendar, FiSlash } from 'react-icons/fi';

import EmptyState from '../components/feedback/EmptyState';
import LeaveModal from '../components/forms/LeaveModal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Loader from '../components/feedback/Loader';
import Table from '../components/ui/Table';
import { useToast } from '../context/ToastContext';
import { doctorService } from '../services/doctorService';
import { leaveService } from '../services/leaveService';
import { dateOnly } from '../utils/formatters';

function LeaveManagementPage() {
  const { showToast } = useToast();
  const [leaves, setLeaves] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [leaveData, doctorData] = await Promise.all([leaveService.list(), doctorService.list()]);
      setLeaves(leaveData);
      setDoctors(doctorData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createLeave = async (values) => {
    try {
      setSaving(true);
      await leaveService.create(values);
      showToast({ title: 'Leave created', message: 'Doctor leave marked successfully.' });
      setModalOpen(false);
      await load();
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Save failed',
        message: error.response?.data?.message || 'Unable to create leave.'
      });
    } finally {
      setSaving(false);
    }
  };

  const cancelLeave = async (leaveId) => {
    try {
      await leaveService.cancel(leaveId);
      showToast({ title: 'Leave cancelled', message: 'Leave removed successfully.' });
      await load();
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Cancel failed',
        message: error.response?.data?.message || 'Unable to cancel leave.'
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leave Management</h1>
          <p className="mt-1 text-sm text-slate-500">Mark and manage doctor leave windows before they affect schedules.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <FiCalendar className="mr-2" />
          Mark Leave
        </Button>
      </div>

      <Card>
        {loading ? (
          <Loader label="Loading leave data..." />
        ) : (
          <Table
            columns={[
              { key: 'doctor', title: 'Doctor', render: (row) => row.doctorId?.fullName || '-' },
              { key: 'startDate', title: 'Start', render: (row) => dateOnly(row.startDate) },
              { key: 'endDate', title: 'End', render: (row) => dateOnly(row.endDate) },
              { key: 'reason', title: 'Reason' },
              { key: 'status', title: 'Status' },
              {
                key: 'actions',
                title: 'Actions',
                render: (row) =>
                  row.status === 'scheduled' ? (
                    <Button variant="danger" onClick={() => cancelLeave(row.id)}>
                      <FiSlash className="mr-2" />
                      Cancel
                    </Button>
                  ) : (
                    '-'
                  )
              }
            ]}
            rows={leaves}
            emptyState={<EmptyState title="No leaves scheduled" description="Doctor leave records will appear here." />}
          />
        )}
      </Card>

      <LeaveModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={createLeave} doctors={doctors} loading={saving} />
    </div>
  );
}

export default LeaveManagementPage;
