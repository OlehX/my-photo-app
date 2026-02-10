import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit(),tailwindcss()],
	server: {
		host: '0.0.0.0', // Listen on all network interfaces
		port: 5173, // Default SvelteKit port
	}
});
      
