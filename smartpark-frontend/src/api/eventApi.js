import client from './axiosClient';

export const eventApi = {
  byBooking: (id) => client.get(`/event-logs/booking/${id}`).then((r) => r.data),
};
