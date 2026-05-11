const mongoose = require('mongoose');

const { APPOINTMENT_STATUSES } = require('../constants/enums');
const toJSONPlugin = require('./plugins/to-json.plugin');
const tenantScopePlugin = require('./plugins/tenant-scope.plugin');

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      index: true
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
      index: true
    },
    slotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Slot',
      required: true,
      index: true
    },
    appointmentDate: {
      type: Date,
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: Object.values(APPOINTMENT_STATUSES),
      default: APPOINTMENT_STATUSES.PENDING,
      index: true
    },
    source: {
      type: String,
      enum: ['dashboard', 'whatsapp', 'system'],
      default: 'whatsapp'
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    tokenNumber: {
      type: Number,
      min: 1,
      required: true
    },
    tokenLabel: {
      type: String,
      trim: true,
      required: true
    },
    consultationFee: {
      type: Number,
      min: 0,
      default: 0
    },
    cancelledAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

appointmentSchema.plugin(tenantScopePlugin);
appointmentSchema.plugin(toJSONPlugin);

appointmentSchema.index({ tenantId: 1, patientId: 1, appointmentDate: 1 });
appointmentSchema.index({ tenantId: 1, doctorId: 1, appointmentDate: 1 });
appointmentSchema.index({ tenantId: 1, slotId: 1, tokenNumber: 1 }, { unique: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
