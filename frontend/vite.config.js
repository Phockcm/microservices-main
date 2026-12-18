import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
	plugins: [react()],
	preview: { proxy: { '/api': 'http://127.0.0.1:8080' } },
	server: {
		port: 5173,
		strictPort: true,
		proxy: { '/api': 'http://127.0.0.1:8080' }
	}
});
