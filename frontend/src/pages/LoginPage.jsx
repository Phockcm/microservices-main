import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOCK_USERS } from '../services/authService';

export default function LoginPage({ currentUser, onLoginUser }) {
	const [selectedUsername, setSelectedUsername] = useState(currentUser?.username || 'admin');
	const navigate = useNavigate();

	function handleSubmit(e) {
		e.preventDefault();
		const user = onLoginUser(selectedUsername);
		if (user.role === 'Client') {
			navigate('/');
		} else {
			navigate('/admin');
		}
	}

	return (
		<section className="logi-section">
			<div className="shell" style={{ maxWidth: '58rem' }}>
				<div className="login-split">
					<div className="login-split__brand">
						<div>
							<span className="logo">
								<span className="logo__mark" aria-hidden="true">A1</span>
								<span className="logo__name" style={{ color: '#fff' }}>Express Logistics</span>
							</span>
							<h2 style={{ fontSize: 'var(--text-h1)', color: '#fff', marginTop: '1.75rem', lineHeight: 1.2 }}>
								Nền tảng điều phối &amp; giao hàng thông minh
							</h2>
							<p style={{ fontSize: '0.9rem', color: 'var(--paper-75)', marginTop: '0.75rem', lineHeight: 1.6 }}>
								Kết nối 5 Microservices Spring Boot qua RestClient &amp; RabbitMQ, theo dõi hành trình 4 chặng và đối soát COD theo thời gian thực.
							</p>
						</div>

						<div style={{ display: 'grid', gap: '0.6rem', fontSize: '0.8125rem', color: 'var(--paper-80)' }}>
							<div>✓ Quản trị vận đơn &amp; tự động phân công tài xế</div>
							<div>✓ Theo dõi 4 chặng giao hàng minh bạch</div>
							<div>✓ Mock Authentication tập trung cho Lab 05</div>
						</div>
					</div>

					<div className="login-split__form">
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
							<p className="label" style={{ color: 'var(--color-signal-bright)' }}>Lab 05 · Mock Authentication</p>
							<span className="badge badge--signal badge--sm">DEV MODE</span>
						</div>

						<h1 style={{ fontSize: 'var(--text-h1)', marginBottom: '0.5rem' }}>
							Đăng nhập hệ thống
						</h1>

						<p style={{ fontSize: '0.875rem', color: 'var(--color-ink-3)', marginBottom: '1.5rem' }}>
							Chọn nhanh tài khoản giả lập trong <code className="mono">src/services/authService.js</code> để kiểm thử giao diện Client và Admin.
						</p>

						<form onSubmit={handleSubmit}>
							<div className="field" style={{ marginBottom: '1.5rem' }}>
								<label className="field__label" htmlFor="mock-account-select">
									Tài khoản kiểm thử
								</label>
								<select
									id="mock-account-select"
									className="field__control field__control--select"
									style={{ height: '3rem' }}
									value={selectedUsername}
									onChange={(e) => setSelectedUsername(e.target.value)}
								>
									{MOCK_USERS.map((u) => (
										<option key={u.username} value={u.username}>
											[{u.role}] {u.fullName} (@{u.username})
										</option>
									))}
								</select>
							</div>

							<div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
								<button type="submit" className="button button--primary button--md">
									Xác nhận đăng nhập →
								</button>
								<button
									type="button"
									className="button button--secondary button--md"
									onClick={() => navigate('/')}
								>
									Quay lại trang chủ
								</button>
							</div>
						</form>
					</div>
				</div>
			</div>
		</section>
	);
}
