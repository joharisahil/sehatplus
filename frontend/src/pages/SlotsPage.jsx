import { useEffect, useState } from 'react';

import EmptyState from '../components/feedback/EmptyState';
import Loader from '../components/feedback/Loader';
import SlotGeneratorForm from '../components/forms/SlotGeneratorForm';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import { useToast } from '../context/ToastContext';
import { doctorService } from '../services/doctorService';
import { slotService } from '../services/slotService';
import { dateTime } from '../utils/formatters';

function SlotsPage() {
  const { showToast } = useToast();
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadDoctors = async () => {
    const data = await doctorService.list();
    setDoctors(data);
    if (data[0] && !selectedDoctorId) {
      setSelectedDoctorId(data[0].id);
    }
  };

  const loadSlots = async (doctorId = selectedDoctorId) => {
    if (!doctorId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const params = selectedDate ? { startDate: selectedDate, endDate: selectedDate } : {};
      const data = await slotService.doctorSlots(doctorId, params);
      setSlots(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      await loadDoctors();
      setLoading(false);
    };

    init();
  }, []);

  useEffect(() => {
    if (selectedDoctorId) {
      loadSlots(selectedDoctorId);
    }
  }, [selectedDoctorId, selectedDate]);

  const submitSlots = async (values) => {
    try {
      setSaving(true);
      await slotService.generate({
        ...values,
        recurrenceDays: Array.isArray(values.recurrenceDays)
          ? values.recurrenceDays.map(Number)
          : []
      });
      showToast({ title: 'Slots generated', message: 'New slot batches were created successfully.' });
      await loadSlots(values.doctorId);
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Slot generation failed',
        message: error.response?.data?.message || 'Unable to create slots.'
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Slots</h1>
        <p className="mt-1 text-sm text-slate-500">Generate recurring schedules and review doctor time blocks.</p>
      </div>

      <Card>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Generate Slots</h2>
        <SlotGeneratorForm doctors={doctors} onSubmit={submitSlots} loading={saving} />
      </Card>

      <Card>
        <div className="mb-4 flex flex-col gap-3 md:flex-row">
          <div className="md:w-72">
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm"
              value={selectedDoctorId}
              onChange={(event) => setSelectedDoctorId(event.target.value)}
            >
              <option value="">Select doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.fullName}
                </option>
              ))}
            </select>
          </div>
          <div className="md:w-60">
            <Input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} />
          </div>
          <Button variant="secondary" onClick={() => loadSlots()}>
            Refresh
          </Button>
        </div>

        {loading ? (
          <Loader label="Loading slots..." />
        ) : (
          <Table
            columns={[
              { key: 'startTime', title: 'Start', render: (row) => dateTime(row.startTime) },
              { key: 'endTime', title: 'End', render: (row) => dateTime(row.endTime) },
              { key: 'capacity', title: 'Capacity' },
              { key: 'bookedCount', title: 'Booked' },
              { key: 'status', title: 'Status' }
            ]}
            rows={slots}
            emptyState={<EmptyState title="No slots found" description="Generate a schedule for this doctor to view slots here." />}
          />
        )}
      </Card>
    </div>
  );
}

export default SlotsPage;
