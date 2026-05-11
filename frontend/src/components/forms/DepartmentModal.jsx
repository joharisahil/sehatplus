import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';

function DepartmentModal({ open, onClose, onSubmit, department, loading }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: '',
      description: ''
    }
  });

  useEffect(() => {
    reset({
      name: department?.name || '',
      description: department?.description || ''
    });
  }, [department, reset]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={department ? 'Edit Department' : 'Add Department'}
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSubmit(onSubmit)}>
            Save Department
          </Button>
        </div>
      }
    >
      <div className="grid gap-4">
        <Input label="Department Name" error={errors.name?.message} {...register('name', { required: 'Department name is required' })} />
        <Input label="Description" {...register('description')} />
      </div>
    </Modal>
  );
}

export default DepartmentModal;
