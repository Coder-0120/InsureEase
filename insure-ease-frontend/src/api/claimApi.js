import axiosClient from './axiosClient';

export const claimApi = {
  getMine: async () => (await axiosClient.get('/claims/my')).data,
  getCompany: async () => (await axiosClient.get('/claims/company')).data,
  getAll: async () => (await axiosClient.get('/claims')).data,
  file: async (payload) => (await axiosClient.post('/claims', payload)).data,
  review: async (id, status, adminRemarks) =>
    (await axiosClient.put(`/claims/${id}/review`, { status, adminRemarks })).data,
  settle: async (id, settlementAmount, remarks) =>
    (await axiosClient.put(`/claims/${id}/settlement`, { settlementAmount, remarks })).data,
  getDocuments: async (id) => (await axiosClient.get(`/claims/${id}/documents`)).data,
  uploadDocument: async (id, file) => {
    const body = new FormData();
    body.append('file', file);
    return (await axiosClient.post(`/claims/${id}/documents`, body, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })).data;
  },
  verifyDocument: async (claimId, documentId, verified) =>
    (await axiosClient.put(`/claims/${claimId}/documents/${documentId}/verification`, { verified })).data,
  downloadDocument: async (claimId, documentId) =>
    (await axiosClient.get(`/claims/${claimId}/documents/${documentId}`, { responseType: 'blob' })).data
};
