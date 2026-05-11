const buildRegexFilter = (fields = [], search = '') => {
  if (!search || !search.trim()) {
    return {};
  }

  return {
    $or: fields.map((field) => ({
      [field]: {
        $regex: search.trim(),
        $options: 'i'
      }
    }))
  };
};

module.exports = {
  buildRegexFilter
};
