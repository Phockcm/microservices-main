import { apiRequest } from './api';

export const paymentService = {
	getAll: (mode = 'auto') => apiRequest('payment', 'payments', { mode }),
	create: (body, mode = 'auto') => apiRequest('payment', 'payments', { method: 'POST', body, mode }),
	update: (id, body, mode = 'auto') => apiRequest('payment', 'payments', { method: 'PUT', path: `/${id}`, body, mode }),
	remove: (id, mode = 'auto') => apiRequest('payment', 'payments', { method: 'DELETE', path: `/${id}`, mode })
};
