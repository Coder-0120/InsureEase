import axiosClient from './axiosClient';

export const authApi = {
  login: async (credentials) => {
    const { data } = await axiosClient.post('/auth/login', credentials);
    return data;
  },

  register: async (payload) => {
    const { data } = await axiosClient.post('/auth/register', payload);
    return data;
  },

  refreshToken: async (refreshToken) => {
    const { data } = await axiosClient.post('/auth/refresh-token', null, {
      params: { refreshToken }
    });
    return data;
  }
};
