import client from './client';

const get = (url, params) => client.get(url, { params }).then((r) => r.data);
const post = (url, body) => client.post(url, body).then((r) => r.data);
const put = (url, body) => client.put(url, body).then((r) => r.data);
const patch = (url, body) => client.patch(url, body).then((r) => r.data);

export const authApi = {
  login: (body) => post('/auth/login', body),
  me: () => get('/auth/me'),
};

export const storesApi = {
  list: (params) => get('/stores', params),
  get: (id) => get(`/stores/${id}`),
  create: (body) => post('/stores', body),
  update: (id, body) => put(`/stores/${id}`, body),
  assignManager: (id, managerId) => patch(`/stores/${id}/manager`, { managerId }),
};

export const equipmentApi = {
  list: (params) => get('/equipment', params),
  get: (id) => get(`/equipment/${id}`),
  create: (body) => post('/equipment', body),
  update: (id, body) => put(`/equipment/${id}`, body),
};

export const usersApi = {
  list: (params) => get('/users', params),
  create: (body) => post('/users', body),
};

export const reservationsApi = {
  list: (params) => get('/reservations', params),
  get: (id) => get(`/reservations/${id}`),
  create: (body) => post('/reservations', body),
  cancel: (id) => patch(`/reservations/${id}/cancel`),
  handover: (id) => patch(`/reservations/${id}/handover`),
  giveBack: (id, body) => patch(`/reservations/${id}/return`, body),
};

export const statsApi = { get: () => get('/stats') };
