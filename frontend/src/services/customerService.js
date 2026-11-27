import { apiRequest } from './api';

export const customerService = {
	getAll: (mode = 'auto') => apiRequest('customer', 'customers', { mode }),
	getById: (id, mode = 'auto') => apiRequest('customer', 'customers', { path: `/${id}`, mode }),
	create: (body, mode = 'auto') => apiRequest('customer', 'customers', { method: 'POST', body, mode }),
	update: (id, body, mode = 'auto') => apiRequest('customer', 'customers', { method: 'PUT', path: `/${id}`, body, mode }),
	remove: (id, mode = 'auto') => apiRequest('customer', 'customers', { method: 'DELETE', path: `/${id}`, mode })
};
