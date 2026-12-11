/**
 * Mock Authentication (Lab 05 - Câu D.3)
 * Tập trung thông tin tài khoản giả lập tại một vị trí để thuận tiện
 * thay thế bằng Auth Service / Spring Security / JWT ở các Lab tiếp theo.
 */

export const MOCK_USERS = [
	{
		id: 1,
		username: 'admin',
		fullName: 'Quản trị viên (Châu Minh Khoa)',
		role: 'Admin'
	},
	{
		id: 2,
		username: 'dispatcher',
		fullName: 'Nhân viên điều phối',
		role: 'Staff'
	},
	{
		id: 3,
		username: 'ktech',
		fullName: 'Shop Công Nghệ K-Tech',
		role: 'Client'
	}
];

const STORAGE_KEY = 'a1_express_mock_user_v1';

export const getCurrentUser = () => {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (raw) {
			const parsed = JSON.parse(raw);
			if (parsed && parsed.username) return parsed;
		}
	} catch (_) {}
	return MOCK_USERS[0];
};

export const loginMock = (usernameOrRole) => {
	const found =
		MOCK_USERS.find(
			(u) =>
				u.username.toLowerCase() === String(usernameOrRole).toLowerCase() ||
				u.role.toLowerCase() === String(usernameOrRole).toLowerCase()
		) || MOCK_USERS[0];
	localStorage.setItem(STORAGE_KEY, JSON.stringify(found));
	return found;
};

export const logoutMock = () => {
	localStorage.removeItem(STORAGE_KEY);
	return MOCK_USERS[2];
};
