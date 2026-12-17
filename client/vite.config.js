import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
export default defineConfig({
  plugins: [react(), tailwind()],
  server: {
    host: '127.0.0.1',
    strictPort: true,
    fs: {
      allow: [
        resolve(import.meta.dirname, '../shared'),
        import.meta.dirname,
        resolve(import.meta.dirname, '../node_modules'),
      ],
    },
    proxy: { '/api': 'http://127.0.0.1:5000' },
  },
});
