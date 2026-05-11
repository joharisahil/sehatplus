const mongoose = require('mongoose');

const { SLOT_STATUSES } = require('../constants/enums');
const toJSONPlugin = require('./plugins/to-json.plugin');
const tenantScopePlugin = require('./plugins/tenant-scope.plugin');

const slotSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      index: true
    },
    startTime: {
      type: Date,
      required: true,
      index: true
    },
    endTime: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: Object.values(SLOT_STATUSES),
      default: SLOT_STATUSES.AVAILABLE,
      index: true
    },
    capacity: {
      type: Number,
      min: 1,
      default: 1
    },
    bookedCount: {
      type: Number,
      min: 0,
      default: 0
    },
    tokenPrefix: {
      type: String,
      trim: true,
      default: ''
    },
    tokenStartNumber: {
      type: Number,
      min: 1,
      default: 1
    },
    isRecurring: {
      type: Boolean,
      default: false
    },
    recurrenceGroupId: {
      type: String,
      trim: true,
      default: null
    },
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

slotSchema.plugin(tenantScopePlugin);
slotSchema.plugin(toJSONPlugin);

slotSchema.index({ tenantId: 1, doctorId: 1, startTime: 1 }, { unique: true });

module.exports = mongoose.model('Slot', slotSchema);
