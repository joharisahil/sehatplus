import api from '../api/axios';

export const leaveService = {
  list: async (params) => (await api.get('/leaves', { params })).data.data,
  create: async (payload) => (await api.post('/leaves', payload)).data.data,
  cancel: async (leaveId) => (await api.patch(`/leaves/${leaveId}/cancel`)).data.data
};
