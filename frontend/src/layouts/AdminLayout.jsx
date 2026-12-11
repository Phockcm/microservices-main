import { Link, NavLink, Outlet } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

export default function AdminLayout({ apiMode, setApiMode, onCheckHealth, currentUser }) {
	return (
		<div className="page" id="top">
			<header
				className="site-header"
				style={{
					backgroundColor: 'var(--color-signal)',
					color: '#fff',
					borderBottom: '1px solid var(--paper-15)'
				}}
			>
				<nav className="site-header__inner" aria-label="Điều hướng Quản trị">
					<div className="site-header__bar">
						<Link to="/admin">
							<span className="logo">
								<span className="logo__mark" aria-hidden="true">A1</span>
								<span className="logo__name" style={{ color: '#fff' }}>Dispatch Admin</span>
							</span>
						</Link>

						<ul className="primary-nav">
							<li>
								<NavLink
									to="/"
									end
									className="nav-link"
									style={({ isActive }) => ({
										color: isActive ? 'var(--color-accent)' : '#fff'
									})}
								>
									Cổng Khách Hàng
								</NavLink>
							</li>
							<li>
								<NavLink
									to="/admin"
									className="nav-link"
									style={({ isActive }) => ({
										color: isActive ? 'var(--color-accent)' : '#fff'
									})}
								>
									Quản Trị Điều Phối
								</NavLink>
							</li>
						</ul>

						<div className="header-tools">
							<ThemeToggle />
							<Link
								to="/login"
								className="badge badge--outline-light badge--md"
								title="Đổi tài khoản giả lập (Mock Auth)"
							>
								{currentUser?.role}: {currentUser?.fullName}
							</Link>
							<select
								aria-label="Chế độ kết nối API"
								className="input-inline mono"
								style={{
									background: 'var(--color-signal-dark)',
									color: '#fff',
									borderColor: 'var(--paper-25)'
								}}
								value={apiMode}
								onChange={(e) => setApiMode(e.target.value)}
							>
								<option value="auto">Mode: Auto (Live → Demo)</option>
								<option value="live">Mode: Live Java API</option>
								<option value="demo">Mode: Demo Local</option>
							</select>
							<button type="button" className="button button--outline-light button--sm" onClick={onCheckHealth}>
								Ping Services
							</button>
							<Link to="/" className="button button--accent button--sm">
								← Về Client
							</Link>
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
