import { useForm } from 'react-hook-form';

import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';

const recurrenceOptions = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' }
];

function SlotGeneratorForm({ doctors, onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      doctorId: '',
      startDate: '',
      endDate: '',
      startTime: '09:00',
      endTime: '17:00',
      slotDurationMinutes: 15,
      capacity: 1,
      tokenPrefix: 'T',
      isRecurring: false,
      recurrenceDays: []
    }
  });

  const recurring = watch('isRecurring');

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
      <Select
        label="Doctor"
        error={errors.doctorId?.message}
        options={[
          { value: '', label: 'Select doctor' },
          ...doctors.map((doctor) => ({ value: doctor.id, label: doctor.fullName }))
        ]}
        {...register('doctorId', { required: 'Doctor is required' })}
      />
      <Input label="Token Prefix" {...register('tokenPrefix')} />
      <Input label="Start Date" type="date" error={errors.startDate?.message} {...register('startDate', { required: 'Start date is required' })} />
      <Input label="End Date" type="date" error={errors.endDate?.message} {...register('endDate', { required: 'End date is required' })} />
      <Input label="Start Time" type="time" {...register('startTime')} />
      <Input label="End Time" type="time" {...register('endTime')} />
      <Input label="Slot Duration (Minutes)" type="number" {...register('slotDurationMinutes', { valueAsNumber: true })} />
      <Input label="Capacity" type="number" {...register('capacity', { valueAsNumber: true })} />
      <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
        <input type="checkbox" {...register('isRecurring')} />
        <span className="text-sm font-medium text-slate-700">Recurring Slots</span>
      </label>
      {recurring ? (
        <div className="md:col-span-2">
          <span className="mb-2 block text-sm font-medium text-slate-700">Recurring Days</span>
          <div className="flex flex-wrap gap-3">
            {recurrenceOptions.map((option) => (
              <label key={option.value} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <input type="checkbox" value={option.value} {...register('recurrenceDays')} />
                {option.label}
              </label>
            ))}
          </div>
        </div>
      ) : null}
      <div className="md:col-span-2">
        <Button loading={loading} type="submit">
          Generate Slots
        </Button>
      </div>
    </form>
  );
}

export default SlotGeneratorForm;
