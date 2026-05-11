import api from '../api/axios';

export const slotService = {
  generate: async (payload) => (await api.post('/slots/generate', payload)).data.data,
  doctorSlots: async (doctorId, params) => (await api.get(`/slots/doctor/${doctorId}`, { params })).data.data,
  dateSlots: async (params) => (await api.get('/slots/date', { params })).data.data
};
