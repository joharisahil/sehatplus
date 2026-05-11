import api from '../api/axios';

export const authService = {
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data.data;
  },
  me: async () => {
    const { data } = await api.get('/auth/me');
    return data.data;
  }
};
