import { createApiClient } from './http';
import { API } from '../config/api';

const notificationApi = createApiClient(API.notification);

export async function getNotifications() {
  const { data } = await notificationApi.get('/notifications');
  return data;
}

/**
 * Role-filtered notifications (server-side).
 */
export async function getNotificationsForViewer({
  viewerRole,
  viewerUserId,
  viewerEmail,
}) {
  const { data } = await notificationApi.get('/notifications', {
    params: {
      viewerRole,
      viewerUserId,
      viewerEmail,
    },
  });
  return data;
}
