import api from '../api/axios';

export const appointmentService = {
  listUpcoming: async (params) => (await api.get('/appointments/upcoming', { params })).data,
  listPast: async (params) => (await api.get('/appointments/past', { params })).data,
  create: async (payload) => (await api.post('/appointments', payload)).data.data,
  cancel: async (appointmentId) => (await api.patch(`/appointments/${appointmentId}/cancel`)).data.data
};
