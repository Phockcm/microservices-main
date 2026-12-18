import { apiRequest } from './api';

export const paymentService = {
	getAll: () => apiRequest('payment'),
	create: (body) => apiRequest('payment', { method: 'POST', body }),
	update: (id, body) => apiRequest('payment', { method: 'PUT', path: `/${id}`, body }),
	remove: (id) => apiRequest('payment', { method: 'DELETE', path: `/${id}` })
};
