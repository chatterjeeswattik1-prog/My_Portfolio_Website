import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { execSync } from 'node:child_process';

// Build stamp shown in the footer and the "This site" section.
// Jenkins sets GIT_COMMIT; locally we ask git, and fall back to "local".
function sha() {
  const env = process.env.GIT_COMMIT || process.env.VERCEL_GIT_COMMIT_SHA;
  if (env) return env.slice(0, 7);
  try { return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return 'local'; }
}

// `npm run build` -> normal multi-file build (Vercel / S3 / Nginx)
// `npm run build:single` -> one self-contained index.html (offline preview)
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  define: {
    __BUILD_SHA__: JSON.stringify(sha()),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    chunkSizeWarningLimit: 900,
    rollupOptions:
      mode === 'single'
        ? {}
        : { output: { manualChunks: { three: ['three'], react: ['react', 'react-dom'] } } },
  },
}));
