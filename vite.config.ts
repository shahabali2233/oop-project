import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The sandbox preview serves the app from <port>-<sandbox id>.<domain>, and the
// sandbox id rotates, so we allow the whole host family instead of one host.
const sandboxHostDomain = process.env.BASE44_SANDBOX_HOST_DOMAIN;
const pollForChanges = Boolean(process.env.CHOKIDAR_USEPOLLING);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: sandboxHostDomain ? [`.${sandboxHostDomain}`] : [],
    watch: pollForChanges ? { usePolling: true, interval: 400 } : undefined,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
});
