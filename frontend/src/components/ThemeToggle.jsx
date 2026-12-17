import { useEffect, useState } from 'react';

export default function ThemeToggle({ variant = 'dark' }) {
	const [theme, setTheme] = useState(() => localStorage.getItem('a1_theme') || 'light');

	useEffect(() => {
		if (theme === 'dark') {
			document.documentElement.setAttribute('data-theme', 'dark');
		} else {
			document.documentElement.removeAttribute('data-theme');
		}
		localStorage.setItem('a1_theme', theme);
	}, [theme]);

	const btnClass =
		variant === 'client'
			? 'button button--secondary button--sm'
			: 'button button--outline-light button--sm';

	return (
		<button
			type="button"
			className={btnClass}
			onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
			title="Chuyển giao diện Sáng / Tối"
		>
			{theme === 'dark' ? '☀ Sáng' : '🌙 Tối'}
		</button>
	);
}
