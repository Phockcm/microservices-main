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
			<div className="shell" style={{ maxWidth: '34rem' }}>
				<div className="panel">
					<div className="panel__head">
						<div>
							<p className="label">Lab 05 · Mock Authentication</p>
							<h1 style={{ fontSize: 'var(--text-h1)', marginTop: '0.25rem' }}>
								Đăng nhập tài khoản giả lập
							</h1>
						</div>
						<span className="badge badge--outline badge--sm">DEV MODE</span>
					</div>

					<p style={{ fontSize: '0.875rem', color: 'var(--color-ink-3)', marginBottom: '1.25rem' }}>
						Giai đoạn 1 sử dụng tài khoản giả lập tập trung trong <code className="mono">src/services/authService.js</code> để kiểm thử các quy trình Admin và Client.
					</p>

					<form onSubmit={handleSubmit}>
						<div className="field" style={{ marginBottom: '1.25rem' }}>
							<label className="field__label" htmlFor="mock-account-select">
								Chọn tài khoản kiểm thử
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
								Xác nhận đăng nhập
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
		</section>
	);
}
