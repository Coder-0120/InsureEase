import axiosClient from './axiosClient';

export const policyApi = {
  enroll: async (planId) =>
    (await axiosClient.post('/policies/enroll', { planId })).data,
  getMine: async () => (await axiosClient.get('/policies/my')).data,
  getAll: async (status) => (await axiosClient.get('/policies', { params: status ? { status } : {} })).data,
  cancel: async (id) => (await axiosClient.put(`/policies/${id}/cancel`)).data,
  review: async (id, status, adminRemarks) =>
    (await axiosClient.put(`/policies/${id}/review`, { status, adminRemarks })).data
};
