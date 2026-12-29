import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 4173,
    host: true,
  },
  preview: {
    port: 4173,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/lucide-react')) {
            return 'vendor';
          }
          if (id.includes('src/data/verse-timestamps.json')) {
            return 'data-timestamps';
          }
          if (
            id.includes('src/data/signbank-ufsc-terms.json') ||
            id.includes('src/data/ufv-capes-terms.json')
          ) {
            return 'data-univ-dicts';
          }
          if (
            id.includes('src/data/hellen-biblia-terms.json') ||
            id.includes('src/data/felipe-souza-terms.json') ||
            id.includes('src/data/sign-clips.json') ||
            id.includes('src/data/glossary-terms.json')
          ) {
            return 'data-yt-dicts';
          }
          if (id.includes('src/data/videos.json') || id.includes('src/data/glossary.json')) {
            return 'data-catalog';
          }
        },
      },
    },
  },
});
