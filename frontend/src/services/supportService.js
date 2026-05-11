import { createApiClient } from './http';
import { API } from '../config/api';

const supportApi = createApiClient(API.support);

export async function assignTicket(ticketId, assignedTo) {
  const { data } = await supportApi.put(`/support/${ticketId}/assign`, { assignedTo });
  return data;
}

export async function resolveTicket(ticketId) {
  const { data } = await supportApi.put(`/support/${ticketId}/resolve`);
  return data;
}

export async function resolveNextTicket() {
  const { data } = await supportApi.put('/support/resolve-next');
  return data;
}

export async function addTicketResponse(ticketId, payload) {
  const { data } = await supportApi.post(`/support/${ticketId}/respond`, payload);
  return data;
}
