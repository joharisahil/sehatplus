export const currency = (value = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);

export const dateTime = (value) =>
  value
    ? new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(value))
    : '-';

export const dateOnly = (value) =>
  value
    ? new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium'
      }).format(new Date(value))
    : '-';

export const statusClassMap = {
  confirmed: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  cancelled: 'bg-rose-50 text-rose-700',
  completed: 'bg-sky-50 text-sky-700',
  active: 'bg-emerald-50 text-emerald-700',
  trial: 'bg-blue-50 text-blue-700',
  suspended: 'bg-rose-50 text-rose-700',
  past_due: 'bg-amber-50 text-amber-700'
};

export const normalizeRole = (role) => {
  if (role === 'tenant_admin') {
    return 'admin';
  }

  return role;
};
