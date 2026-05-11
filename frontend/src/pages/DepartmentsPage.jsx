import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';

import EmptyState from '../components/feedback/EmptyState';
import Loader from '../components/feedback/Loader';
import DepartmentModal from '../components/forms/DepartmentModal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import { useToast } from '../context/ToastContext';
import { departmentService } from '../services/departmentService';

function DepartmentsPage() {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const data = await departmentService.list();
      setDepartments(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const submitDepartment = async (values) => {
    try {
      setSaving(true);

      if (selectedDepartment) {
        await departmentService.update(selectedDepartment._id || selectedDepartment.id, values);
        showToast({ title: 'Department updated', message: 'Department saved successfully.' });
      } else {
        await departmentService.create(values);
        showToast({ title: 'Department created', message: 'Department added successfully.' });
      }

      setModalOpen(false);
      setSelectedDepartment(null);
      await loadDepartments();
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Save failed',
        message: error.response?.data?.message || 'Unable to save department.'
      });
    } finally {
      setSaving(false);
    }
  };

  const removeDepartment = async (departmentId) => {
    try {
      await departmentService.remove(departmentId);
      showToast({ title: 'Department deleted', message: 'Department removed successfully.' });
      await loadDepartments();
    } catch (error) {
      showToast({
        variant: 'error',
        title: 'Delete failed',
        message: error.response?.data?.message || 'Unable to delete department.'
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Departments</h1>
          <p className="mt-1 text-sm text-slate-500">Organize specialists by department for faster scheduling.</p>
        </div>
        <Button onClick={() => { setSelectedDepartment(null); setModalOpen(true); }}>
          <FiPlus className="mr-2" />
          Add Department
        </Button>
      </div>

      <Card>
        {loading ? (
          <Loader label="Loading departments..." />
        ) : (
          <Table
            columns={[
              { key: 'name', title: 'Name' },
              { key: 'description', title: 'Description' },
              {
                key: 'actions',
                title: 'Actions',
                render: (row) => (
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => { setSelectedDepartment(row); setModalOpen(true); }}>
                      <FiEdit2 />
                    </Button>
                    <Button variant="danger" onClick={() => removeDepartment(row._id || row.id)}>
                      <FiTrash2 />
                    </Button>
                  </div>
                )
              }
            ]}
            rows={departments}
            emptyState={<EmptyState title="No departments yet" description="Create departments to group doctors and simplify booking." />}
          />
        )}
      </Card>

      <DepartmentModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setSelectedDepartment(null); }}
        onSubmit={submitDepartment}
        department={selectedDepartment}
        loading={saving}
      />
    </div>
  );
}

export default DepartmentsPage;
