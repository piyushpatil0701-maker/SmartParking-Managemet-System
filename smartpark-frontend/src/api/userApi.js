import client from './axiosClient';

const data = (r) => r.data;

export const userApi = {
  list: () => client.get('/users').then(data),
  create: (dto) => client.post('/users', dto).then(data),
};

export const vehicleApi = {
  list: () => client.get('/vehicles').then(data),
  create: (dto) => client.post('/vehicles', dto).then(data),
  remove: (id) => client.delete(`/vehicles/${id}`),
};
