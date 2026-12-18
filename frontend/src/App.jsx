import { useCallback, useEffect, useRef, useState } from 'react';
import AppRoutes from './routes/AppRoutes';
import { checkServiceHealth, SERVICES } from './services/api';
import { assignmentService } from './services/assignmentService';
import { getCurrentUser, loginWithCredentials, logout, isAdminOrStaff, registerCustomerAccount } from './services/authService';
import { customerService } from './services/customerService';
import { deliveryService } from './services/deliveryService';
import { driverService } from './services/driverService';
import { paymentService } from './services/paymentService';

const EMPTY = { deliveries: [], drivers: [], assignments: [], customers: [], payments: [] };

export default function App() {
	const [currentUser, setCurrentUser] = useState(undefined);
	const requestId = useRef(0);
	const [health, setHealth] = useState({});
	const [toast, setToast] = useState({ visible: false, message: '', isError: false });
	const [data, setData] = useState(EMPTY);

	const notify = useCallback((message, isError = false) => {
		setToast({ visible: true, message, isError });
		clearTimeout(window.__a1ToastTimer);
		window.__a1ToastTimer = setTimeout(() => {
			setToast((prev) => ({ ...prev, visible: false }));
		}, 3200);
	}, []);

	const refreshAll = useCallback(async () => {
		const id = ++requestId.current;
		if (!currentUser) return setData(EMPTY);
		try {
			if (!isAdminOrStaff(currentUser)) {
				const res = await deliveryService.getAll();
				if (id === requestId.current) setData({ ...EMPTY, deliveries: res.data });
				return;
			}
			const [delRes, drvRes, asgRes, cusRes, payRes] = await Promise.all([
				deliveryService.getAll(),
				driverService.getAll(),
				assignmentService.getAll(),
				customerService.getAll(),
				paymentService.getAll()
			]);
			if (id !== requestId.current) return;
			setData({
				deliveries: Array.isArray(delRes.data) ? delRes.data : [],
				drivers: Array.isArray(drvRes.data) ? drvRes.data : [],
				assignments: Array.isArray(asgRes.data) ? asgRes.data : [],
				customers: Array.isArray(cusRes.data) ? cusRes.data : [],
				payments: Array.isArray(payRes.data) ? payRes.data : []
			});
			setHealth(Object.fromEntries(Object.keys(SERVICES).map(k => [k, true])));
		} catch (err) {
			notify(err.message, true);
		}
	}, [currentUser, notify]);

	const checkHealth = useCallback(async () => {
		const keys = Object.keys(SERVICES);
		const results = await Promise.all(keys.map(async (k) => [k, await checkServiceHealth(k)]));
		setHealth(Object.fromEntries(results));
	}, []);

	useEffect(() => {
		let active = true;
		function clear() { setData(EMPTY); setCurrentUser(null); }
		getCurrentUser().then(user => { if (active) setCurrentUser(user); }).catch(err => {
			if (active) { clear(); notify(err.message, true); }
		});
		window.addEventListener('session-expired', clear);
		return () => { active = false; window.removeEventListener('session-expired', clear); };
	}, [notify]);

	useEffect(() => {
		refreshAll();
		const timer = currentUser ? setInterval(() => {
			if (!document.hidden) refreshAll();
		}, 30000) : null;
		return () => { clearInterval(timer); requestId.current++; };
	}, [refreshAll]);

	async function handleLogin(identifier, password) {
		const user = await loginWithCredentials(identifier, password);
		setData(EMPTY);
		setCurrentUser(user);
		notify(`Đăng nhập thành công: ${user.fullName} (${user.role})`);
		return user;
	}

	async function handleRegister(payload) {
		const user = await registerCustomerAccount(payload);
		setData(EMPTY);
		setCurrentUser(user);
		notify(`Tạo tài khoản thành công! Chào mừng ${user.fullName}`);
		return user;
	}

	async function handleLogout() {
		try { await logout(); } catch (err) { notify(err.message, true); return; }
		setData(EMPTY);
		setCurrentUser(null);
		notify('Đã đăng xuất khỏi hệ thống');
	}

	if (currentUser === undefined) return <p role="status">Đang kết nối…</p>;
	return (
		<>
			<AppRoutes
				data={data}
				health={health}
				currentUser={currentUser}
				onLogin={handleLogin}
				onRegister={handleRegister}
				onLogout={handleLogout}
				onRefresh={refreshAll}
				onCheckHealth={async () => {
					await checkHealth();
					notify('Đã kiểm tra trạng thái 5 Java Microservices');
				}}
				notify={notify}
			/>

			<div
				className={`logi-toast ${toast.visible ? 'is-visible' : ''} ${toast.isError ? 'logi-toast--error' : ''}`}
				role="status"
			>
				{toast.message}
			</div>
		</>
	);
}
