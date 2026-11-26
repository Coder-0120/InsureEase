import axiosClient from './axiosClient';

const data = async (request) => (await request).data;

export const corporateApi = {
  getAll: () => data(axiosClient.get('/corporate-clients')),
  getMine: () => data(axiosClient.get('/corporate-clients/my')),
  getById: (id) => data(axiosClient.get(`/corporate-clients/${id}`)),
  create: (client) => data(axiosClient.post('/corporate-clients', client)),
  update: (id, client) => data(axiosClient.put(`/corporate-clients/${id}`, client)),
  updateStatus: (id, status) => data(axiosClient.put(`/corporate-clients/${id}/status`, { status })),
  assignContact: (id, userId) => data(axiosClient.put(`/corporate-clients/${id}/contacts/${userId}`)),
  getEmployees: (id) => data(axiosClient.get(`/corporate-clients/${id}/employees`)),
  createEmployee: (id, employee) => data(axiosClient.post(`/corporate-clients/${id}/employees`, employee)),
  updateEmployeeStatus: (id, employeeId, status) =>
    data(axiosClient.put(`/corporate-clients/${id}/employees/${employeeId}/status`, { status })),
  getPolicies: (id) => data(axiosClient.get(`/corporate-clients/${id}/policies`)),
  submitUnderwriting: (id, application) =>
    data(axiosClient.post(`/corporate-clients/${id}/underwriting`, application)),
  getCompanyApplications: (id) => data(axiosClient.get(`/corporate-clients/${id}/underwriting`)),
  enrollEmployees: (id, policyId, employeeIds) =>
    data(axiosClient.post(`/corporate-clients/${id}/policies/${policyId}/enrollments`, { employeeIds })),
  getEnrollments: (id) => data(axiosClient.get(`/corporate-clients/${id}/enrollments`)),
  getMyEnrollments: () => data(axiosClient.get('/enrollments/my'))
};
