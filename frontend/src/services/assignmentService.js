import { apiRequest } from './api';

export const assignmentService = {
	getAll: (mode = 'auto') => apiRequest('assignment', 'assignments', { mode }),
	create: (body, mode = 'auto') => apiRequest('assignment', 'assignments', { method: 'POST', body, mode }),
	complete: (id, note = '', mode = 'auto') =>
		apiRequest('assignment', 'assignments', { method: 'PATCH', path: `/${id}/complete`, body: { note }, mode }),
	update: (id, body, mode = 'auto') => apiRequest('assignment', 'assignments', { method: 'PUT', path: `/${id}`, body, mode }),
	remove: (id, mode = 'auto') => apiRequest('assignment', 'assignments', { method: 'DELETE', path: `/${id}`, mode })
};
