import client from './axiosClient';

// Not in the backend yet (PRD FR-6.3). Expected: GET /api/reports/export?format=csv|xlsx
// Binary downloads need responseType 'blob' (PRD, common pitfalls).
export const reportApi = {
  export: (format, params) =>
    client.get('/reports/export', { params: { format, ...params }, responseType: 'blob' }).then((r) => r.data),
};
