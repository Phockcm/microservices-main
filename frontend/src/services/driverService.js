import { apiRequest } from './api';

export const driverService = {
	getAll: () => apiRequest('driver'),
	getById: (id) => apiRequest('driver', { path: `/${id}` }),
	create: (body) => apiRequest('driver', { method: 'POST', body }),
	update: (id, body) => apiRequest('driver', { method: 'PUT', path: `/${id}`, body }),
	remove: (id) => apiRequest('driver', { method: 'DELETE', path: `/${id}` })
};
