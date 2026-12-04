import client from './axiosClient';

const data = (r) => r.data;

export const pricingApi = {
  rules: () => client.get('/pricing-rules').then(data),
  create: (dto) => client.post('/pricing-rules', dto).then(data),
  update: (id, dto) => client.put(`/pricing-rules/${id}`, dto).then(data),
  remove: (id) => client.delete(`/pricing-rules/${id}`),
};
