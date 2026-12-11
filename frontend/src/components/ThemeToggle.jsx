import { useEffect, useState } from 'react';

export default function ThemeToggle() {
	const [theme, setTheme] = useState(() => localStorage.getItem('a1_theme') || 'light');

	useEffect(() => {
		if (theme === 'dark') {
			document.documentElement.setAttribute('data-theme', 'dark');
		} else {
			document.documentElement.removeAttribute('data-theme');
		}
		localStorage.setItem('a1_theme', theme);
	}, [theme]);

	return (
		<button
			type="button"
			className="button button--outline-light button--sm"
			onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
			title="Chuyển giao diện Sáng / Tối"
		>
			{theme === 'dark' ? '☀ Sáng' : '🌙 Tối'}
		</button>
	);
}
