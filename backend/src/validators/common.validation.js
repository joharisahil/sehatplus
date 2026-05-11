const validateRequiredFields = (payload, requiredFields = []) => {
  const missingFields = requiredFields.filter((field) => {
    return payload[field] === undefined || payload[field] === null || payload[field] === '';
  });

  return {
    isValid: missingFields.length === 0,
    errors: missingFields.map((field) => ({
      field,
      message: `${field} is required`
    }))
  };
};

module.exports = {
  validateRequiredFields
};
