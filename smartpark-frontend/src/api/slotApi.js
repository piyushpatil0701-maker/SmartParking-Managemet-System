import client from './axiosClient';

const data = (r) => r.data;

export const slotApi = {
  list: () => client.get('/parking-slots').then(data),
  create: (dto) => client.post('/parking-slots', dto).then(data),
  update: (id, dto) => client.put(`/parking-slots/${id}`, dto).then(data),
  remove: (id) => client.delete(`/parking-slots/${id}`),
  // The backend has no PUT /slots/{id}/block yet, so block/unblock is a full update with a new status.
  setBlocked: (slot, blocked) =>
    client
      .put(`/parking-slots/${slot.id}`, {
        code: slot.code,
        level: slot.level,
        zone: slot.zone,
        slotType: slot.slotType,
        baseRatePerHour: slot.baseRatePerHour,
        status: blocked ? 'BLOCKED' : 'AVAILABLE',
      })
      .then(data),
};
