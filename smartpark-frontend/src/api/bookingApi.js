import client from './axiosClient';

const data = (r) => r.data;

export const bookingApi = {
  list: () => client.get('/bookings').then(data),
  create: (dto) => client.post('/bookings', dto).then(data),
  cancel: (id) => client.patch(`/bookings/${id}/cancel`).then(data),
  checkIn: (id) => client.patch(`/bookings/${id}/check-in`).then(data),
  checkOut: (id) => client.patch(`/bookings/${id}/check-out`).then(data),
  // Not in the backend yet (PRD FR-3.5). Expected: PUT /api/bookings/{id}/extend { endTime }
  extend: (id, endTime) => client.put(`/bookings/${id}/extend`, { endTime }).then(data),
};
