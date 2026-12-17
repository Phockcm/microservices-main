import { useState } from 'react';
import StatusBadge from '../../components/StatusBadge';
import { calcShippingFee, formatVND, SERVICES } from '../../services/api';
import { assignmentService } from '../../services/assignmentService';
import { customerService } from '../../services/customerService';
import { deliveryService } from '../../services/deliveryService';
import { driverService } from '../../services/driverService';
import { paymentService } from '../../services/paymentService';

const EMPTY_DRIVER = {
	id: null,
	fullName: '',
	phone: '',
	licensePlate: '',
	vehicleType: 'MOTORBIKE',
	area: '',
	status: 'AVAILABLE'
};

const EMPTY_DELIVERY = {
	id: null,
	senderName: '',
	senderPhone: '',
	pickupAddress: '',
	receiverName: '',
	receiverPhone: '',
	deliveryAddress: '',
	packageDesc: '',
	weightKg: 1.0,
	serviceType: 'STANDARD',
	codAmount: 0,
	status: 'PENDING'
};

const EMPTY_CUSTOMER = {
	id: null,
	name: '',
	phone: '',
	email: '',
	defaultAddress: '',
	type: 'SHOP'
};

export default function AdminDashboard({
	data,
	health,
	apiMode,
	onRefresh,
	onResetDemo,
	notify
}) {
	const [activeTab, setActiveTab] = useState('deliveries');
	const [deliveryQuery, setDeliveryQuery] = useState('');
	const [deliveryFilter, setDeliveryFilter] = useState('ALL');
	const [driverQuery, setDriverQuery] = useState('');
	const [driverFilter, setDriverFilter] = useState('ALL');
	const [customerQuery, setCustomerQuery] = useState('');
	const [paymentFilter, setPaymentFilter] = useState('ALL');
	const [loadingAction, setLoadingAction] = useState(false);

	// Modals
	const [driverModal, setDriverModal] = useState(null);
	const [deliveryModal, setDeliveryModal] = useState(null);
	const [customerModal, setCustomerModal] = useState(null);

	// Assignment form
	const [assignDeliveryId, setAssignDeliveryId] = useState('');
	const [assignDriverId, setAssignDriverId] = useState('');
	const [assignNote, setAssignNote] = useState('');

	const { deliveries, drivers, assignments, customers, payments } = data;

	const pendingOrders = deliveries.filter((d) => d.status === 'PENDING');
	const availDrivers = drivers.filter((d) => d.status === 'AVAILABLE');
	const totalCod = deliveries.reduce((sum, d) => sum + (Number(d.codAmount) || 0), 0);

	const filteredDeliveries = deliveries.filter((d) => {
		if (deliveryFilter !== 'ALL' && d.status !== deliveryFilter) return false;
		const q = deliveryQuery.trim().toLowerCase();
		if (!q) return true;
		return [d.trackingCode, d.senderName, d.receiverName, d.deliveryAddress]
			.filter(Boolean)
			.some((v) => String(v).toLowerCase().includes(q));
	});

	const filteredDrivers = drivers.filter((d) => {
		if (driverFilter !== 'ALL' && d.status !== driverFilter) return false;
		const q = driverQuery.trim().toLowerCase();
		if (!q) return true;
		return [d.fullName, d.phone, d.licensePlate, d.area]
			.filter(Boolean)
			.some((v) => String(v).toLowerCase().includes(q));
	});

	const filteredCustomers = customers.filter((c) => {
		const q = customerQuery.trim().toLowerCase();
		if (!q) return true;
		return [c.name, c.phone, c.email, c.defaultAddress]
			.filter(Boolean)
			.some((v) => String(v).toLowerCase().includes(q));
	});

	const filteredPayments = payments.filter((p) => {
		if (paymentFilter !== 'ALL' && p.status !== paymentFilter) return false;
		return true;
	});

	// ── CRUD Delivery ───────────────────────────────────────────────────
	async function saveDelivery(e) {
		e.preventDefault();
		const payload = {
			...deliveryModal,
			weightKg: Number(deliveryModal.weightKg),
			codAmount: Number(deliveryModal.codAmount) || 0,
			shippingFee: calcShippingFee(deliveryModal.weightKg, deliveryModal.serviceType)
		};
		try {
			setLoadingAction(true);
			if (deliveryModal.id) {
				await deliveryService.update(deliveryModal.id, payload, apiMode);
				notify(`Đã cập nhật vận đơn #${deliveryModal.id}`);
			} else {
				await deliveryService.create(payload, apiMode);
				notify('Đã tạo đơn vận chuyển mới');
			}
			setDeliveryModal(null);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		} finally {
			setLoadingAction(false);
		}
	}

	async function deleteDelivery(d) {
		if (d.status === 'DELIVERED') {
			notify('Không được phép xóa đơn vận chuyển đã giao thành công (DELIVERED)', true);
			return;
		}
		if (!window.confirm(`Xóa đơn vận chuyển ${d.trackingCode || '#' + d.id}?`)) return;
		try {
			await deliveryService.remove(d.id, apiMode);
			notify(`Đã xóa vận đơn #${d.id}`);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		}
	}

	// ── CRUD Driver ─────────────────────────────────────────────────────
	async function saveDriver(e) {
		e.preventDefault();
		try {
			setLoadingAction(true);
			if (driverModal.id) {
				await driverService.update(driverModal.id, driverModal, apiMode);
				notify(`Đã cập nhật tài xế #${driverModal.id}`);
			} else {
				await driverService.create(driverModal, apiMode);
				notify('Đã thêm tài xế mới');
			}
			setDriverModal(null);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		} finally {
			setLoadingAction(false);
		}
	}

	async function deleteDriver(d) {
		if (d.status === 'BUSY') {
			notify('Không thể xóa tài xế đang giao hàng (BUSY)', true);
			return;
		}
		if (!window.confirm(`Xóa tài xế ${d.fullName}?`)) return;
		try {
			await driverService.remove(d.id, apiMode);
			notify(`Đã xóa tài xế #${d.id}`);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		}
	}

	// ── CRUD Customer ───────────────────────────────────────────────────
	async function saveCustomer(e) {
		e.preventDefault();
		try {
			setLoadingAction(true);
			if (customerModal.id) {
				await customerService.update(customerModal.id, customerModal, apiMode);
				notify(`Đã cập nhật khách hàng #${customerModal.id}`);
			} else {
				await customerService.create(customerModal, apiMode);
				notify('Đã thêm khách hàng mới');
			}
			setCustomerModal(null);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		} finally {
			setLoadingAction(false);
		}
	}

	async function deleteCustomer(c) {
		if (!window.confirm(`Xóa khách hàng ${c.name}?`)) return;
		try {
			await customerService.remove(c.id, apiMode);
			notify(`Đã xóa khách hàng #${c.id}`);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		}
	}

	// ── Cross-Service Assignment ────────────────────────────────────────
	async function handleAssign(e) {
		e.preventDefault();
		const delId = Number(assignDeliveryId || pendingOrders[0]?.id);
		const drvId = Number(assignDriverId || availDrivers[0]?.id);
		const delivery = deliveries.find((d) => Number(d.id) === delId);
		const driver = drivers.find((d) => Number(d.id) === drvId);
		if (!delivery || !driver) {
			notify('Cần ít nhất 1 đơn PENDING và 1 tài xế AVAILABLE', true);
			return;
		}
		try {
			setLoadingAction(true);
			await assignmentService.create(
				{
					deliveryId: delId,
					trackingCode: delivery.trackingCode || `#${delivery.id}`,
					driverId: drvId,
					driverName: driver.fullName,
					status: 'PICKED_UP',
					note: assignNote || 'Đã phân công giao hàng'
				},
				apiMode
			);
			await deliveryService.update(delId, { ...delivery, status: 'IN_TRANSIT' }, apiMode);
			await driverService.update(drvId, { ...driver, status: 'BUSY' }, apiMode);
			setAssignNote('');
			notify(`Đã phân công ${driver.fullName} giao đơn ${delivery.trackingCode}`);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		} finally {
			setLoadingAction(false);
		}
	}

	async function completeAssignment(asg) {
		const delivery = deliveries.find((d) => Number(d.id) === Number(asg.deliveryId));
		const driver = drivers.find((d) => Number(d.id) === Number(asg.driverId));
		try {
			setLoadingAction(true);
			const res = await assignmentService.complete(asg.id, 'Khách đã ký nhận hàng (POD)', apiMode);
			// Ở chế độ Demo local, đồng bộ thêm delivery & driver trong localStorage
			// Ở chế độ Live API, RabbitMQ Consumer trên delivery-service & driver-service tự xử lý bất đồng bộ!
			if (res.source === 'demo') {
				if (delivery) {
					await deliveryService.update(delivery.id, { ...delivery, status: 'DELIVERED' }, apiMode);
				}
				if (driver) {
					await driverService.update(driver.id, { ...driver, status: 'AVAILABLE' }, apiMode);
				}
			}
			notify(`Đơn ${asg.trackingCode} đã hoàn tất giao hàng (RestClient + RabbitMQ)!`);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		} finally {
			setLoadingAction(false);
		}
	}

	async function settlePayment(pay) {
		try {
			await paymentService.update(pay.id, { ...pay, status: 'SETTLED' }, apiMode);
			notify(`Đã đối soát COD cho đơn ${pay.trackingCode}`);
			await onRefresh();
		} catch (err) {
			notify(err.message, true);
		}
	}

	const navItems = [
		{ id: 'deliveries', icon: '📦', label: 'Đơn vận chuyển', port: ':8082', count: deliveries.length },
		{ id: 'drivers', icon: '🚚', label: 'Tài xế & Xe', port: ':8081', count: drivers.length },
		{ id: 'assignments', icon: '⚡', label: 'Điều phối & MQ', port: ':8083', count: assignments.length },
		{ id: 'customers', icon: '💳', label: 'Khách hàng & COD', port: ':8084/85', count: customers.length }
	];

	const activeMeta = navItems.find((n) => n.id === activeTab) || navItems[0];
	const upServicesCount = Object.values(SERVICES).filter((s) => health[s.key] === true).length;

	return (
		<>
		<div className="admin-workspace">
			{/* LEFT COMMAND SIDEBAR */}
			<aside className="admin-sidebar" aria-label="Menu điều hành quản trị">
				<div className="admin-sidebar__section">
					<p className="admin-sidebar__heading">Nghiệp vụ điều phối</p>
					<nav className="admin-sidebar__nav" role="tablist">
						{navItems.map((item) => (
							<button
								key={item.id}
								type="button"
								role="tab"
								aria-selected={activeTab === item.id}
								className={`admin-nav-item ${activeTab === item.id ? 'is-active' : ''}`}
								onClick={() => setActiveTab(item.id)}
							>
								<span className="admin-nav-item__icon" aria-hidden="true">{item.icon}</span>
								<span className="admin-nav-item__body">
									<span className="admin-nav-item__title">{item.label}</span>
									<span className="admin-nav-item__port mono">{item.port}</span>
								</span>
								<span className="admin-nav-item__count mono">{item.count}</span>
							</button>
						))}
					</nav>
				</div>

				<div className="admin-sidebar__section admin-sidebar__health">
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
						<p className="admin-sidebar__heading" style={{ marginBottom: 0 }}>Sức khỏe Microservices</p>
						<span className="badge badge--affirm badge--sm">{upServicesCount}/5 UP</span>
					</div>
					<div className="admin-health-list">
						{Object.values(SERVICES).map((svc) => {
							const isUp = health[svc.key];
							const dotClass =
								isUp === true
									? 'status-dot status-dot--up'
									: isUp === false
										? 'status-dot status-dot--down'
										: 'status-dot';
							return (
								<div className="admin-health-row" key={svc.key}>
									<span className={dotClass} />
									<span className="admin-health-row__name">{svc.label}</span>
									<span className="admin-health-row__state mono">
										{isUp === true ? 'ONLINE' : isUp === false ? 'OFFLINE' : '...'}
									</span>
								</div>
							);
						})}
					</div>
					<button
						type="button"
						className="button button--secondary button--sm button--full"
						style={{ marginTop: '0.85rem' }}
						onClick={onResetDemo}
					>
						Khôi phục dữ liệu mẫu
					</button>
				</div>
			</aside>

			{/* MAIN COMMAND CONTENT */}
			<div className="admin-main">
				<div className="admin-topbar-title">
					<div>
						<p className="label" style={{ color: 'var(--color-signal-bright)' }}>
							A1 Dispatch Console · Microservice {activeMeta.port}
						</p>
						<h1 style={{ fontSize: 'var(--text-h1)', marginTop: '0.2rem' }}>
							{activeMeta.icon} {activeMeta.label}
						</h1>
					</div>
					<div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
						<button type="button" className="button button--secondary button--sm" onClick={onRefresh}>
							↻ Làm mới dữ liệu
						</button>
						{activeTab === 'deliveries' && (
							<button
								type="button"
								className="button button--primary button--sm"
								onClick={() => setDeliveryModal({ ...EMPTY_DELIVERY })}
							>
								+ Tạo vận đơn mới
							</button>
						)}
						{activeTab === 'drivers' && (
							<button
								type="button"
								className="button button--primary button--sm"
								onClick={() => setDriverModal({ ...EMPTY_DRIVER })}
							>
								+ Thêm tài xế mới
							</button>
						)}
						{activeTab === 'customers' && (
							<button
								type="button"
								className="button button--primary button--sm"
								onClick={() => setCustomerModal({ ...EMPTY_CUSTOMER })}
							>
								+ Thêm khách hàng
							</button>
						)}
					</div>
				</div>

				{/* 4 Tech KPI Cards */}
				<section className="admin-kpi-grid" aria-label="Chỉ số điều hành">
					<article className="admin-kpi-card admin-kpi-card--blue">
						<div className="admin-kpi-card__top">
							<span className="admin-kpi-card__label">Tổng vận đơn</span>
							<span className="admin-kpi-card__badge">📦</span>
						</div>
						<p className="admin-kpi-card__value">{deliveries.length}</p>
						<p className="admin-kpi-card__sub">{pendingOrders.length} đơn đang chờ lấy hàng</p>
					</article>
					<article className="admin-kpi-card admin-kpi-card--cyan">
						<div className="admin-kpi-card__top">
							<span className="admin-kpi-card__label">Tài xế sẵn sàng</span>
							<span className="admin-kpi-card__badge">🚚</span>
						</div>
						<p className="admin-kpi-card__value">{availDrivers.length}</p>
						<p className="admin-kpi-card__sub">Trên tổng {drivers.length} tài xế toàn đội</p>
					</article>
					<article className="admin-kpi-card admin-kpi-card--indigo">
						<div className="admin-kpi-card__top">
							<span className="admin-kpi-card__label">Lượt điều phối</span>
							<span className="admin-kpi-card__badge">⚡</span>
						</div>
						<p className="admin-kpi-card__value">{assignments.length}</p>
						<p className="admin-kpi-card__sub">Đồng bộ RestClient + RabbitMQ</p>
					</article>
					<article className="admin-kpi-card admin-kpi-card--emerald">
						<div className="admin-kpi-card__top">
							<span className="admin-kpi-card__label">Tổng thu hộ COD</span>
							<span className="admin-kpi-card__badge">💳</span>
						</div>
						<p className="admin-kpi-card__value admin-kpi-card__value--money">{formatVND(totalCod)}</p>
						<p className="admin-kpi-card__sub">Payment Service :8085</p>
					</article>
				</section>

				<div className="admin-content-body">
					{/* TAB 1: DELIVERIES */}
					{activeTab === 'deliveries' && (
						<div>
							<div className="toolbar">
								<div className="toolbar__group">
									<input
										type="search"
										className="input-inline"
										placeholder="Tìm mã vận đơn, người gửi/nhận..."
										style={{ minWidth: '16rem' }}
										value={deliveryQuery}
										onChange={(e) => setDeliveryQuery(e.target.value)}
									/>
									<select
										className="input-inline"
										value={deliveryFilter}
										onChange={(e) => setDeliveryFilter(e.target.value)}
									>
										<option value="ALL">Tất cả trạng thái</option>
										<option value="PENDING">PENDING</option>
										<option value="ASSIGNED">ASSIGNED</option>
										<option value="IN_TRANSIT">IN_TRANSIT</option>
										<option value="DELIVERED">DELIVERED</option>
										<option value="CANCELLED">CANCELLED</option>
									</select>
								</div>
								<div className="toolbar__group">
									<button type="button" className="button button--secondary button--sm" onClick={onRefresh}>
										Tải lại
									</button>
									<button
										type="button"
										className="button button--primary button--sm"
										onClick={() => setDeliveryModal({ ...EMPTY_DELIVERY })}
									>
										+ Tạo đơn vận chuyển
									</button>
								</div>
							</div>

							<div className="panel" style={{ padding: 0 }}>
								<div className="table-wrap" tabIndex="0">
									<table className="table table--flush">
										<thead>
											<tr>
												<th>Mã đơn</th>
												<th>Người gửi</th>
												<th>Người nhận &amp; Địa chỉ</th>
												<th>Kiện hàng</th>
												<th className="table__cell--numeric">Cước</th>
												<th className="table__cell--numeric">COD</th>
												<th>Trạng thái</th>
												<th>CRUD</th>
											</tr>
										</thead>
										<tbody>
											{filteredDeliveries.length === 0 ? (
												<tr>
													<td colSpan="8">Không có đơn vận chuyển phù hợp.</td>
												</tr>
											) : (
												filteredDeliveries.map((d) => (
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
																{d.weightKg} kg · {d.serviceType}
															</span>
														</td>
														<td className="table__cell--numeric">{formatVND(d.shippingFee)}</td>
														<td className="table__cell--numeric">{formatVND(d.codAmount)}</td>
														<td>
															<StatusBadge status={d.status} />
														</td>
														<td>
															<div className="row-actions">
																<button type="button" className="btn-micro" onClick={() => setDeliveryModal({ ...d })}>
																	Sửa
																</button>
																<button
																	type="button"
																	className="btn-micro btn-micro--danger"
																	onClick={() => deleteDelivery(d)}
																	title={d.status === 'DELIVERED' ? 'Đơn đã hoàn tất không được xóa' : 'Xóa vận đơn'}
																>
																	Xóa
																</button>
															</div>
														</td>
													</tr>
												))
											)}
										</tbody>
									</table>
								</div>
							</div>
						</div>
					)}

					{/* TAB 2: DRIVERS */}
					{activeTab === 'drivers' && (
						<div>
							<div className="toolbar">
								<div className="toolbar__group">
									<input
										type="search"
										className="input-inline"
										placeholder="Tìm tên tài xế, biển số, khu vực..."
										style={{ minWidth: '16rem' }}
										value={driverQuery}
										onChange={(e) => setDriverQuery(e.target.value)}
									/>
									<select
										className="input-inline"
										value={driverFilter}
										onChange={(e) => setDriverFilter(e.target.value)}
									>
										<option value="ALL">Tất cả trạng thái</option>
										<option value="AVAILABLE">AVAILABLE</option>
										<option value="BUSY">BUSY</option>
										<option value="OFFLINE">OFFLINE</option>
									</select>
								</div>
								<div className="toolbar__group">
									<button type="button" className="button button--secondary button--sm" onClick={onRefresh}>
										Tải lại
									</button>
									<button
										type="button"
										className="button button--primary button--sm"
										onClick={() => setDriverModal({ ...EMPTY_DRIVER })}
									>
										+ Thêm tài xế
									</button>
								</div>
							</div>

							<div className="panel" style={{ padding: 0 }}>
								<div className="table-wrap" tabIndex="0">
									<table className="table table--flush">
										<thead>
											<tr>
												<th>ID</th>
												<th>Họ tên tài xế</th>
												<th>SĐT</th>
												<th>Biển số xe</th>
												<th>Phương tiện</th>
												<th>Khu vực</th>
												<th>Trạng thái</th>
												<th>CRUD</th>
											</tr>
										</thead>
										<tbody>
											{filteredDrivers.length === 0 ? (
												<tr>
													<td colSpan="8">Không có tài xế phù hợp.</td>
												</tr>
											) : (
												filteredDrivers.map((d) => (
													<tr key={d.id}>
														<th className="mono">#{d.id}</th>
														<td><strong>{d.fullName}</strong></td>
														<td className="mono">{d.phone}</td>
														<td className="mono">{d.licensePlate}</td>
														<td><span className="badge badge--outline badge--sm">{d.vehicleType}</span></td>
														<td>{d.area}</td>
														<td><StatusBadge status={d.status} /></td>
														<td>
															<div className="row-actions">
																<button type="button" className="btn-micro" onClick={() => setDriverModal({ ...d })}>
																	Sửa
																</button>
																<button
																	type="button"
																	className="btn-micro btn-micro--danger"
																	onClick={() => deleteDriver(d)}
																>
																	Xóa
																</button>
															</div>
														</td>
													</tr>
												))
											)}
										</tbody>
									</table>
								</div>
							</div>
						</div>
					)}

					{/* TAB 3: ASSIGNMENTS */}
					{activeTab === 'assignments' && (
						<div>
							<div className="panel" style={{ marginBottom: '1.5rem' }}>
								<div className="panel__head">
									<div>
										<p className="label">Quy trình liên Microservice</p>
										<h3 style={{ fontSize: 'var(--text-h3)', marginTop: '0.25rem' }}>
											Điều phối &amp; Phân công tài xế giao hàng
										</h3>
									</div>
									<span className="badge badge--signal badge--sm">RestClient + RabbitMQ</span>
								</div>

								<form className="logi-grid-form--3" style={{ alignItems: 'end' }} onSubmit={handleAssign}>
									<div className="field">
										<label className="field__label">Đơn chờ lấy hàng (PENDING)</label>
										<select
											className="field__control field__control--select"
											style={{ height: '3rem' }}
											value={assignDeliveryId}
											onChange={(e) => setAssignDeliveryId(e.target.value)}
										>
											{pendingOrders.length === 0 ? (
												<option value="">Không có đơn PENDING</option>
											) : (
												pendingOrders.map((d) => (
													<option key={d.id} value={d.id}>
														{d.trackingCode || `#${d.id}`} — {d.receiverName}
													</option>
												))
											)}
										</select>
									</div>

									<div className="field">
										<label className="field__label">Tài xế sẵn sàng (AVAILABLE)</label>
										<select
											className="field__control field__control--select"
											style={{ height: '3rem' }}
											value={assignDriverId}
											onChange={(e) => setAssignDriverId(e.target.value)}
										>
											{availDrivers.length === 0 ? (
												<option value="">Không có tài xế AVAILABLE</option>
											) : (
												availDrivers.map((d) => (
													<option key={d.id} value={d.id}>
														#{d.id} {d.fullName} ({d.area})
													</option>
												))
											)}
										</select>
									</div>

									<div className="field">
										<label className="field__label">Ghi chú điều phối</label>
										<input
											type="text"
											className="field__control"
											style={{ height: '3rem' }}
											placeholder="VD: Giao trước 17h"
											value={assignNote}
											onChange={(e) => setAssignNote(e.target.value)}
										/>
									</div>

									<div className="logi-span-full">
										<button type="submit" className="button button--primary button--md" disabled={loadingAction}>
											{loadingAction ? 'Đang xử lý...' : 'Xác nhận phân công tài xế'}
										</button>
									</div>
								</form>
							</div>

							<div className="panel" style={{ padding: 0 }}>
								<div className="table-wrap" tabIndex="0">
									<table className="table table--flush">
										<thead>
											<tr>
												<th>Mã phân công</th>
												<th>Mã vận đơn</th>
												<th>Tài xế</th>
												<th>Thời gian</th>
												<th>Ghi chú</th>
												<th>Trạng thái</th>
												<th>Hành động</th>
											</tr>
										</thead>
										<tbody>
											{assignments.map((a) => (
												<tr key={a.id}>
													<th className="mono">#{a.id}</th>
													<td className="mono"><strong>{a.trackingCode || `#${a.deliveryId}`}</strong></td>
													<td>{a.driverName || `Tài xế #${a.driverId}`}</td>
													<td className="mono">{a.assignedAt}</td>
													<td>{a.note || '—'}</td>
													<td><StatusBadge status={a.status} /></td>
													<td>
														{a.status !== 'COMPLETED' ? (
															<button
																type="button"
																className="btn-micro"
																disabled={loadingAction}
																onClick={() => completeAssignment(a)}
															>
																Xác nhận đã giao
															</button>
														) : (
															<span className="mono" style={{ fontSize: '0.75rem', color: 'var(--color-ink-3)' }}>
																Đã xong
															</span>
														)}
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							</div>
						</div>
					)}

					{/* TAB 4: CUSTOMERS & COD */}
					{activeTab === 'customers' && (
						<div className="logi-grid-2">
							{/* Customers CRUD */}
							<div className="panel" style={{ padding: 0 }}>
								<div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--color-line)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
									<div>
										<p className="label">Customer Service :8084</p>
										<h3 style={{ fontSize: 'var(--text-h3)' }}>Khách hàng / Shop ({filteredCustomers.length})</h3>
									</div>
									<div style={{ display: 'flex', gap: '0.5rem' }}>
										<input
											type="search"
											className="input-inline"
											placeholder="Tìm tên, SĐT..."
											value={customerQuery}
											onChange={(e) => setCustomerQuery(e.target.value)}
										/>
										<button
											type="button"
											className="button button--primary button--sm"
											onClick={() => setCustomerModal({ ...EMPTY_CUSTOMER })}
										>
											+ Thêm
										</button>
									</div>
								</div>
								<div className="table-wrap" tabIndex="0">
									<table className="table table--flush table--compact">
										<thead>
											<tr>
												<th>Khách hàng</th>
												<th>Liên hệ</th>
												<th>Địa chỉ</th>
												<th>Loại</th>
												<th>CRUD</th>
											</tr>
										</thead>
										<tbody>
											{filteredCustomers.map((c) => (
												<tr key={c.id}>
													<th>{c.name}</th>
													<td className="mono" style={{ fontSize: '0.75rem' }}>
														{c.phone}
														<br />
														{c.email}
													</td>
													<td>{c.defaultAddress}</td>
													<td><span className="badge badge--outline badge--sm">{c.type}</span></td>
													<td>
														<div className="row-actions">
															<button type="button" className="btn-micro" onClick={() => setCustomerModal({ ...c })}>
																Sửa
															</button>
															<button type="button" className="btn-micro btn-micro--danger" onClick={() => deleteCustomer(c)}>
																Xóa
															</button>
														</div>
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							</div>

							{/* Payments */}
							<div className="panel" style={{ padding: 0 }}>
								<div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--color-line)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
									<div>
										<p className="label">Payment Service :8085</p>
										<h3 style={{ fontSize: 'var(--text-h3)' }}>Đối soát cước &amp; COD ({filteredPayments.length})</h3>
									</div>
									<select
										className="input-inline"
										value={paymentFilter}
										onChange={(e) => setPaymentFilter(e.target.value)}
									>
										<option value="ALL">Tất cả trạng thái</option>
										<option value="UNPAID">UNPAID</option>
										<option value="PENDING_COLLECT">PENDING_COLLECT</option>
										<option value="SETTLED">SETTLED</option>
									</select>
								</div>
								<div className="table-wrap" tabIndex="0">
									<table className="table table--flush table--compact">
										<thead>
											<tr>
												<th>Mã đơn</th>
												<th className="table__cell--numeric">Cước</th>
												<th className="table__cell--numeric">COD</th>
												<th>Trạng thái</th>
												<th>Đối soát</th>
											</tr>
										</thead>
										<tbody>
											{filteredPayments.map((p) => (
												<tr key={p.id}>
													<th className="mono">{p.trackingCode || `#${p.deliveryId}`}</th>
													<td className="table__cell--numeric">{formatVND(p.shippingFee)}</td>
													<td className="table__cell--numeric">{formatVND(p.codAmount)}</td>
													<td><StatusBadge status={p.status} /></td>
													<td>
														{p.status !== 'SETTLED' ? (
															<button type="button" className="btn-micro" onClick={() => settlePayment(p)}>
																Đối soát
															</button>
														) : (
															<span className="mono" style={{ fontSize: '0.75rem', color: 'var(--color-ink-3)' }}>OK</span>
														)}
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>

			{/* MODAL DRIVER */}
			{driverModal && (
				<div
					style={{
						position: 'fixed',
						inset: 0,
						zIndex: 80,
						backgroundColor: 'rgb(7 17 31 / 0.65)',
						backdropFilter: 'blur(4px)',
						display: 'grid',
						placeItems: 'center',
						padding: '1rem'
					}}
				>
					<form className="logi-modal" style={{ display: 'block' }} onSubmit={saveDriver}>
						<div className="logi-modal__head">
							<h3 style={{ fontSize: 'var(--text-h3)', color: '#fff' }}>
								{driverModal.id ? `Cập nhật tài xế #${driverModal.id}` : 'Thêm tài xế mới'}
							</h3>
							<button
								type="button"
								className="btn-micro"
								style={{ color: '#fff', borderColor: 'var(--paper-30)' }}
								onClick={() => setDriverModal(null)}
							>
								Đóng
							</button>
						</div>
						<div className="logi-modal__body logi-grid-form">
							<div className="field">
								<label className="field__label">Họ tên tài xế</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={driverModal.fullName}
									onChange={(e) => setDriverModal({ ...driverModal, fullName: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Số điện thoại (10-11 số)</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={driverModal.phone}
									onChange={(e) => setDriverModal({ ...driverModal, phone: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Biển số xe</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={driverModal.licensePlate}
									onChange={(e) => setDriverModal({ ...driverModal, licensePlate: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Loại xe</label>
								<select
									className="field__control field__control--select"
									style={{ height: '2.75rem' }}
									value={driverModal.vehicleType}
									onChange={(e) => setDriverModal({ ...driverModal, vehicleType: e.target.value })}
								>
									<option value="MOTORBIKE">MOTORBIKE</option>
									<option value="VAN">VAN</option>
									<option value="TRUCK">TRUCK</option>
								</select>
							</div>
							<div className="field">
								<label className="field__label">Khu vực</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={driverModal.area}
									onChange={(e) => setDriverModal({ ...driverModal, area: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Trạng thái</label>
								<select
									className="field__control field__control--select"
									style={{ height: '2.75rem' }}
									value={driverModal.status}
									onChange={(e) => setDriverModal({ ...driverModal, status: e.target.value })}
								>
									<option value="AVAILABLE">AVAILABLE</option>
									<option value="BUSY">BUSY</option>
									<option value="OFFLINE">OFFLINE</option>
								</select>
							</div>
						</div>
						<div className="logi-modal__foot">
							<button type="button" className="button button--secondary button--sm" onClick={() => setDriverModal(null)}>
								Hủy
							</button>
							<button type="submit" className="button button--primary button--sm" disabled={loadingAction}>
								{loadingAction ? 'Đang lưu...' : 'Lưu tài xế'}
							</button>
						</div>
					</form>
				</div>
			)}

			{/* MODAL DELIVERY */}
			{deliveryModal && (
				<div
					style={{
						position: 'fixed',
						inset: 0,
						zIndex: 80,
						backgroundColor: 'rgb(7 17 31 / 0.65)',
						backdropFilter: 'blur(4px)',
						display: 'grid',
						placeItems: 'center',
						padding: '1rem'
					}}
				>
					<form className="logi-modal" style={{ display: 'block', maxHeight: '90vh', overflowY: 'auto' }} onSubmit={saveDelivery}>
						<div className="logi-modal__head">
							<h3 style={{ fontSize: 'var(--text-h3)', color: '#fff' }}>
								{deliveryModal.id ? `Cập nhật vận đơn #${deliveryModal.id}` : 'Tạo đơn vận chuyển mới'}
							</h3>
							<button
								type="button"
								className="btn-micro"
								style={{ color: '#fff', borderColor: 'var(--paper-30)' }}
								onClick={() => setDeliveryModal(null)}
							>
								Đóng
							</button>
						</div>
						<div className="logi-modal__body logi-grid-form">
							<div className="field">
								<label className="field__label">Người gửi</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={deliveryModal.senderName}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, senderName: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">SĐT người gửi</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={deliveryModal.senderPhone}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, senderPhone: e.target.value })}
									required
								/>
							</div>
							<div className="field logi-span-full">
								<label className="field__label">Địa chỉ lấy hàng</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={deliveryModal.pickupAddress}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, pickupAddress: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Người nhận</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={deliveryModal.receiverName}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, receiverName: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">SĐT người nhận</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={deliveryModal.receiverPhone}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, receiverPhone: e.target.value })}
									required
								/>
							</div>
							<div className="field logi-span-full">
								<label className="field__label">Địa chỉ giao hàng</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={deliveryModal.deliveryAddress}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, deliveryAddress: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Mô tả kiện hàng</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={deliveryModal.packageDesc}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, packageDesc: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Khối lượng (kg)</label>
								<input
									type="number"
									step="0.1"
									min="0.1"
									className="field__control"
									style={{ height: '2.75rem' }}
									value={deliveryModal.weightKg}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, weightKg: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Dịch vụ</label>
								<select
									className="field__control field__control--select"
									style={{ height: '2.75rem' }}
									value={deliveryModal.serviceType}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, serviceType: e.target.value })}
								>
									<option value="STANDARD">STANDARD</option>
									<option value="EXPRESS">EXPRESS</option>
								</select>
							</div>
							<div className="field">
								<label className="field__label">COD (VNĐ)</label>
								<input
									type="number"
									step="1000"
									min="0"
									className="field__control"
									style={{ height: '2.75rem' }}
									value={deliveryModal.codAmount}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, codAmount: e.target.value })}
								/>
							</div>
							<div className="field logi-span-full">
								<label className="field__label">Trạng thái</label>
								<select
									className="field__control field__control--select"
									style={{ height: '2.75rem' }}
									value={deliveryModal.status}
									onChange={(e) => setDeliveryModal({ ...deliveryModal, status: e.target.value })}
								>
									<option value="PENDING">PENDING</option>
									<option value="ASSIGNED">ASSIGNED</option>
									<option value="IN_TRANSIT">IN_TRANSIT</option>
									<option value="DELIVERED">DELIVERED</option>
									<option value="CANCELLED">CANCELLED</option>
								</select>
							</div>
						</div>
						<div className="logi-modal__foot">
							<button type="button" className="button button--secondary button--sm" onClick={() => setDeliveryModal(null)}>
								Hủy
							</button>
							<button type="submit" className="button button--primary button--sm" disabled={loadingAction}>
								{loadingAction ? 'Đang lưu...' : 'Lưu vận đơn'}
							</button>
						</div>
					</form>
				</div>
			)}

			{/* MODAL CUSTOMER */}
			{customerModal && (
				<div
					style={{
						position: 'fixed',
						inset: 0,
						zIndex: 80,
						backgroundColor: 'rgb(7 17 31 / 0.65)',
						backdropFilter: 'blur(4px)',
						display: 'grid',
						placeItems: 'center',
						padding: '1rem'
					}}
				>
					<form className="logi-modal" style={{ display: 'block' }} onSubmit={saveCustomer}>
						<div className="logi-modal__head">
							<h3 style={{ fontSize: 'var(--text-h3)', color: '#fff' }}>
								{customerModal.id ? `Cập nhật khách hàng #${customerModal.id}` : 'Thêm khách hàng / Shop mới'}
							</h3>
							<button
								type="button"
								className="btn-micro"
								style={{ color: '#fff', borderColor: 'var(--paper-30)' }}
								onClick={() => setCustomerModal(null)}
							>
								Đóng
							</button>
						</div>
						<div className="logi-modal__body logi-grid-form">
							<div className="field">
								<label className="field__label">Tên khách hàng / Shop</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={customerModal.name}
									onChange={(e) => setCustomerModal({ ...customerModal, name: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Số điện thoại</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={customerModal.phone}
									onChange={(e) => setCustomerModal({ ...customerModal, phone: e.target.value })}
									required
								/>
							</div>
							<div className="field">
								<label className="field__label">Email</label>
								<input
									type="email"
									className="field__control"
									style={{ height: '2.75rem' }}
									value={customerModal.email || ''}
									onChange={(e) => setCustomerModal({ ...customerModal, email: e.target.value })}
								/>
							</div>
							<div className="field">
								<label className="field__label">Loại khách hàng</label>
								<select
									className="field__control field__control--select"
									style={{ height: '2.75rem' }}
									value={customerModal.type}
									onChange={(e) => setCustomerModal({ ...customerModal, type: e.target.value })}
								>
									<option value="SHOP">SHOP</option>
									<option value="ENTERPRISE">ENTERPRISE</option>
									<option value="INDIVIDUAL">INDIVIDUAL</option>
								</select>
							</div>
							<div className="field logi-span-full">
								<label className="field__label">Địa chỉ lấy hàng mặc định</label>
								<input
									className="field__control"
									style={{ height: '2.75rem' }}
									value={customerModal.defaultAddress}
									onChange={(e) => setCustomerModal({ ...customerModal, defaultAddress: e.target.value })}
									required
								/>
							</div>
						</div>
						<div className="logi-modal__foot">
							<button type="button" className="button button--secondary button--sm" onClick={() => setCustomerModal(null)}>
								Hủy
							</button>
							<button type="submit" className="button button--primary button--sm" disabled={loadingAction}>
								{loadingAction ? 'Đang lưu...' : 'Lưu khách hàng'}
							</button>
						</div>
					</form>
				</div>
			)}
		</>
	);
}
