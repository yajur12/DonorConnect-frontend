// Billing service API client.
// Endpoints go through the API gateway (/api/billing/*) which rewrites
// onto the billing-service at /api/v1/billing/*.

import api from '../../../api/axiosInstance';

const BASE = '/api/billing';

const billingApi = {
  list: ({ page = 0, size = 10, status } = {}) => {
    const params = { page, size };
    if (status) params.status = status;
    return api.get(BASE, { params });
  },

  stats: () => api.get(`${BASE}/stats`),

  getById: (id) => api.get(`${BASE}/${id}`),

  getByIssueId: (issueId) => api.get(`${BASE}/issue/${issueId}`),

  create: (payload) => api.post(BASE, payload),

  updateStatus: (id, status) => api.patch(`${BASE}/${id}/status`, { status }),

  exportJson: ({ from, to, status }) => {
    const params = { from, to };
    if (status) params.status = status;
    return api.get(`${BASE}/export`, { params });
  },

  exportCsv: ({ from, to, status }) => {
    const params = { from, to };
    if (status) params.status = status;
    return api.get(`${BASE}/export.csv`, { params, responseType: 'blob' });
  },

  markExported: ({ from, to }) =>
    api.post(`${BASE}/export/mark`, null, { params: { from, to } }),
};

export default billingApi;
