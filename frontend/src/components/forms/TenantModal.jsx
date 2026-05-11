import { useForm } from 'react-hook-form';

import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';

function TenantModal({ open, onClose, onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      hospitalName: '',
      hospitalPhone: '',
      phoneNumberId: '',
      accessToken: '',
      timezone: 'Asia/Kolkata',
      subscriptionStatus: 'trial',
      adminFullName: '',
      adminEmail: '',
      adminPassword: ''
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
      title="Register Tenant"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSubmit(onSubmit)}>
            Create Tenant
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Hospital Name" error={errors.hospitalName?.message} {...register('hospitalName', { required: 'Hospital name is required' })} />
        <Input label="Hospital Phone" error={errors.hospitalPhone?.message} {...register('hospitalPhone', { required: 'Hospital phone is required' })} />
        <Input label="WhatsApp Phone Number ID" error={errors.phoneNumberId?.message} {...register('phoneNumberId', { required: 'Phone number ID is required' })} />
        <Input label="Access Token" error={errors.accessToken?.message} {...register('accessToken', { required: 'Access token is required' })} />
        <Input label="Timezone" {...register('timezone')} />
        <Select
          label="Subscription"
          options={[
            { value: 'trial', label: 'Trial' },
            { value: 'active', label: 'Active' },
            { value: 'past_due', label: 'Past Due' },
            { value: 'suspended', label: 'Suspended' }
          ]}
          {...register('subscriptionStatus')}
        />
        <Input label="Admin Name" error={errors.adminFullName?.message} {...register('adminFullName', { required: 'Admin name is required' })} />
        <Input label="Admin Email" error={errors.adminEmail?.message} {...register('adminEmail', { required: 'Admin email is required' })} />
        <div className="md:col-span-2">
          <Input label="Admin Password" type="password" error={errors.adminPassword?.message} {...register('adminPassword', { required: 'Admin password is required' })} />
        </div>
      </div>
    </Modal>
  );
}

export default TenantModal;
