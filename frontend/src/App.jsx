import { useCallback, useEffect, useState } from 'react';
import AppRoutes from './routes/AppRoutes';
import { checkServiceHealth, resetDemoData, SERVICES } from './services/api';
import { assignmentService } from './services/assignmentService';
import { getCurrentUser, loginWithCredentials, logoutMock, registerCustomerAccount } from './services/authService';
import { customerService } from './services/customerService';
import { deliveryService } from './services/deliveryService';
import { driverService } from './services/driverService';
import { paymentService } from './services/paymentService';

export default function App() {
	const [apiMode, setApiMode] = useState(() => localStorage.getItem('a1_jsx_mode') || 'auto');
	const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
	const [dataSource, setDataSource] = useState('demo');
	const [health, setHealth] = useState({});
	const [toast, setToast] = useState({ visible: false, message: '', isError: false });
	const [data, setData] = useState({
		deliveries: [],
		drivers: [],
		assignments: [],
		customers: [],
		payments: []
	});

	const notify = useCallback((message, isError = false) => {
		setToast({ visible: true, message, isError });
		clearTimeout(window.__a1ToastTimer);
		window.__a1ToastTimer = setTimeout(() => {
			setToast((prev) => ({ ...prev, visible: false }));
		}, 3200);
	}, []);

	const refreshAll = useCallback(async () => {
		try {
			const [delRes, drvRes, asgRes, cusRes, payRes] = await Promise.all([
				deliveryService.getAll(apiMode),
				driverService.getAll(apiMode),
				assignmentService.getAll(apiMode),
				customerService.getAll(apiMode),
				paymentService.getAll(apiMode)
			]);
			setData({
				deliveries: Array.isArray(delRes.data) ? delRes.data : [],
				drivers: Array.isArray(drvRes.data) ? drvRes.data : [],
				assignments: Array.isArray(asgRes.data) ? asgRes.data : [],
				customers: Array.isArray(cusRes.data) ? cusRes.data : [],
				payments: Array.isArray(payRes.data) ? payRes.data : []
			});
			setDataSource(delRes.source);
		} catch (err) {
			notify(err.message, true);
		}
	}, [apiMode, notify]);

	const checkHealth = useCallback(async () => {
		const keys = Object.keys(SERVICES);
		const results = await Promise.all(keys.map(async (k) => [k, await checkServiceHealth(k)]));
		setHealth(Object.fromEntries(results));
	}, []);

	useEffect(() => {
		localStorage.setItem('a1_jsx_mode', apiMode);
		refreshAll();
	}, [apiMode, refreshAll]);

	useEffect(() => {
		checkHealth();
	}, [checkHealth]);

	function handleResetDemo() {
		resetDemoData();
		refreshAll();
		notify('Đã khôi phục dữ liệu mẫu');
	}

	function handleLogin(identifier, password) {
		const user = loginWithCredentials(identifier, password);
		setCurrentUser(user);
		notify(`Đăng nhập thành công: ${user.fullName} (${user.role})`);
		return user;
	}

	function handleRegister(payload) {
		const user = registerCustomerAccount(payload);
		setCurrentUser(user);
		notify(`Tạo tài khoản thành công! Chào mừng ${user.fullName}`);
		return user;
	}

	function handleLogout() {
		logoutMock();
		setCurrentUser(null);
		notify('Đã đăng xuất khỏi hệ thống');
	}

	return (
		<>
			<AppRoutes
				data={data}
				dataSource={dataSource}
				health={health}
				apiMode={apiMode}
				setApiMode={setApiMode}
				currentUser={currentUser}
				onLogin={handleLogin}
				onRegister={handleRegister}
				onLogout={handleLogout}
				onRefresh={refreshAll}
				onResetDemo={handleResetDemo}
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
