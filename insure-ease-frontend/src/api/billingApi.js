import axiosClient from './axiosClient';

export const billingApi = {
  createInvoice: async (payload) => (await axiosClient.post('/invoices', payload)).data,
  getAllInvoices: async () => (await axiosClient.get('/invoices')).data,
  getGroupPolicies: async () => (await axiosClient.get('/invoices/policies')).data,
  getMyInvoices: async () => (await axiosClient.get('/invoices/my')).data,
  recordPayment: async (payload) => (await axiosClient.post('/invoices/payments', payload)).data,
  getPayments: async () => (await axiosClient.get('/invoices/payments')).data,
  getMyPayments: async () => (await axiosClient.get('/invoices/payments/my')).data
};
