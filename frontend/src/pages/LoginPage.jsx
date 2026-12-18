import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { isAdminOrStaff, MOCK_USERS } from '../services/authService';

export default function LoginPage({ currentUser, onLogin, onRegister, onLogout }) {
	const [searchParams] = useSearchParams();
	const redirectPath = searchParams.get('redirect') || '';
	const initialTab = searchParams.get('mode') === 'register' ? 'register' : 'login';

	const [tab, setTab] = useState(initialTab);
	const [identifier, setIdentifier] = useState('');
	const [password, setPassword] = useState('');
	const [showPass, setShowPass] = useState(false);
	const [errorMsg, setErrorMsg] = useState('');

	const [regForm, setRegForm] = useState({
		fullName: '',
		phone: '',
		email: '',
		username: '',
		password: '',
		confirmPassword: ''
	});

	const navigate = useNavigate();

	useEffect(() => {
		setTab(searchParams.get('mode') === 'register' ? 'register' : 'login');
		setErrorMsg('');
	}, [searchParams]);

	function navigateAfterAuth(user) {
		if (redirectPath === '/admin' && isAdminOrStaff(user)) {
			navigate('/admin');
			return;
		}
		if (isAdminOrStaff(user)) {
			navigate('/admin');
		} else {
			navigate('/');
		}
	}

	function handleLoginSubmit(e) {
		e.preventDefault();
		setErrorMsg('');
		try {
			const user = onLogin(identifier, password);
			navigateAfterAuth(user);
		} catch (err) {
			setErrorMsg(err.message);
		}
	}

	function handleRegisterSubmit(e) {
		e.preventDefault();
		setErrorMsg('');
		if (regForm.password !== regForm.confirmPassword) {
			setErrorMsg('Mật khẩu xác nhận không khớp.');
			return;
		}
		try {
			const user = onRegister(regForm);
			navigateAfterAuth(user);
		} catch (err) {
			setErrorMsg(err.message);
		}
	}

	function handleQuickFill(u) {
		setTab('login');
		setIdentifier(u.username);
		setPassword(u.password);
		setErrorMsg('');
	}

	return (
		<section className="logi-section">
			<div className="shell" style={{ maxWidth: '62rem' }}>
				<div className="login-split">
					<div className="login-split__brand">
						<div>
							<span className="logo">
								<span className="logo__mark" aria-hidden="true">A1</span>
								<span className="logo__name" style={{ color: '#fff' }}>Express Logistics</span>
							</span>
							<h2 style={{ fontSize: 'var(--text-h1)', color: '#fff', marginTop: '1.75rem', lineHeight: 1.2 }}>
								{tab === 'login'
									? 'Đăng nhập Cổng Vận Chuyển A1 Express'
									: 'Tạo tài khoản Khách hàng / Chủ Shop'}
							</h2>
							<p style={{ fontSize: '0.9rem', color: 'var(--paper-75)', marginTop: '0.75rem', lineHeight: 1.6 }}>
								{tab === 'login'
									? 'Theo dõi hành trình đơn hàng theo thời gian thực, tạo vận đơn nhanh và quản lý tiền thu hộ COD minh bạch.'
									: 'Đăng ký miễn phí để lưu sẵn địa chỉ lấy hàng của shop, ước tính cước tức thì và quản lý lịch sử đơn hàng.'}
							</p>
						</div>

						<div style={{ display: 'grid', gap: '0.65rem', fontSize: '0.8125rem', color: 'var(--paper-80)' }}>
							<div>✓ Khách hàng mặc định vào thẳng Cổng Giao Hàng</div>
							<div>✓ Tài khoản Khách hàng / Shop không truy cập vùng Admin</div>
							<div>✓ Quản trị viên &amp; Điều phối dùng trang Admin riêng biệt</div>
						</div>
					</div>

					<div className="login-split__form">
						{redirectPath === '/admin' && (
							<div className="auth-alert auth-alert--info">
								Khu vực <strong>Admin Console</strong> yêu cầu đăng nhập bằng tài khoản{' '}
								<code className="mono">Admin</code> hoặc <code className="mono">Staff</code>.
							</div>
						)}

						{currentUser && (
							<div className="auth-current-box">
								<div>
									<span className="label">Đang đăng nhập</span>
									<p style={{ fontWeight: 700, marginTop: '0.15rem' }}>
										{currentUser.fullName}{' '}
										<span className="badge badge--signal badge--sm">{currentUser.role}</span>
									</p>
								</div>
								<button
									type="button"
									className="button button--secondary button--sm"
									onClick={() => {
										onLogout();
										setErrorMsg('');
									}}
								>
									Đăng xuất
								</button>
							</div>
						)}

						<div className="auth-tabs" role="tablist">
							<button
								type="button"
								role="tab"
								aria-selected={tab === 'login'}
								className={`auth-tab ${tab === 'login' ? 'is-active' : ''}`}
								onClick={() => {
									setTab('login');
									setErrorMsg('');
								}}
							>
								Đăng nhập
							</button>
							<button
								type="button"
								role="tab"
								aria-selected={tab === 'register'}
								className={`auth-tab ${tab === 'register' ? 'is-active' : ''}`}
								onClick={() => {
									setTab('register');
									setErrorMsg('');
								}}
							>
								Đăng ký Khách hàng
							</button>
						</div>

						{errorMsg && (
							<div className="auth-alert auth-alert--error" role="alert">
								{errorMsg}
							</div>
						)}

						{tab === 'login' ? (
							<form onSubmit={handleLoginSubmit}>
								<div className="field" style={{ marginBottom: '1rem' }}>
									<label className="field__label" htmlFor="login-identifier">
										Tên đăng nhập / Email / SĐT
									</label>
									<input
										id="login-identifier"
										type="text"
										className="field__control"
										style={{ height: '2.85rem' }}
										placeholder="VD: ktech hoặc ktech@shop.vn"
										value={identifier}
										onChange={(e) => setIdentifier(e.target.value)}
										required
									/>
								</div>

								<div className="field" style={{ marginBottom: '1.25rem' }}>
									<label className="field__label" htmlFor="login-password">
										Mật khẩu
									</label>
									<div style={{ display: 'flex', gap: '0.5rem' }}>
										<input
											id="login-password"
											type={showPass ? 'text' : 'password'}
											className="field__control"
											style={{ height: '2.85rem', flex: 1 }}
											placeholder="Nhập mật khẩu..."
											value={password}
											onChange={(e) => setPassword(e.target.value)}
											required
										/>
										<button
											type="button"
											className="button button--secondary button--sm"
											style={{ height: '2.85rem' }}
											onClick={() => setShowPass((v) => !v)}
										>
											{showPass ? 'Ẩn' : 'Hiện'}
										</button>
									</div>
								</div>

								<div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
									<button type="submit" className="button button--primary button--md" style={{ flex: '1 1 11rem' }}>
										Đăng nhập →
									</button>
									<Link to="/" className="button button--secondary button--md">
										Về trang chủ
									</Link>
								</div>

								<div className="auth-quick">
									<p className="auth-quick__title">Điền nhanh tài khoản mẫu (Demo / Kiểm thử):</p>
									<div className="auth-quick__list">
										{MOCK_USERS.map((u) => (
											<button
												key={u.username}
												type="button"
												className="auth-quick__chip"
												onClick={() => handleQuickFill(u)}
												title={`User: ${u.username} / Pass: ${u.password}`}
											>
												<span className="mono" style={{ fontWeight: 700 }}>{u.role}</span>
												<span>{u.username}</span>
											</button>
										))}
									</div>
								</div>
							</form>
						) : (
							<form onSubmit={handleRegisterSubmit}>
								<div className="logi-grid-2" style={{ gap: '0.85rem', marginBottom: '0.85rem' }}>
									<div className="field">
										<label className="field__label" htmlFor="reg-fullname">
											Họ tên / Tên Shop *
										</label>
										<input
											id="reg-fullname"
											type="text"
											className="field__control"
											style={{ height: '2.7rem' }}
											placeholder="VD: Shop Thời Trang An Nhiên"
											value={regForm.fullName}
											onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
											required
										/>
									</div>
									<div className="field">
										<label className="field__label" htmlFor="reg-phone">
											Số điện thoại *
										</label>
										<input
											id="reg-phone"
											type="tel"
											className="field__control"
											style={{ height: '2.7rem' }}
											placeholder="090xxxxxxx"
											value={regForm.phone}
											onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
											required
										/>
									</div>
								</div>

								<div className="logi-grid-2" style={{ gap: '0.85rem', marginBottom: '0.85rem' }}>
									<div className="field">
										<label className="field__label" htmlFor="reg-username">
											Tên đăng nhập *
										</label>
										<input
											id="reg-username"
											type="text"
											className="field__control"
											style={{ height: '2.7rem' }}
											placeholder="annhien_shop"
											value={regForm.username}
											onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
											required
										/>
									</div>
									<div className="field">
										<label className="field__label" htmlFor="reg-email">
											Email
										</label>
										<input
											id="reg-email"
											type="email"
											className="field__control"
											style={{ height: '2.7rem' }}
											placeholder="shop@domain.vn"
											value={regForm.email}
											onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
										/>
									</div>
								</div>

								<div className="logi-grid-2" style={{ gap: '0.85rem', marginBottom: '1.25rem' }}>
									<div className="field">
										<label className="field__label" htmlFor="reg-pass">
											Mật khẩu (tối thiểu 6 ký tự) *
										</label>
										<input
											id="reg-pass"
											type="password"
											className="field__control"
											style={{ height: '2.7rem' }}
											placeholder="••••••"
											value={regForm.password}
											onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
											required
										/>
									</div>
									<div className="field">
										<label className="field__label" htmlFor="reg-confirm">
											Xác nhận mật khẩu *
										</label>
										<input
											id="reg-confirm"
											type="password"
											className="field__control"
											style={{ height: '2.7rem' }}
											placeholder="••••••"
											value={regForm.confirmPassword}
											onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
											required
										/>
									</div>
								</div>

								<div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
									<button type="submit" className="button button--primary button--md" style={{ flex: '1 1 11rem' }}>
										Tạo tài khoản Khách hàng →
									</button>
									<button
										type="button"
										className="button button--secondary button--md"
										onClick={() => setTab('login')}
									>
										Đã có tài khoản
									</button>
								</div>
							</form>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}
