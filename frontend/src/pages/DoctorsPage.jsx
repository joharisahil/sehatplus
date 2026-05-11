import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';

import EmptyState from '../components/feedback/EmptyState';
import Loader from '../components/feedback/Loader';
import DoctorModal from '../components/forms/DoctorModal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import { useToast } from '../context/ToastContext';
import { departmentService } from '../services/departmentService';
import { doctorService } from '../services/doctorService';
import { currency } from '../utils/formatters';

function DoctorsPage() {
  const { showToast } = useToast();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadDoctors = async () => {
    setLoading(true);
    try {
      const [doctorData, departmentData] = await Promise.all([
        doctorService.list(search ? { search } : {}),
        departmentService.list()
      ]);

      setDoctors(doctorData);
      setDepartments(departmentData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const submitDoctor = async (values) => {
    try {
      setSaving(true);

      if (selectedDoctor) {
        await doctorService.update(selectedDoctor._id || selectedDoctor.id, values);
        showToast({ title: 'Doctor updated', message: 'Doctor details saved successfully.' });
      } else {
        await doctorService.create(values);
        showToast({ title: 'Doctor created', message: 'Doctor added successfully.' });
      }

      setModalOpen(false);
      setSelectedDoctor(null);
      await loadDoctors();
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Save failed',
        message: error.response?.data?.message || 'Unable to save doctor.'
      });
    } finally {
      setSaving(false);
    }
  };

  const removeDoctor = async (doctorId) => {
    try {
      await doctorService.remove(doctorId);
      showToast({ title: 'Doctor deleted', message: 'Doctor removed successfully.' });
      await loadDoctors();
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        message: error.response?.data?.message || 'Unable to delete doctor.'
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctors</h1>
          <p className="mt-1 text-sm text-slate-500">Manage specialists, pricing, and doctor availability records.</p>
        </div>
        <Button onClick={() => { setSelectedDoctor(null); setModalOpen(true); }}>
          <FiPlus className="mr-2" />
          Add Doctor
        </Button>
      </div>

      <Card>
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="md:w-80">
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search doctor or specialization" />
          </div>
          <Button variant="secondary" onClick={loadDoctors}>
            Search
          </Button>
        </div>
      </Card>

      <Card>
        {loading ? (
          <Loader label="Loading doctors..." />
        ) : (
          <Table
            columns={[
              { key: 'fullName', title: 'Doctor' },
              { key: 'department', title: 'Department', render: (row) => row.departmentId?.name || '-' },
              { key: 'specialization', title: 'Specialization' },
              { key: 'consultationFee', title: 'Fee', render: (row) => currency(row.consultationFee) },
              {
                key: 'actions',
                title: 'Actions',
                render: (row) => (
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => { setSelectedDoctor(row); setModalOpen(true); }}>
                      <FiEdit2 />
                    </Button>
                    <Button variant="danger" onClick={() => removeDoctor(row._id || row.id)}>
                      <FiTrash2 />
                    </Button>
                  </div>
                )
              }
            ]}
            rows={doctors}
            emptyState={<EmptyState title="No doctors found" description="Create your first doctor profile to begin scheduling." />}
          />
        )}
      </Card>

      <DoctorModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setSelectedDoctor(null); }}
        onSubmit={submitDoctor}
        doctor={selectedDoctor}
        departments={departments}
        loading={saving}
      />
    </div>
  );
}

export default DoctorsPage;
