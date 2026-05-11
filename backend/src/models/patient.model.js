const mongoose = require('mongoose');

const toJSONPlugin = require('./plugins/to-json.plugin');
const tenantScopePlugin = require('./plugins/tenant-scope.plugin');

const patientSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
      default: 'prefer_not_to_say'
    },
    dateOfBirth: {
      type: Date,
      default: null
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

patientSchema.plugin(tenantScopePlugin);
patientSchema.plugin(toJSONPlugin);

patientSchema.index({ tenantId: 1, phone: 1 }, { unique: true });

module.exports = mongoose.model('Patient', patientSchema);
