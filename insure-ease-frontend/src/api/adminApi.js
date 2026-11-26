import axiosClient from './axiosClient';

export const adminApi = {
  getStats: async () => (await axiosClient.get('/admin/stats')).data,
  getReports: async () => (await axiosClient.get('/admin/reports')).data,
  updateUser: async (id, payload) => (await axiosClient.put(`/users/${id}`, payload)).data
};
