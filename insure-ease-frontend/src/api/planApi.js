import axiosClient from './axiosClient';

export const planApi = {
  getAllPlans: async (category) => {
    const params = category && category !== 'ALL' ? { category } : {};
    const { data } = await axiosClient.get('/plans', { params });
    return data;
  },
  getAllPlansForAdmin: async () => {
    const { data } = await axiosClient.get('/plans/admin');
    return data;
  },

  getPlanById: async (id) => {
    const { data } = await axiosClient.get(`/plans/${id}`);
    return data;
  },

  createPlan: async (plan) => {
    const { data } = await axiosClient.post('/plans', plan);
    return data;
  },

  updatePlan: async (id, plan) => {
    const { data } = await axiosClient.put(`/plans/${id}`, plan);
    return data;
  },

  deactivatePlan: async (id) => {
    const { data } = await axiosClient.delete(`/plans/${id}`);
    return data;
  },
  activatePlan: async (id) => {
    const { data } = await axiosClient.put(`/plans/${id}/activate`);
    return data;
  }
};
