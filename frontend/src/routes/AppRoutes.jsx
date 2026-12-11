import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import ClientLayout from '../layouts/ClientLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import ClientPortal from '../pages/client/ClientPortal';
import LoginPage from '../pages/LoginPage';

export default function AppRoutes({
	data,
	dataSource,
	health,
	apiMode,
	setApiMode,
	currentUser,
	onLoginUser,
	onRefresh,
	onResetDemo,
	onCheckHealth,
	notify
}) {
	return (
		<Routes>
			{/* Giao diện Khách hàng (Client) */}
			<Route element={<ClientLayout apiMode={apiMode} setApiMode={setApiMode} currentUser={currentUser} />}>
				<Route
					path="/"
					element={
						<ClientPortal
							deliveries={data.deliveries}
							customers={data.customers}
							dataSource={dataSource}
							apiMode={apiMode}
							onRefresh={onRefresh}
							notify={notify}
						/>
					}
				/>
				<Route
					path="/login"
					element={<LoginPage currentUser={currentUser} onLoginUser={onLoginUser} />}
				/>
			</Route>

			{/* Giao diện Quản trị & Điều phối (Admin) */}
			<Route
				path="/admin"
				element={
					<AdminLayout
						apiMode={apiMode}
						setApiMode={setApiMode}
						onCheckHealth={onCheckHealth}
						currentUser={currentUser}
					/>
				}
			>
				<Route
					index
					element={
						<AdminDashboard
							data={data}
							health={health}
							apiMode={apiMode}
							onRefresh={onRefresh}
							onResetDemo={onResetDemo}
							notify={notify}
						/>
					}
				/>
			</Route>

			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}
