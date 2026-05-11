const formatDateLabel = (date, locale = 'en-IN', timeZone = 'UTC') => {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    timeZone
  }).format(date);
};

const formatTimeLabel = (date, locale = 'en-IN', timeZone = 'UTC') => {
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone
  }).format(date);
};

const startOfDay = (date) => {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
};

const endOfDay = (date) => {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
};

module.exports = {
  formatDateLabel,
  formatTimeLabel,
  startOfDay,
  endOfDay
};
