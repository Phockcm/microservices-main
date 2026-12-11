import { useEffect, useRef } from 'react';

export default function HeroParticles() {
	const canvasRef = useRef(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let animationId;
		let width = 0;
		let height = 0;

		const nodes = Array.from({ length: 34 }, () => ({
			x: Math.random(),
			y: Math.random(),
			vx: (Math.random() - 0.5) * 0.0007,
			vy: (Math.random() - 0.5) * 0.0007,
			r: 1.5 + Math.random() * 1.8
		}));

		function resize() {
			const rect = canvas.parentElement?.getBoundingClientRect();
			width = Math.max(300, Math.floor(rect?.width || 960));
			height = Math.max(240, Math.floor(rect?.height || 420));
			canvas.width = width;
			canvas.height = height;
		}

		function draw() {
			ctx.clearRect(0, 0, width, height);

			for (let i = 0; i < nodes.length; i++) {
				const n = nodes[i];
				n.x += n.vx;
				n.y += n.vy;
				if (n.x < 0 || n.x > 1) n.vx *= -1;
				if (n.y < 0 || n.y > 1) n.vy *= -1;

				const px = n.x * width;
				const py = n.y * height;

				for (let j = i + 1; j < nodes.length; j++) {
					const m = nodes[j];
					const mx = m.x * width;
					const my = m.y * height;
					const dist = Math.hypot(px - mx, py - my);
					if (dist < 135) {
						const alpha = (1 - dist / 135) * 0.25;
						ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
						ctx.lineWidth = 1;
						ctx.beginPath();
						ctx.moveTo(px, py);
						ctx.lineTo(mx, my);
						ctx.stroke();
					}
				}

				ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
				ctx.beginPath();
				ctx.arc(px, py, n.r, 0, Math.PI * 2);
				ctx.fill();
			}

			animationId = window.requestAnimationFrame(draw);
		}

		resize();
		draw();
		window.addEventListener('resize', resize);

		return () => {
			window.cancelAnimationFrame(animationId);
			window.removeEventListener('resize', resize);
		};
	}, []);

	return (
		<canvas
			ref={canvasRef}
			aria-hidden="true"
			style={{
				position: 'absolute',
				inset: 0,
				width: '100%',
				height: '100%',
				pointerEvents: 'none',
				opacity: 0.85
			}}
		/>
	);
}
