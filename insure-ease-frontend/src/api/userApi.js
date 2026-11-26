import axiosClient from './axiosClient';

export const userApi = {
  getCurrentUser: async () => {
    const { data } = await axiosClient.get('/users/me');
    return data;
  },

  getUserById: async (id) => {
    const { data } = await axiosClient.get(`/users/${id}`);
    return data;
  },

  getAllUsers: async () => {
    const { data } = await axiosClient.get('/users');
    return data;
  }
};
