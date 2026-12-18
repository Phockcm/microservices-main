import { apiRequest } from './api';

export const customerService = {
	getAll: () => apiRequest('customer'),
	getById: (id) => apiRequest('customer', { path: `/${id}` }),
	create: (body) => apiRequest('customer', { method: 'POST', body }),
	update: (id, body) => apiRequest('customer', { method: 'PUT', path: `/${id}`, body }),
	remove: (id) => apiRequest('customer', { method: 'DELETE', path: `/${id}` })
};
