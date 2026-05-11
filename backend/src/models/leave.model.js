const mongoose = require('mongoose');

const { LEAVE_STATUSES } = require('../constants/enums');
const toJSONPlugin = require('./plugins/to-json.plugin');
const tenantScopePlugin = require('./plugins/tenant-scope.plugin');

const leaveSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      index: true
    },
    startDate: {
      type: Date,
      required: true,
      index: true
    },
    endDate: {
      type: Date,
      required: true,
      index: true
    },
    reason: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: Object.values(LEAVE_STATUSES),
      default: LEAVE_STATUSES.SCHEDULED,
      index: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

leaveSchema.plugin(tenantScopePlugin);
leaveSchema.plugin(toJSONPlugin);

leaveSchema.index({ tenantId: 1, doctorId: 1, startDate: 1, endDate: 1, status: 1 });
leaveSchema.index({ tenantId: 1, status: 1, startDate: -1 });

module.exports = mongoose.model('Leave', leaveSchema);
