import { Link, NavLink, Outlet } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

export default function ClientLayout({ apiMode, setApiMode, currentUser }) {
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
				<nav className="site-header__inner" aria-label="Điều hướng Khách hàng">
					<div className="site-header__bar">
						<Link to="/">
							<span className="logo">
								<span className="logo__mark" aria-hidden="true">A1</span>
								<span className="logo__name" style={{ color: '#fff' }}>Express</span>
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
									Trang Quản Trị (Admin)
								</NavLink>
							</li>
						</ul>

						<div className="header-tools">
							<ThemeToggle />
							<Link
								to="/login"
								className="badge badge--outline-light badge--md"
								title="Chuyển tài khoản giả lập (Mock Auth)"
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

							<Link to="/admin" className="button button--accent button--sm">
								Mở Admin Console →
							</Link>
						</div>
					</div>
				</nav>
			</header>

			<main className="page__main">
				<Outlet />
			</main>

			<footer
				style={{
					backgroundColor: 'var(--color-signal-dark)',
					color: 'var(--paper-75)',
					paddingBlock: '2rem',
					borderTop: '1px solid var(--paper-15)'
				}}
			>
				<div className="shell" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
					<div>
						<span className="logo">
							<span className="logo__mark" aria-hidden="true">A1</span>
							<span className="logo__name" style={{ color: '#fff' }}>Express Logistics</span>
						</span>
						<p style={{ fontSize: '0.8125rem', color: 'var(--paper-55)', marginTop: '0.35rem' }}>
							Lab 05 — Spring Boot Microservices (RestClient · RabbitMQ · @Scheduled) + ReactJS (Axios · Router · Mock Auth)
						</p>
					</div>
					<Link to="/admin" className="button button--outline-light button--sm">
						Chuyển sang Admin Console →
					</Link>
				</div>
			</footer>
		</div>
	);
}
