import { createApiClient } from './http';
import { API } from '../config/api';

const ticketApi = createApiClient(API.ticket);

export async function getTickets() {
  const { data } = await ticketApi.get('/tickets');
  return data;
}

export async function createTicket(payload) {
  const { data } = await ticketApi.post('/tickets', payload);
  return data;
}

export async function updateTicketPriority(ticketId, priority) {
  const { data } = await ticketApi.put(`/tickets/${ticketId}/priority`, { priority });
  return data;
}
