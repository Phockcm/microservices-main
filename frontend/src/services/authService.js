import { gateway } from './api';

async function auth(path, payload) {
	try {
		const response = payload ? await gateway.post('/auth/' + path, payload) : await gateway.get('/auth/' + path);
		return response.data || null;
	} catch (err) {
		throw new Error(err.response?.data?.message || 'Không thể kết nối dịch vụ tài khoản.');
	}
}

export const getCurrentUser = () => auth('me');
export const loginWithCredentials = (identifier, password) => auth('login', { identifier, password });
export const registerCustomerAccount = payload => auth('register', payload);
export const logout = () => auth('logout', {});
export const isAdminOrStaff = user => ['Admin', 'Staff'].includes(user?.role);
