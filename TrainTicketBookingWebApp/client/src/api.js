import axios from 'axios';
const client = axios.create({ baseURL: 'http://localhost:3001/api', withCredentials: true });

export const api = {
  login: (username, password) => client.post('/sessions', { username, password }).then(r => r.data),
  me: () => client.get('/sessions/current').then(r => r.data),
  logout: () => client.delete('/sessions/current').then(r => r.data),
  verify2fa: (token) => client.post('/2fa/verify', { token }).then(r => r.data),

  getClasses: () => client.get('/classes').then(r => r.data),
  getSeats: (klass) => client.get(`/classes/${klass}/seats`).then(r => r.data),

  listReservations: () => client.get('/reservations').then(r => r.data),
  createReservation: (klass, seats) => client.post('/reservations', { klass, seats }).then(r => r.data),
  deleteReservation: (id) => client.delete(`/reservations/${id}`).then(r => r.data),
};
