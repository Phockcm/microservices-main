import { Link, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import ClientLayout from '../layouts/ClientLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import ClientPortal from '../pages/client/ClientPortal';
import LoginPage from '../pages/LoginPage';
import { isAdminOrStaff } from '../services/authService';

function AdminGuard({ currentUser, onLogout, children }) {
	if (!currentUser) {
		return <Navigate to="/login?redirect=/admin" replace />;
	}
	if (!isAdminOrStaff(currentUser)) {
		return (
			<section className="logi-section">
				<div className="shell" style={{ maxWidth: '38rem' }}>
					<div className="panel" style={{ padding: '2rem', textAlign: 'center' }}>
						<span className="badge badge--danger badge--md">403 · KHÔNG ĐỦ QUYỀN TRUY CẬP</span>
						<h1 style={{ fontSize: 'var(--text-h1)', marginTop: '1rem' }}>
							Trang Quản Trị chỉ dành cho Admin / Staff
						</h1>
						<p style={{ color: 'var(--color-ink-3)', marginTop: '0.65rem', lineHeight: 1.6 }}>
							Bạn đang đăng nhập với tài khoản Khách hàng{' '}
							<strong>{currentUser.fullName}</strong> (<code className="mono">{currentUser.role}</code>).
						</p>
						<div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
							<Link to="/" className="button button--primary button--md">
								← Về Cổng Khách Hàng
							</Link>
							<Link
								to="/login?redirect=/admin"
								className="button button--secondary button--md"
								onClick={() => onLogout()}
							>
								Đăng nhập tài khoản Quản trị
							</Link>
						</div>
					</div>
				</div>
			</section>
		);
	}
	return children;
}

export default function AppRoutes({
	data,
	dataSource,
	health,
	apiMode,
	setApiMode,
	currentUser,
	onLogin,
	onRegister,
	onLogout,
	onRefresh,
	onResetDemo,
	onCheckHealth,
	notify
}) {
	return (
		<Routes>
			{/* Giao diện Khách hàng (Client) */}
			<Route element={<ClientLayout currentUser={currentUser} onLogout={onLogout} />}>
				<Route
					path="/"
					element={
						<ClientPortal
							deliveries={data.deliveries}
							customers={data.customers}
							dataSource={dataSource}
							apiMode={apiMode}
							currentUser={currentUser}
							onRefresh={onRefresh}
							notify={notify}
						/>
					}
				/>
				<Route
					path="/login"
					element={
						<LoginPage
							currentUser={currentUser}
							onLogin={onLogin}
							onRegister={onRegister}
							onLogout={onLogout}
						/>
					}
				/>
			</Route>

			{/* Giao diện Quản trị & Điều phối (Admin) — được bảo vệ theo Role */}
			<Route
				path="/admin"
				element={
					<AdminGuard currentUser={currentUser} onLogout={onLogout}>
						<AdminLayout
							apiMode={apiMode}
							setApiMode={setApiMode}
							onCheckHealth={onCheckHealth}
							currentUser={currentUser}
							onLogout={onLogout}
						/>
					</AdminGuard>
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
