import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';

function DoctorModal({ open, onClose, onSubmit, doctor, departments, loading }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      departmentId: '',
      fullName: '',
      specialization: '',
      qualification: '',
      experienceYears: 0,
      consultationFee: 0,
      isActive: true
    }
  });

  useEffect(() => {
    reset({
      departmentId: doctor?.departmentId?.id || doctor?.departmentId || '',
      fullName: doctor?.fullName || '',
      specialization: doctor?.specialization || '',
      qualification: doctor?.qualification || '',
      experienceYears: doctor?.experienceYears || 0,
      consultationFee: doctor?.consultationFee || 0,
      isActive: doctor?.isActive ?? true
    });
  }, [doctor, reset]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={doctor ? 'Edit Doctor' : 'Add Doctor'}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSubmit(onSubmit)}>
            Save Doctor
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Select
          label="Department"
          error={errors.departmentId?.message}
          options={[
            { value: '', label: 'Select department' },
            ...departments.map((department) => ({ value: department._id || department.id, label: department.name }))
          ]}
          {...register('departmentId', { required: 'Department is required' })}
        />
        <Input label="Doctor Name" error={errors.fullName?.message} {...register('fullName', { required: 'Doctor name is required' })} />
        <Input label="Specialization" {...register('specialization')} />
        <Input label="Qualification" {...register('qualification')} />
        <Input
          label="Experience (Years)"
          type="number"
          error={errors.experienceYears?.message}
          {...register('experienceYears', { valueAsNumber: true })}
        />
        <Input
          label="Consultation Fee"
          type="number"
          error={errors.consultationFee?.message}
          {...register('consultationFee', { valueAsNumber: true })}
        />
      </div>
    </Modal>
  );
}

export default DoctorModal;
