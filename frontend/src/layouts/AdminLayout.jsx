import { Link, Outlet, useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

export default function AdminLayout({ onCheckHealth, currentUser, onLogout }) {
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
