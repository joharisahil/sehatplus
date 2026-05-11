import api from '../api/axios';

export const tenantService = {
  list: async (params) => (await api.get('/tenants', { params })).data,
  getById: async (tenantId) => (await api.get(`/tenants/${tenantId}`)).data.data,
  create: async (payload) => (await api.post('/tenants', payload)).data.data,
  enable: async (tenantId) => (await api.patch(`/tenants/${tenantId}/enable`)).data.data,
  disable: async (tenantId, reason) => (await api.patch(`/tenants/${tenantId}/disable`, { reason })).data.data,
  remove: async (tenantId) => (await api.delete(`/tenants/${tenantId}`)).data.data
};
