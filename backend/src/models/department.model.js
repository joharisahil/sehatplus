const mongoose = require('mongoose');

const toJSONPlugin = require('./plugins/to-json.plugin');
const tenantScopePlugin = require('./plugins/tenant-scope.plugin');

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

departmentSchema.plugin(tenantScopePlugin);
departmentSchema.plugin(toJSONPlugin);

departmentSchema.index({ tenantId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Department', departmentSchema);
