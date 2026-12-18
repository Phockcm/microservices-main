import { Link, Outlet, useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

export default function AdminLayout({ apiMode, setApiMode, onCheckHealth, currentUser, onLogout }) {
	const navigate = useNavigate();

	return (
		<div className="page portal-admin" id="top">
			<header className="site-header site-header--admin">
				<nav className="site-header__inner" aria-label="Điều hướng Quản trị">
					<div className="site-header__bar">
						<Link to="/admin" className="portal-brand">
							<span className="logo">
								<span className="logo__mark" aria-hidden="true">A1</span>
								<span className="logo__name" style={{ color: '#fff' }}>Dispatch Center</span>
							</span>
							<span className="portal-tag portal-tag--admin">ADMIN CONSOLE</span>
						</Link>

						<div className="header-tools">
							<ThemeToggle />
							<span
								className="badge badge--outline-light badge--md"
								title={`Tài khoản: ${currentUser?.username}`}
							>
								{currentUser?.role}: {currentUser?.fullName}
							</span>
							<select
								aria-label="Chế độ kết nối API"
								className="input-inline mono"
								style={{
									background: 'rgba(15, 23, 42, 0.7)',
									color: '#e2e8f0',
									borderColor: 'rgba(56, 189, 248, 0.28)'
								}}
								value={apiMode}
								onChange={(e) => setApiMode(e.target.value)}
							>
								<option value="auto">API: Auto (Live → Demo)</option>
								<option value="live">API: Live Java</option>
								<option value="demo">API: Demo Local</option>
							</select>
							<button
								type="button"
								className="button button--outline-light button--sm"
								onClick={onCheckHealth}
							>
								↻ Ping 5 Services
							</button>
							<Link to="/" className="button button--accent button--sm">
								← Trang Khách Hàng
							</Link>
							<button
								type="button"
								className="button button--outline-light button--sm"
								onClick={() => {
									onLogout();
									navigate('/login');
								}}
							>
								Đăng xuất
							</button>
						</div>
					</div>
				</nav>
			</header>

			<main className="page__main">
				<Outlet />
			</main>
		</div>
	);
}
