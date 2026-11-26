import axiosClient from './axiosClient';

export const renewalApi = {
  getAll: async (corporateClientId) =>
    (await axiosClient.get('/renewals', { params: corporateClientId ? { corporateClientId } : {} })).data,
  request: async (policyId, payload) =>
    (await axiosClient.post(`/policies/${policyId}/renewals`, payload)).data,
  review: async (id, status, remarks) =>
    (await axiosClient.put(`/renewals/${id}/review`, { status, remarks })).data
};
