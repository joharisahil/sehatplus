const buildTokenLabel = (prefix, number) => {
  const normalizedPrefix = (prefix || 'T').trim().toUpperCase();
  return `${normalizedPrefix}-${String(number).padStart(3, '0')}`;
};

module.exports = {
  buildTokenLabel
};
