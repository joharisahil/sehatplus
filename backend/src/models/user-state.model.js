const mongoose = require('mongoose');

const { USER_STATE_TYPES } = require('../constants/enums');
const toJSONPlugin = require('./plugins/to-json.plugin');
const tenantScopePlugin = require('./plugins/tenant-scope.plugin');

const userStateSchema = new mongoose.Schema(
  {
    channelUserId: {
      type: String,
      required: true,
      trim: true
    },
    stateType: {
      type: String,
      enum: Object.values(USER_STATE_TYPES),
      default: USER_STATE_TYPES.WHATSAPP_BOOKING_FLOW
    },
    currentStep: {
      type: String,
      trim: true,
      default: 'start'
    },
    sessionStartedAt: {
      type: Date,
      default: Date.now
    },
    lastInteractionAt: {
      type: Date,
      default: Date.now
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    expiresAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

userStateSchema.plugin(tenantScopePlugin);
userStateSchema.plugin(toJSONPlugin);

userStateSchema.index({ tenantId: 1, channelUserId: 1, stateType: 1 }, { unique: true });
userStateSchema.index({ expiresAt: 1 });
userStateSchema.index({ tenantId: 1, lastInteractionAt: -1 });

module.exports = mongoose.model('UserState', userStateSchema);
