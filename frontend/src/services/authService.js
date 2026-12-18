/**
 * Authentication Layer (Mock Auth + Local Customer Registration)
 * Tập trung tại một vị trí để thuận tiện thay thế bằng Auth Service / JWT sau này.
 */

export const MOCK_USERS = [
	{
		id: 3,
		username: 'ktech',
		password: '123456',
		fullName: 'Shop Công Nghệ K-Tech',
		phone: '0909111222',
		email: 'ktech@shop.vn',
		role: 'Client'
	},
	{
		id: 2,
		username: 'dispatcher',
		password: '123456',
		fullName: 'Nhân viên điều phối',
		phone: '0911000222',
		email: 'dispatch@a1express.vn',
		role: 'Staff'
	},
	{
		id: 1,
		username: 'admin',
		password: 'admin123',
		fullName: 'Quản trị viên (Châu Minh Khoa)',
		phone: '0901000999',
		email: 'admin@a1express.vn',
		role: 'Admin'
	}
];

const SESSION_KEY = 'a1_express_auth_session_v2';
const REGISTERED_KEY = 'a1_express_registered_clients_v1';

function getRegisteredUsers() {
	try {
		const raw = localStorage.getItem(REGISTERED_KEY);
		const list = raw ? JSON.parse(raw) : [];
		return Array.isArray(list) ? list : [];
	} catch (_) {
		return [];
	}
}

export function getAllAuthUsers() {
	return [...MOCK_USERS, ...getRegisteredUsers()];
}

export const getCurrentUser = () => {
	try {
		const raw = localStorage.getItem(SESSION_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (parsed && parsed.username && parsed.role) return parsed;
		}
	} catch (_) {}
	// Mặc định khi mới vào web là chưa đăng nhập (khách vãng lai), không tự vào quyền Admin
	return null;
};

function persistSession(user) {
	const safeUser = {
		id: user.id,
		username: user.username,
		fullName: user.fullName,
		phone: user.phone || '',
		email: user.email || '',
		role: user.role
	};
	localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
	return safeUser;
}

export const loginWithCredentials = (identifier, password) => {
	const idNorm = String(identifier || '').trim().toLowerCase();
	const pass = String(password || '');

	if (!idNorm || !pass) {
		throw new Error('Vui lòng nhập đầy đủ tên đăng nhập/email và mật khẩu.');
	}

	const found = getAllAuthUsers().find(
		(u) =>
			u.username.toLowerCase() === idNorm ||
			(u.email && u.email.toLowerCase() === idNorm) ||
			(u.phone && u.phone === idNorm)
	);

	if (!found || found.password !== pass) {
		throw new Error('Tên đăng nhập hoặc mật khẩu không chính xác.');
	}

	return persistSession(found);
};

export const registerCustomerAccount = ({ fullName, username, phone, email, password }) => {
	const cleanName = String(fullName || '').trim();
	const cleanUser = String(username || '').trim().toLowerCase();
	const cleanPhone = String(phone || '').trim();
	const cleanEmail = String(email || '').trim().toLowerCase();
	const cleanPass = String(password || '');

	if (!cleanName || !cleanUser || !cleanPhone || !cleanPass) {
		throw new Error('Vui lòng điền đầy đủ họ tên, tên đăng nhập, số điện thoại và mật khẩu.');
	}
	if (cleanUser.length < 3) {
		throw new Error('Tên đăng nhập phải có ít nhất 3 ký tự.');
	}
	if (cleanPass.length < 6) {
		throw new Error('Mật khẩu phải có ít nhất 6 ký tự.');
	}

	const existing = getAllAuthUsers().find(
		(u) =>
			u.username.toLowerCase() === cleanUser ||
			(cleanEmail && u.email && u.email.toLowerCase() === cleanEmail)
	);
	if (existing) {
		throw new Error('Tên đăng nhập hoặc email đã được sử dụng.');
	}

	const registered = getRegisteredUsers();
	const newUser = {
		id: Date.now(),
		username: cleanUser,
		password: cleanPass,
		fullName: cleanName,
		phone: cleanPhone,
		email: cleanEmail,
		role: 'Client'
	};
	localStorage.setItem(REGISTERED_KEY, JSON.stringify([...registered, newUser]));
	return persistSession(newUser);
};

export const loginMock = (usernameOrRole) => {
	const q = String(usernameOrRole || '').trim().toLowerCase();
	const found =
		getAllAuthUsers().find(
			(u) => u.username.toLowerCase() === q || u.role.toLowerCase() === q
		) || MOCK_USERS[0];
	return persistSession(found);
};

export const logoutMock = () => {
	localStorage.removeItem(SESSION_KEY);
	return null;
};

export const isAdminOrStaff = (user) =>
	Boolean(user && (user.role === 'Admin' || user.role === 'Staff'));
