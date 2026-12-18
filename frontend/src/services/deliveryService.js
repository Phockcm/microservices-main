import { apiRequest } from './api';

export const deliveryService = {
	getAll: () => apiRequest('delivery'),
	getById: (id) => apiRequest('delivery', { path: `/${id}` }),
	create: (body) => apiRequest('delivery', { method: 'POST', body }),
	update: (id, body) => apiRequest('delivery', { method: 'PUT', path: `/${id}`, body }),
	remove: (id) => apiRequest('delivery', { method: 'DELETE', path: `/${id}` })
};
