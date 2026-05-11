import api from '../api/axios';

export const departmentService = {
  list: async (params) => (await api.get('/departments', { params })).data.data,
  create: async (payload) => (await api.post('/departments', payload)).data.data,
  update: async (departmentId, payload) => (await api.patch(`/departments/${departmentId}`, payload)).data.data,
  remove: async (departmentId) => (await api.delete(`/departments/${departmentId}`)).data.data
};
