import api from '../api/axios';

export const dashboardService = {
  getOverview: async () => (await api.get('/dashboard/overview')).data.data,
  getTodayAppointments: async (params) => (await api.get('/dashboard/appointments/today', { params })).data,
  getUpcomingAppointments: async (params) => (await api.get('/dashboard/appointments/upcoming', { params })).data,
  getPastAppointments: async (params) => (await api.get('/dashboard/appointments/past', { params })).data,
  getAppointmentStats: async () => (await api.get('/dashboard/statistics/appointments')).data.data,
  getRevenueStats: async (params) => (await api.get('/dashboard/statistics/revenue', { params })).data.data,
  searchPatients: async (params) => (await api.get('/dashboard/search/patients', { params })).data.data,
  searchDoctors: async (params) => (await api.get('/dashboard/search/doctors', { params })).data.data
};
