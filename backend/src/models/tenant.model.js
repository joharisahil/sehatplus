const mongoose = require('mongoose');

const { SUBSCRIPTION_STATUSES } = require('../constants/enums');
const toJSONPlugin = require('./plugins/to-json.plugin');

const tenantSchema = new mongoose.Schema(
  {
    hospitalName: {
      type: String,
      required: true,
      trim: true
    },
    hospitalPhone: {
      type: String,
      required: true,
      trim: true
    },
    phoneNumberId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true
    },
    accessToken: {
      type: String,
      required: true,
      select: false
    },
    subscriptionStatus: {
      type: String,
      enum: Object.values(SUBSCRIPTION_STATUSES),
      default: SUBSCRIPTION_STATUSES.TRIAL,
      index: true
    },
    subscriptionEndsAt: {
      type: Date,
      default: null
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    disabledAt: {
      type: Date,
      default: null
    },
    disabledReason: {
      type: String,
      trim: true,
      default: ''
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

tenantSchema.plugin(toJSONPlugin);
tenantSchema.index({ isActive: 1, isDeleted: 1, subscriptionStatus: 1 });
tenantSchema.index({ phoneNumberId: 1, isDeleted: 1 });

module.exports = mongoose.model('Tenant', tenantSchema);
