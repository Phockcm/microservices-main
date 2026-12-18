import { Link, Outlet } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import { isAdminOrStaff } from '../services/authService';

export default function ClientLayout({ currentUser, onLogout }) {
	const canManage = isAdminOrStaff(currentUser);

	return (
		<div className="page portal-client" id="top">
			<header className="site-header site-header--client">
				<nav className="site-header__inner" aria-label="Điều hướng Khách hàng">
					<div className="site-header__bar">
						<Link to="/" className="portal-brand">
							<span className="logo">
								<span className="logo__mark" aria-hidden="true">A1</span>
								<span className="logo__name">Express</span>
							</span>
							<span className="portal-tag portal-tag--client">Khách hàng</span>
						</Link>

						<ul className="primary-nav primary-nav--client">
							<li>
								<a href="/#tracking" className="nav-link">
									Tra cứu vận đơn
								</a>
							</li>
							<li>
								<a href="/#create-order" className="nav-link">
									Tạo đơn mới
								</a>
							</li>
							<li>
								<a href="/#recent-orders" className="nav-link">
									Đơn gần đây
								</a>
							</li>
						</ul>

						<div className="header-tools">
							<ThemeToggle variant="client" />
							{!currentUser ? (
								<>
									<Link to="/login" className="button button--secondary button--sm">
										Đăng nhập
									</Link>
									<Link to="/login?mode=register" className="button button--primary button--sm">
										Đăng ký
									</Link>
								</>
							) : (
								<>
									<span
										className="badge badge--signal badge--md"
										title={`Đang đăng nhập: ${currentUser.username} (${currentUser.role})`}
									>
										{currentUser.fullName}
									</span>
									{canManage && (
										<Link to="/admin" className="button button--primary button--sm">
											Vào Quản Trị →
										</Link>
									)}
									<button
										type="button"
										className="button button--secondary button--sm"
										onClick={onLogout}
									>
										Đăng xuất
									</button>
								</>
							)}
						</div>
					</div>
				</nav>
			</header>

			<main className="page__main">
				<Outlet />
			</main>

			<footer className="client-footer">
				<div
					className="shell"
					style={{
						display: 'flex',
						flexWrap: 'wrap',
						justifyContent: 'space-between',
						alignItems: 'center',
						gap: '1rem'
					}}
				>
					<div>
						<span className="logo">
							<span className="logo__mark" aria-hidden="true">A1</span>
							<span className="logo__name" style={{ color: '#fff' }}>Express Logistics</span>
						</span>
						<p style={{ fontSize: '0.8125rem', color: 'var(--paper-60)', marginTop: '0.35rem' }}>
							Cổng dịch vụ khách hàng · Theo dõi hành trình 4 chặng &amp; Tạo đơn trực tuyến
						</p>
					</div>
					<div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
						<Link to="/login" className="button button--outline-light button--sm">
							{currentUser ? 'Chuyển tài khoản' : 'Đăng nhập Khách hàng'}
						</Link>
						<Link to="/admin" className="button button--accent button--sm">
							Dành cho Quản trị →
						</Link>
					</div>
				</div>
			</footer>
		</div>
	);
}
