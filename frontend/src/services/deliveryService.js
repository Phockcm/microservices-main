import { apiRequest } from './api';

export const deliveryService = {
	getAll: (mode = 'auto') => apiRequest('delivery', 'deliveries', { mode }),
	getById: (id, mode = 'auto') => apiRequest('delivery', 'deliveries', { path: `/${id}`, mode }),
	create: (body, mode = 'auto') => apiRequest('delivery', 'deliveries', { method: 'POST', body, mode }),
	update: (id, body, mode = 'auto') => apiRequest('delivery', 'deliveries', { method: 'PUT', path: `/${id}`, body, mode }),
	remove: (id, mode = 'auto') => apiRequest('delivery', 'deliveries', { method: 'DELETE', path: `/${id}`, mode })
};
