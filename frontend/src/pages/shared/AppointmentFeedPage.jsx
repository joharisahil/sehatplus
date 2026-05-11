import { useEffect, useState } from 'react';
import { FiXCircle } from 'react-icons/fi';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/feedback/EmptyState';
import Input from '../../components/ui/Input';
import Loader from '../../components/feedback/Loader';
import Pagination from '../../components/ui/Pagination';
import StatusBadge from '../../components/ui/StatusBadge';
import Table from '../../components/ui/Table';
import { useToast } from '../../context/ToastContext';
import { appointmentService } from '../../services/appointmentService';
import { dashboardService } from '../../services/dashboardService';
import { dateTime } from '../../utils/formatters';

function AppointmentFeedPage({ mode }) {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [meta, setMeta] = useState(null);
  const [patientSearch, setPatientSearch] = useState('');
  const [patientResults, setPatientResults] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = async (targetPage = page) => {
    setLoading(true);
    try {
      const params = {
        page: targetPage,
        limit: 10,
        ...(selectedPatientId ? { patientId: selectedPatientId } : {}),
        ...(status ? { status } : {})
      };

      const response =
        mode === 'upcoming'
          ? await appointmentService.listUpcoming(params)
          : await appointmentService.listPast(params);

      setAppointments(response.data);
      setMeta(response.meta);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1);
  }, [selectedPatientId, status, mode]);

  const cancelAppointment = async (appointmentId) => {
    try {
      await appointmentService.cancel(appointmentId);
      showToast({ title: 'Appointment cancelled', message: 'The appointment was cancelled successfully.' });
      load(page);
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Cancel failed',
        message: error.response?.data?.message || 'Unable to cancel appointment.'
      });
    }
  };

  const searchPatients = async () => {
    if (!patientSearch.trim()) {
      setPatientResults([]);
      return;
    }

    const results = await dashboardService.searchPatients({ q: patientSearch, limit: 8 });
    setPatientResults(results);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{mode === 'upcoming' ? 'Upcoming Appointments' : 'Past Appointments'}</h1>
        <p className="mt-1 text-sm text-slate-500">Find patient bookings fast with simple filters for front-desk teams.</p>
      </div>

      <Card>
        <div className="grid gap-4 md:grid-cols-4">
          <Input value={patientSearch} onChange={(event) => setPatientSearch(event.target.value)} placeholder="Search patient name or phone" />
          <Button variant="secondary" onClick={searchPatients}>
            Search Patient
          </Button>
          <select className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm" value={selectedPatientId} onChange={(event) => setSelectedPatientId(event.target.value)}>
            <option value="">All patients</option>
            {patientResults.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.fullName} - {patient.phone}
              </option>
            ))}
          </select>
          <select className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </Card>

      <Card>
        {loading ? (
          <Loader label="Loading appointments..." />
        ) : (
          <>
            <Table
              columns={[
                { key: 'patient', title: 'Patient', render: (row) => row.patientId?.fullName || '-' },
                { key: 'doctor', title: 'Doctor', render: (row) => row.doctorId?.fullName || '-' },
                { key: 'time', title: 'Date & Time', render: (row) => dateTime(row.appointmentDate) },
                { key: 'tokenLabel', title: 'Token' },
                { key: 'status', title: 'Status', render: (row) => <StatusBadge value={row.status} /> },
                {
                  key: 'actions',
                  title: 'Actions',
                  render: (row) =>
                    mode === 'upcoming' ? (
                      <Button variant="danger" onClick={() => cancelAppointment(row.id)}>
                        <FiXCircle className="mr-2" />
                        Cancel
                      </Button>
                    ) : (
                      '-'
                    )
                }
              ]}
              rows={appointments}
              emptyState={<EmptyState title="No appointments found" description="Try adjusting filters to find the right records." />}
            />
            <Pagination meta={meta} onChange={(nextPage) => { setPage(nextPage); load(nextPage); }} />
          </>
        )}
      </Card>
    </div>
  );
}

export default AppointmentFeedPage;
