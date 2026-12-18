import axios from 'axios';

export const gateway = axios.create({
	baseURL: import.meta.env.VITE_API_URL || '/api',
	timeout: 10000
});

export const SERVICES = {
	driver: { key: 'driver', name: 'driver-service', label: 'Driver :8081 (MySQL)', client: gateway, endpoint: '/drivers' },
	delivery: { key: 'delivery', name: 'delivery-service', label: 'Delivery :8082 (MySQL)', client: gateway, endpoint: '/deliveries' },
	assignment: { key: 'assignment', name: 'assignment-service', label: 'Assignment :8083', client: gateway, endpoint: '/assignments' },
	customer: { key: 'customer', name: 'customer-service', label: 'Customer :8084', client: gateway, endpoint: '/customers' },
	payment: { key: 'payment', name: 'payment-service', label: 'Payment :8085', client: gateway, endpoint: '/payments' }
};

export function formatVND(amount) {
	return `${new Intl.NumberFormat('vi-VN').format(Number(amount) || 0)} đ`;
}

export function calcShippingFee(weightKg, serviceType, distanceKm = 10) {
	const w = Math.max(0.5, Number(weightKg) || 0.5);
	const d = Math.max(1, Number(distanceKm) || 10);
	const base = serviceType === 'EXPRESS' ? 30000 : 18000;
	const weightFee = w > 1 ? Math.ceil(w - 1) * 5000 : 0;
	const distFee = d > 10 ? Math.ceil((d - 10) / 5) * 4000 : 0;
	return base + weightFee + distFee;
}

export async function checkServiceHealth(serviceKey) {
	const svc = SERVICES[serviceKey];
	if (!svc) return false;
	try {
		await svc.client.get(svc.endpoint, { timeout: 1500 });
		return true;
	} catch (_) {
		return false;
	}
}

export async function apiRequest(serviceKey, { method = 'GET', path = '', body } = {}) {
	const svc = SERVICES[serviceKey];
	try {
		const res = await gateway.request({ url: svc.endpoint + path, method, data: body });
		return { data: res.data };
	} catch (err) {
		const data = err.response?.data;
		const fields = Object.values(data?.errors || {}).join('. ');
		if (err.response?.status === 401) window.dispatchEvent(new Event('session-expired'));
		throw new Error(fields || data?.message || 'Chưa kết nối được dịch vụ. Vui lòng thử lại.');
	}
}
