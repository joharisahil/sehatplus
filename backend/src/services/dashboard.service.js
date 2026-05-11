const {
  APPOINTMENT_STATUSES
} = require('../constants/enums');
const dashboardRepository = require('../repositories/dashboard.repository');
const { endOfDay, startOfDay } = require('../utils/date-time.util');
const { getPagination, buildPaginationMeta } = require('../utils/pagination.util');

class DashboardService {
  applyAppointmentFilters(query, filter) {
    if (query.doctorId) {
      filter.doctorId = query.doctorId;
    }

    if (query.patientId) {
      filter.patientId = query.patientId;
    }

    if (query.departmentId) {
      filter.departmentId = query.departmentId;
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.dateFrom || query.dateTo) {
      filter.appointmentDate = {
        ...(filter.appointmentDate || {}),
        ...(query.dateFrom ? { $gte: startOfDay(new Date(query.dateFrom)) } : {}),
        ...(query.dateTo ? { $lte: endOfDay(new Date(query.dateTo)) } : {})
      };
    }
  }

  async getTodayAppointments(tenantId, query) {
    const { page, limit, skip } = getPagination(query);
    const filter = {
      appointmentDate: {
        $gte: startOfDay(new Date()),
        $lte: endOfDay(new Date())
      }
    };

    this.applyAppointmentFilters(query, filter);

    const [items, total] = await Promise.all([
      dashboardRepository.findAppointments(tenantId, filter, { skip, limit }),
      dashboardRepository.countAppointments(tenantId, filter)
    ]);

    return {
      items,
      meta: buildPaginationMeta({ page, limit, total })
    };
  }

  async getUpcomingAppointments(tenantId, query) {
    const { page, limit, skip } = getPagination(query);
    const filter = {
      appointmentDate: { $gt: endOfDay(new Date()) },
      status: { $in: [APPOINTMENT_STATUSES.PENDING, APPOINTMENT_STATUSES.CONFIRMED] }
    };

    this.applyAppointmentFilters(query, filter);

    const [items, total] = await Promise.all([
      dashboardRepository.findAppointments(tenantId, filter, { skip, limit }),
      dashboardRepository.countAppointments(tenantId, filter)
    ]);

    return {
      items,
      meta: buildPaginationMeta({ page, limit, total })
    };
  }

  async getPastAppointments(tenantId, query) {
    const { page, limit, skip } = getPagination(query);
    const filter = {
      $or: [
        { appointmentDate: { $lt: startOfDay(new Date()) } },
        { status: { $in: [APPOINTMENT_STATUSES.CANCELLED, APPOINTMENT_STATUSES.COMPLETED, APPOINTMENT_STATUSES.NO_SHOW] } }
      ]
    };

    this.applyAppointmentFilters(query, filter);

    const [items, total] = await Promise.all([
      dashboardRepository.findAppointments(tenantId, filter, {
        skip,
        limit,
        sort: { appointmentDate: -1, createdAt: -1 }
      }),
      dashboardRepository.countAppointments(tenantId, filter)
    ]);

    return {
      items,
      meta: buildPaginationMeta({ page, limit, total })
    };
  }

  async getAppointmentStatistics(tenantId) {
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());

    const [summary] = await dashboardRepository.aggregateAppointments([
      {
        $match: {
          tenantId
        }
      },
      {
        $group: {
          _id: null,
          totalAppointments: { $sum: 1 },
          confirmedAppointments: {
            $sum: {
              $cond: [{ $eq: ['$status', APPOINTMENT_STATUSES.CONFIRMED] }, 1, 0]
            }
          },
          pendingAppointments: {
            $sum: {
              $cond: [{ $eq: ['$status', APPOINTMENT_STATUSES.PENDING] }, 1, 0]
            }
          },
          cancelledAppointments: {
            $sum: {
              $cond: [{ $eq: ['$status', APPOINTMENT_STATUSES.CANCELLED] }, 1, 0]
            }
          },
          completedAppointments: {
            $sum: {
              $cond: [{ $eq: ['$status', APPOINTMENT_STATUSES.COMPLETED] }, 1, 0]
            }
          }
        }
      }
    ]);

    const todayCount = await dashboardRepository.countAppointments(tenantId, {
      appointmentDate: {
        $gte: todayStart,
        $lte: todayEnd
      }
    });

    return {
      totalAppointments: summary?.totalAppointments || 0,
      confirmedAppointments: summary?.confirmedAppointments || 0,
      pendingAppointments: summary?.pendingAppointments || 0,
      cancelledAppointments: summary?.cancelledAppointments || 0,
      completedAppointments: summary?.completedAppointments || 0,
      todayAppointments: todayCount
    };
  }

  async getRevenueStatistics(tenantId, query) {
    const fromDate = query.fromDate ? startOfDay(new Date(query.fromDate)) : startOfDay(new Date(new Date().setDate(1)));
    const toDate = query.toDate ? endOfDay(new Date(query.toDate)) : endOfDay(new Date());

    const [summary] = await dashboardRepository.aggregateAppointments([
      {
        $match: {
          tenantId,
          appointmentDate: {
            $gte: fromDate,
            $lte: toDate
          },
          status: {
            $in: [APPOINTMENT_STATUSES.CONFIRMED, APPOINTMENT_STATUSES.COMPLETED]
          }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$consultationFee' },
          appointmentsCount: { $sum: 1 },
          averageRevenuePerAppointment: { $avg: '$consultationFee' }
        }
      }
    ]);

    const groupedByDoctor = await dashboardRepository.aggregateAppointments([
      {
        $match: {
          tenantId,
          appointmentDate: {
            $gte: fromDate,
            $lte: toDate
          },
          status: {
            $in: [APPOINTMENT_STATUSES.CONFIRMED, APPOINTMENT_STATUSES.COMPLETED]
          }
        }
      },
      {
        $group: {
          _id: '$doctorId',
          revenue: { $sum: '$consultationFee' },
          count: { $sum: 1 }
        }
      }
    ]);

    return {
      fromDate,
      toDate,
      totalRevenue: summary?.totalRevenue || 0,
      appointmentsCount: summary?.appointmentsCount || 0,
      averageRevenuePerAppointment: summary?.averageRevenuePerAppointment || 0,
      revenueByDoctor: groupedByDoctor
    };
  }

  async searchPatients(tenantId, query) {
    return dashboardRepository.searchPatients(
      tenantId,
      query.q,
      Math.min(Math.max(Number(query.limit) || 20, 1), 100)
    );
  }

  async searchDoctors(tenantId, query) {
    return dashboardRepository.searchDoctors(
      tenantId,
      query.q,
      Math.min(Math.max(Number(query.limit) || 20, 1), 100)
    );
  }

  async getOverview(tenantId) {
    const [
      appointmentStats,
      patientsCount,
      activeDoctorsCount,
      activeDepartmentsCount
    ] = await Promise.all([
      this.getAppointmentStatistics(tenantId),
      dashboardRepository.countPatients(tenantId),
      dashboardRepository.countDoctors(tenantId, { isActive: true }),
      dashboardRepository.countDepartments(tenantId, { isActive: true })
    ]);

    return {
      ...appointmentStats,
      patientsCount,
      activeDoctorsCount,
      activeDepartmentsCount
    };
  }
}

module.exports = new DashboardService();
