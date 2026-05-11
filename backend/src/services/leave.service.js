const { StatusCodes } = require('http-status-codes');

const Leave = require('../models/leave.model');
const Slot = require('../models/slot.model');
const Doctor = require('../models/doctor.model');
const { LEAVE_STATUSES, SLOT_STATUSES } = require('../constants/enums');
const ApiError = require('../utils/api-error');
const { startOfDay, endOfDay } = require('../utils/date-time.util');

class LeaveService {
  async ensureDoctor(tenantId, doctorId) {
    const doctor = await Doctor.findOne({
      _id: doctorId,
      tenantId,
      isActive: true
    });

    if (!doctor) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Doctor not found');
    }

    return doctor;
  }

  async createLeave(tenantId, userId, payload) {
    await this.ensureDoctor(tenantId, payload.doctorId);

    const startDate = startOfDay(new Date(payload.startDate));
    const endDate = endOfDay(new Date(payload.endDate));

    const overlappingBookedSlots = await Slot.countDocuments({
      tenantId,
      doctorId: payload.doctorId,
      startTime: { $gte: startDate, $lte: endDate },
      bookedCount: { $gt: 0 }
    });

    if (overlappingBookedSlots > 0) {
      throw new ApiError(StatusCodes.CONFLICT, 'Cannot apply leave because booked slots already exist');
    }

    const leave = await Leave.create({
      tenantId,
      doctorId: payload.doctorId,
      startDate,
      endDate,
      reason: payload.reason || '',
      createdBy: userId,
      status: LEAVE_STATUSES.SCHEDULED
    });

    await Slot.updateMany(
      {
        tenantId,
        doctorId: payload.doctorId,
        startTime: { $gte: startDate, $lte: endDate },
        bookedCount: 0
      },
      {
        status: SLOT_STATUSES.ON_LEAVE
      }
    );

    return leave;
  }

  async listLeaves(tenantId, query) {
    const filter = { tenantId };

    if (query.doctorId) {
      filter.doctorId = query.doctorId;
    }

    if (query.status) {
      filter.status = query.status;
    }

    return Leave.find(filter)
      .populate('doctorId', 'fullName specialization')
      .populate('createdBy', 'fullName email')
      .sort({ startDate: -1, createdAt: -1 });
  }

  async cancelLeave(tenantId, leaveId) {
    const leave = await Leave.findOne({
      _id: leaveId,
      tenantId,
      status: LEAVE_STATUSES.SCHEDULED
    });

    if (!leave) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Leave not found or already cancelled');
    }

    leave.status = LEAVE_STATUSES.CANCELLED;
    await leave.save();

    await Slot.updateMany(
      {
        tenantId,
        doctorId: leave.doctorId,
        startTime: { $gte: leave.startDate, $lte: leave.endDate },
        bookedCount: 0,
        status: SLOT_STATUSES.ON_LEAVE
      },
      {
        status: SLOT_STATUSES.AVAILABLE
      }
    );

    return leave;
  }
}

module.exports = new LeaveService();
