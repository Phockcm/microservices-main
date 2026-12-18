import { apiRequest } from './api';

export const assignmentService = {
	getAll: () => apiRequest('assignment'),
	create: (body) => apiRequest('assignment', { method: 'POST', body }),
	complete: (id, note = '') =>
		apiRequest('assignment', { method: 'PATCH', path: `/${id}/complete`, body: { note } }),
	update: (id, body) => apiRequest('assignment', { method: 'PUT', path: `/${id}`, body }),
	remove: (id) => apiRequest('assignment', { method: 'DELETE', path: `/${id}` })
};
