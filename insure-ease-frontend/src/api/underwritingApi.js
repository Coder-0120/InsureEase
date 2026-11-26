import axiosClient from './axiosClient';

export const underwritingApi = {
  getAll: async () => (await axiosClient.get('/underwriting')).data,
  review: async (id, status, remarks) =>
    (await axiosClient.put(`/underwriting/${id}/review`, { status, remarks })).data
};
