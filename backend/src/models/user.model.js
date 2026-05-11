const mongoose = require('mongoose');

const { USER_ROLES } = require('../constants/enums');
const toJSONPlugin = require('./plugins/to-json.plugin');

const userSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      default: null,
      index: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.RECEPTIONIST,
      index: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    lastLoginAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

userSchema.plugin(toJSONPlugin);

userSchema.index(
  { tenantId: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: {
      tenantId: { $type: 'objectId' }
    }
  }
);
userSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: {
      role: USER_ROLES.SUPER_ADMIN
    }
  }
);

module.exports = mongoose.model('User', userSchema);
