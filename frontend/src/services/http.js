import axios from 'axios';
import { getAuthHeaders } from '../auth/authHeaders';

export function createApiClient(baseURL) {
  const client = axios.create({
    baseURL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  client.interceptors.request.use((config) => {
    const auth = getAuthHeaders();
    Object.assign(config.headers, auth);
    return config;
  });

  return client;
}

export function getApiErrorMessage(error, fallback = 'Unexpected error occurred') {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}
