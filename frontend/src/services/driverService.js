import { apiRequest } from './api';

export const driverService = {
	getAll: (mode = 'auto') => apiRequest('driver', 'drivers', { mode }),
	getById: (id, mode = 'auto') => apiRequest('driver', 'drivers', { path: `/${id}`, mode }),
	create: (body, mode = 'auto') => apiRequest('driver', 'drivers', { method: 'POST', body, mode }),
	update: (id, body, mode = 'auto') => apiRequest('driver', 'drivers', { method: 'PUT', path: `/${id}`, body, mode }),
	remove: (id, mode = 'auto') => apiRequest('driver', 'drivers', { method: 'DELETE', path: `/${id}`, mode })
};
