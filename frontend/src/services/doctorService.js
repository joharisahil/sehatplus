import api from '../api/axios';

export const doctorService = {
  list: async (params) => (await api.get('/doctors', { params })).data.data,
  create: async (payload) => (await api.post('/doctors', payload)).data.data,
  update: async (doctorId, payload) => (await api.patch(`/doctors/${doctorId}`, payload)).data.data,
  remove: async (doctorId) => (await api.delete(`/doctors/${doctorId}`)).data.data
};
