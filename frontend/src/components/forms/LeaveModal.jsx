import { useForm } from 'react-hook-form';

import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';

function LeaveModal({ open, onClose, onSubmit, doctors, loading }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      doctorId: '',
      startDate: '',
      endDate: '',
      reason: ''
    }
  });

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Mark Doctor Leave"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSubmit(onSubmit)}>
            Save Leave
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Select
          label="Doctor"
          error={errors.doctorId?.message}
          options={[
            { value: '', label: 'Select doctor' },
            ...doctors.map((doctor) => ({ value: doctor.id, label: doctor.fullName }))
          ]}
          {...register('doctorId', { required: 'Doctor is required' })}
        />
        <Input label="Reason" {...register('reason')} />
        <Input label="Start Date" type="date" error={errors.startDate?.message} {...register('startDate', { required: 'Start date is required' })} />
        <Input label="End Date" type="date" error={errors.endDate?.message} {...register('endDate', { required: 'End date is required' })} />
      </div>
    </Modal>
  );
}

export default LeaveModal;
