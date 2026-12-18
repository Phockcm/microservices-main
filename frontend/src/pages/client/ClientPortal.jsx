import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import { calcShippingFee, formatVND, gateway } from '../../services/api';
import { deliveryService } from '../../services/deliveryService';

const STEP_MAP = {
	PENDING: 1,
	ASSIGNED: 2,
	IN_TRANSIT: 3,
	DELIVERED: 4,
	CANCELLED: 0
};

const INITIAL_FORM = {
	customerId: '',
	senderName: '',
	senderPhone: '',
	pickupAddress: '',
	receiverName: '',
	receiverPhone: '',
	deliveryAddress: '',
	packageDesc: '',
	weightKg: 1.0,
	distanceKm: 8,
	serviceType: 'STANDARD',
	codAmount: 0
};

export default function ClientPortal({ deliveries, customers = [], currentUser, onRefresh, notify }) {
	const [saving, setSaving] = useState(false);
	const trackingRequest = useRef(0);
	const [trackInput, setTrackInput] = useState('');
	const [trackedOrder, setTrackedOrder] = useState(undefined);
	const [form, setForm] = useState(INITIAL_FORM);

	useEffect(() => {
		if (!currentUser || currentUser.role !== 'Client') return;
		setForm((prev) => {
			if (prev.senderName || prev.senderPhone) return prev;
			const matched = customers.find(
				(c) => c.phone === currentUser.phone || c.name === currentUser.fullName
			);
			return {
				...prev,
				customerId: matched ? matched.id : prev.customerId,
				senderName: currentUser.fullName || prev.senderName,
				senderPhone: currentUser.phone || prev.senderPhone,
				pickupAddress: matched?.defaultAddress || prev.pickupAddress
			};
		});
	}, [currentUser, customers]);

	const estimatedFee = useMemo(
		() => calcShippingFee(form.weightKg, form.serviceType, form.distanceKm),
		[form.weightKg, form.serviceType, form.distanceKm]
	);

	const transitCount = deliveries.filter((d) => d.status === 'IN_TRANSIT').length;
	const deliveredCount = deliveries.filter((d) => d.status === 'DELIVERED').length;

	async function handleTrack(code) {
		const q = String(code || '').trim().toUpperCase();
		if (!q) return;
		const id = ++trackingRequest.current;
		setTrackInput(q);
		setTrackedOrder(undefined);
		try {
			const { data } = await gateway.get('/deliveries/track/' + encodeURIComponent(q));
			if (id !== trackingRequest.current) return;
			setTrackedOrder(data);
			document.getElementById('tracking')?.scrollIntoView();
		} catch (err) {
			if (id !== trackingRequest.current) return;
			if (err.response?.status === 404) setTrackedOrder(null);
			else notify('Chưa thể tra cứu. Vui lòng thử lại.', true);
		}
	}

	function handleSelectCustomer(cid) {
		const found = customers.find((c) => String(c.id) === String(cid));
		if (found) {
			setForm((prev) => ({
				...prev,
				customerId: found.id,
				senderName: found.name || '',
				senderPhone: found.phone || '',
				pickupAddress: found.defaultAddress || ''
			}));
		} else {
			setForm((prev) => ({ ...prev, customerId: '' }));
		}
	}

	async function handleCreateDelivery(e) {
		e.preventDefault();
		if (!currentUser) return notify('Đăng nhập để gửi hàng.', true);
		if (saving) return;
		setSaving(true);
		const payload = {
			distanceKm: Number(form.distanceKm),
			customerId: form.customerId ? Number(form.customerId) : null,
			senderName: form.senderName,
			senderPhone: form.senderPhone,
			pickupAddress: form.pickupAddress,
			receiverName: form.receiverName,
			receiverPhone: form.receiverPhone,
			deliveryAddress: form.deliveryAddress,
			packageDesc: form.packageDesc,
			weightKg: Number(form.weightKg),
			serviceType: form.serviceType,
			shippingFee: estimatedFee,
			codAmount: Number(form.codAmount) || 0,
			status: 'PENDING'
		};

		try {
			const { data } = await deliveryService.create(payload);
			notify(`Đã tạo vận đơn ${data.trackingCode || '#' + data.id}`);
			setForm({ ...INITIAL_FORM, senderName: form.senderName, senderPhone: form.senderPhone, pickupAddress: form.pickupAddress });
			trackingRequest.current++;
			setTrackInput(data.trackingCode);
			document.getElementById('tracking')?.scrollIntoView();
			setTrackedOrder(data);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		} finally { setSaving(false); }
	}

	useEffect(() => {
		const code = trackedOrder?.trackingCode;
		if (!code || ['CANCELLED', 'DELIVERED'].includes(trackedOrder.status)) return;
		const timer = setInterval(async () => {
			if (document.hidden) return;
			try {
				const res = await gateway.get('/deliveries/track/' + encodeURIComponent(code));
				setTrackedOrder(prev => prev?.trackingCode === code ? res.data : prev);
			} catch { /* Keep the last confirmed status during short outages. */ }
		}, 15000);
		return () => clearInterval(timer);
	}, [trackedOrder?.trackingCode, trackedOrder?.status]);

	const activeStep = trackedOrder ? STEP_MAP[trackedOrder.status] ?? 1 : 0;

	return (
		<>
			{/* 01. HERO & TRA CỨU */}
			<section className="logi-hero" id="tracking" style={{ paddingTop: '3.5rem' }}>

				<div className="shell">
					<div className="logi-hero__grid">
						<div>
							<p className="logi-hero__eyebrow">
								<span className="logi-hero__dot" aria-hidden="true" />
								A1 EXPRESS · GIAO HÀNG
							</p>
							<h1 className="logi-hero__title">
								Gửi hàng dễ dàng.
								<br />
								<span className="logi-hero__highlight">Nắm rõ hành trình.</span>
							</h1>
							<p className="logi-hero__lead">
								Ước tính cước, lên đơn và kiểm tra từng chặng giao hàng chỉ với một mã vận đơn.
							</p>
						</div>

						<div className="track-box">
							<p className="track-box__title">Tra cứu vận đơn</p>
							<form
								className="track-box__form"
								onSubmit={(e) => {
									e.preventDefault();
									handleTrack(trackInput);
								}}
							>
								<input
									type="text"
									className="track-box__input"
									aria-label="Mã vận đơn" placeholder="Nhập mã vận đơn của bạn"
									value={trackInput}
									onChange={(e) => setTrackInput(e.target.value)}
									required
								/>
								<button type="submit" className="button button--accent button--md">
									Tra cứu
								</button>
							</form>
							<div className="track-box__hints"><a href="#create-order">Ước tính cước và tạo đơn →</a></div>
						</div>
					</div>

					{/* Kết quả tra cứu */}
					{trackedOrder !== undefined && (
						<div className="tracking-card" style={{ color: 'var(--color-ink)' }}>
							{trackedOrder === null ? (
								<>
									<p className="label" style={{ color: 'var(--color-danger)' }}>
										Không tìm thấy vận đơn
									</p>
									<p style={{ marginTop: '0.5rem' }}>
										Kiểm tra lại mã trên phiếu gửi hàng.
									</p>
								</>
							) : (
								<>
									<div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
										<div>
											<p className="label">Kết quả tra cứu vận đơn</p>
											<h3 className="mono" style={{ fontSize: '1.375rem', marginTop: '0.25rem' }}>
												{trackedOrder.trackingCode || `#${trackedOrder.id}`}
											</h3>
										</div>
										<div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
											<StatusBadge status={trackedOrder.status} />
											<span className="badge badge--outline badge--sm">{trackedOrder.serviceType || 'STANDARD'}</span>
										</div>
									</div>

									<div className="tracking-steps">
										{[
											{ code: 'STEP 01', name: 'Tiếp nhận đơn', time: trackedOrder.createdAt || 'Đã tạo' },
											{ code: 'STEP 02', name: 'Phân công tài xế', time: activeStep >= 2 ? 'Đã điều phối' : 'Chờ xử lý' },
											{ code: 'STEP 03', name: 'Đang giao hàng', time: activeStep >= 3 ? 'Shipper đang giao' : 'Chưa xuất tuyến' },
											{ code: 'STEP 04', name: 'Giao thành công', time: activeStep >= 4 ? 'Đã ký nhận POD' : 'Chưa giao' }
										].map((st, idx) => {
											const n = idx + 1;
											const cls =
												n < activeStep
													? 'tracking-step--done'
													: n === activeStep
														? 'tracking-step--active'
														: '';
											return (
												<div className={`tracking-step ${cls}`} key={st.code}>
													<p className="tracking-step__code">{st.code}</p>
													<p className="tracking-step__name">{st.name}</p>
													<p className="tracking-step__time">{st.time}</p>
												</div>
											);
										})}
									</div>
								</>
							)}
						</div>
					)}
				</div>
			</section>

			{/* 02. KPI STRIP */}
			{currentUser && <section className="kpi-strip" aria-label="Thống kê nhanh">
				<div className="kpi-cell">
					<p className="kpi-cell__label">Tổng vận đơn</p>
					<p className="kpi-cell__value">{deliveries.length}</p>
					<p className="kpi-cell__sub">Lịch sử gửi hàng</p>
				</div>
				<div className="kpi-cell">
					<p className="kpi-cell__label">Đang vận chuyển</p>
					<p className="kpi-cell__value">{transitCount}</p>
					<p className="kpi-cell__sub">Tài xế đang trên tuyến</p>
				</div>
				<div className="kpi-cell">
					<p className="kpi-cell__label">Giao thành công</p>
					<p className="kpi-cell__value">{deliveredCount}</p>
					<p className="kpi-cell__sub">Đã xác nhận ký nhận POD</p>
				</div>
				<div className="kpi-cell">
					<p className="kpi-cell__label">Chờ điều phối</p>
					<p className="kpi-cell__value">{deliveries.filter(d => d.status === 'PENDING').length}</p>
					<p className="kpi-cell__sub">Đã tiếp nhận yêu cầu</p>
				</div>
			</section>}

			{/* 03. TẠO ĐƠN VẬN CHUYỂN */}
			<section className="logi-section" id="create-order">
				<div className="shell">
					<div className="logi-section__head">
						<div>
							<p className="label">02 / Gửi hàng mới</p>
							<h2 style={{ fontSize: 'var(--text-h1)', marginTop: '0.25rem' }}>
								Tạo đơn vận chuyển &amp; Ước tính cước
							</h2>
						</div>
						<span className="badge badge--outline badge--md">Cước tạm tính</span>
					</div>

					<div className="logi-grid-2">
						<form className="panel" onSubmit={handleCreateDelivery}>
							<div className="panel__head">
								<h3 style={{ fontSize: 'var(--text-h3)' }}>Thông tin vận đơn</h3>
								<span className="label">Bắt buộc nhập đầy đủ</span>
							</div>

							<div className="logi-grid-form">
								{customers.length > 0 && <div className="field logi-span-full">
									<label className="field__label" htmlFor="f-customer-id">
										Chọn người gửi từ danh bạ
									</label>
									<select
										className="field__control field__control--select"
										style={{ height: '3rem' }}
										id="f-customer-id"
										value={form.customerId}
										onChange={(e) => handleSelectCustomer(e.target.value)}
									>
										<option value="">-- Nhập thủ công (Khách vãng lai) --</option>
										{customers.map((c) => (
											<option key={c.id} value={c.id}>
												#{c.id} · {c.name} ({c.phone})
											</option>
										))}
									</select>
								</div>}

								<div className="field">
									<div className="field__control-wrap">
										<input
											className="field__control field__control--input"
											id="f-sender-name"
											placeholder=" "
											value={form.senderName}
											onChange={(e) => setForm({ ...form, senderName: e.target.value })}
											required
										/>
										<label className="field__label-floating" htmlFor="f-sender-name">
											Tên người gửi / Shop
										</label>
									</div>
								</div>

								<div className="field">
									<div className="field__control-wrap">
										<input
											className="field__control field__control--input"
											id="f-sender-phone"
											type="tel"
											placeholder=" "
											value={form.senderPhone}
											onChange={(e) => setForm({ ...form, senderPhone: e.target.value })}
											required
										/>
										<label className="field__label-floating" htmlFor="f-sender-phone">
											SĐT người gửi
										</label>
									</div>
								</div>

								<div className="field logi-span-full">
									<div className="field__control-wrap">
										<input
											className="field__control field__control--input"
											id="f-pickup"
											placeholder=" "
											value={form.pickupAddress}
											onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
											required
										/>
										<label className="field__label-floating" htmlFor="f-pickup">
											Địa chỉ lấy hàng
										</label>
									</div>
								</div>

								<div className="field">
									<div className="field__control-wrap">
										<input
											className="field__control field__control--input"
											id="f-receiver-name"
											placeholder=" "
											value={form.receiverName}
											onChange={(e) => setForm({ ...form, receiverName: e.target.value })}
											required
										/>
										<label className="field__label-floating" htmlFor="f-receiver-name">
											Tên người nhận
										</label>
									</div>
								</div>

								<div className="field">
									<div className="field__control-wrap">
										<input
											className="field__control field__control--input"
											id="f-receiver-phone"
											type="tel"
											placeholder=" "
											value={form.receiverPhone}
											onChange={(e) => setForm({ ...form, receiverPhone: e.target.value })}
											required
										/>
										<label className="field__label-floating" htmlFor="f-receiver-phone">
											SĐT người nhận
										</label>
									</div>
								</div>

								<div className="field logi-span-full">
									<div className="field__control-wrap">
										<input
											className="field__control field__control--input"
											id="f-delivery-addr"
											placeholder=" "
											value={form.deliveryAddress}
											onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
											required
										/>
										<label className="field__label-floating" htmlFor="f-delivery-addr">
											Địa chỉ giao hàng
										</label>
									</div>
								</div>

								<div className="field logi-span-full">
									<div className="field__control-wrap">
										<input
											className="field__control field__control--input"
											id="f-pkg-desc"
											placeholder=" "
											value={form.packageDesc}
											onChange={(e) => setForm({ ...form, packageDesc: e.target.value })}
											required
										/>
										<label className="field__label-floating" htmlFor="f-pkg-desc">
											Mô tả kiện hàng
										</label>
									</div>
								</div>

								<div className="field">
									<label className="field__label" htmlFor="f-weight">Khối lượng (kg)</label>
									<input
										className="field__control"
										style={{ height: '3rem' }}
										id="f-weight"
										type="number"
										step="0.1"
										min="0.1"
										value={form.weightKg}
										onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
										required
									/>
								</div>

								<div className="field">
									<label className="field__label" htmlFor="f-distance">Khoảng cách (km)</label>
									<input
										className="field__control"
										style={{ height: '3rem' }}
										id="f-distance" max="10000"
										type="number"
										min="1"
										value={form.distanceKm}
										onChange={(e) => setForm({ ...form, distanceKm: e.target.value })}
										required
									/>
								</div>

								<div className="field">
									<label className="field__label" htmlFor="f-service">Gói dịch vụ</label>
									<select
										className="field__control field__control--select"
										style={{ height: '3rem' }}
										id="f-service"
										value={form.serviceType}
										onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
									>
										<option value="STANDARD">Giao Chuẩn (24h - 48h)</option>
										<option value="EXPRESS">Giao Hỏa Tốc (Trong ngày)</option>
									</select>
								</div>

								<div className="field">
									<label className="field__label" htmlFor="f-cod">Tiền thu hộ COD (VNĐ)</label>
									<input
										className="field__control"
										style={{ height: '3rem' }}
										id="f-cod"
										type="number"
										step="1000"
										min="0"
										value={form.codAmount}
										onChange={(e) => setForm({ ...form, codAmount: e.target.value })}
									/>
								</div>
							</div>

							<div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
								{currentUser ? <button type="submit" disabled={saving} className="button button--primary button--md">
									{saving ? 'Đang tạo đơn…' : 'Xác nhận tạo vận đơn'}
								</button> : <Link to="/login" className="button button--primary button--md">Đăng nhập để gửi hàng</Link>}
								<button
									type="button"
									className="button button--secondary button--md"
									onClick={() => setForm(INITIAL_FORM)}
								>
									Làm mới
								</button>
							</div>
						</form>

						<div className="fee-summary">
							<div>
								<p className="label" style={{ color: 'var(--color-accent)' }}>
									Ước tính chi phí vận chuyển
								</p>
								<h3 style={{ fontSize: 'var(--text-h2)', color: '#fff', marginTop: '0.5rem' }}>
									Chi tiết cước phí dự kiến
								</h3>
								<div style={{ marginTop: '1.5rem' }}>
									<div className="fee-summary__row">
										<span>Gói dịch vụ</span>
										<strong className="mono">{form.serviceType === 'EXPRESS' ? 'HỎA TỐC' : 'TIÊU CHUẨN'}</strong>
									</div>
									<div className="fee-summary__row">
										<span>Khối lượng quy đổi</span>
										<strong className="mono">{Number(form.weightKg || 0).toFixed(1)} kg</strong>
									</div>
									<div className="fee-summary__row">
										<span>Khoảng cách tuyến</span>
										<strong className="mono">{form.distanceKm || 0} km</strong>
									</div>
									<div className="fee-summary__row">
										<span>Tiền thu hộ (COD)</span>
										<strong className="mono">{formatVND(form.codAmount)}</strong>
									</div>
								</div>
							</div>

							<div style={{ paddingTop: '1.25rem', borderTop: '1px solid var(--paper-25)' }}>
								<p className="label" style={{ color: 'var(--paper-60)' }}>Tổng cước vận chuyển</p>
								<p className="fee-summary__total">{formatVND(estimatedFee)}</p>
								<p style={{ fontSize: '0.8125rem', color: 'var(--paper-60)', marginTop: '0.5rem' }}>
									Cước cơ bản: 18.000đ (Chuẩn) / 30.000đ (Hỏa tốc). Phụ phí +5.000đ/kg vượt quá 1kg và +4.000đ mỗi 5km vượt quá 10km.
								</p>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* 04. DANH SÁCH ĐƠN GẦN ĐÂY */}
			<section className="logi-section logi-section--surface" id="recent-orders">
				<div className="shell">
					<div className="logi-section__head">
						<div>
							<p className="label">03 / Lịch sử gửi hàng</p>
							<h2 style={{ fontSize: 'var(--text-h1)', marginTop: '0.25rem' }}>Danh sách vận đơn gần đây</h2>
						</div>
						<button type="button" className="button button--secondary button--sm" onClick={onRefresh}>
							Làm mới
						</button>
					</div>

					<div className="table-wrap" tabIndex="0">
						<table className="table">
							<thead>
								<tr>
									<th>Mã vận đơn</th>
									<th>Người gửi</th>
									<th>Người nhận &amp; Địa chỉ giao</th>
									<th>Kiện hàng</th>
									<th>Dịch vụ</th>
									<th className="table__cell--numeric">Cước phí</th>
									<th className="table__cell--numeric">Thu hộ COD</th>
									<th>Trạng thái</th>
									<th>Thao tác</th>
								</tr>
							</thead>
							<tbody>
								{deliveries.length === 0 ? (
									<tr>
										<td colSpan="9">{currentUser ? "Chưa có vận đơn nào." : "Đăng nhập để xem đơn của bạn."}</td>
									</tr>
								) : (
									deliveries.map((d) => (
										<tr key={d.id}>
											<th className="mono">{d.trackingCode || `#${d.id}`}</th>
											<td>
												{d.senderName}
												<br />
												<span className="mono" style={{ fontSize: '0.75rem', color: 'var(--color-ink-3)' }}>
													{d.senderPhone}
												</span>
											</td>
											<td>
												<strong>{d.receiverName}</strong>
												<br />
												<span style={{ fontSize: '0.8125rem', color: 'var(--color-ink-3)' }}>
													{d.deliveryAddress}
												</span>
											</td>
											<td>
												{d.packageDesc}
												<br />
												<span className="mono" style={{ fontSize: '0.75rem', color: 'var(--color-ink-3)' }}>
													{d.weightKg} kg
												</span>
											</td>
											<td>
												<span className="badge badge--outline badge--sm">{d.serviceType || 'STANDARD'}</span>
											</td>
											<td className="table__cell--numeric">{formatVND(d.shippingFee)}</td>
											<td className="table__cell--numeric">{formatVND(d.codAmount)}</td>
											<td>
												<StatusBadge status={d.status} />
											</td>
											<td>
												<button
													type="button"
													className="btn-micro"
													onClick={() => handleTrack(d.trackingCode || d.id)}
												>
													Theo dõi
												</button>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				</div>
			</section>
		</>
	);
}
