const mongoose = require('mongoose');

const toJSONPlugin = require('./plugins/to-json.plugin');
const tenantScopePlugin = require('./plugins/tenant-scope.plugin');

const doctorSchema = new mongoose.Schema(
  {
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
      index: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    specialization: {
      type: String,
      trim: true,
      default: ''
    },
    qualification: {
      type: String,
      trim: true,
      default: ''
    },
    experienceYears: {
      type: Number,
      min: 0,
      default: 0
    },
    consultationFee: {
      type: Number,
      min: 0,
      default: 0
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

doctorSchema.plugin(tenantScopePlugin);
doctorSchema.plugin(toJSONPlugin);

doctorSchema.index({ tenantId: 1, departmentId: 1 });
doctorSchema.index({ tenantId: 1, fullName: 1 });

module.exports = mongoose.model('Doctor', doctorSchema);
