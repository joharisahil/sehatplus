const tenantScopePlugin = (schema, options = {}) => {
  if (options.exclude) {
    return;
  }

  schema.add({
    tenantId: {
      type: schema.base.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true
    }
  });
};

module.exports = tenantScopePlugin;
