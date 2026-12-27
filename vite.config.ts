import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function githubPagesSpaFallback(): Plugin {
  let outDir = 'dist';
  return {
    name: 'zera-gh-pages-404',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexFile = path.join(outDir, 'index.html');
      const fallbackFile = path.join(outDir, '404.html');
      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, fallbackFile);
      }
    },
  };
}

export default defineConfig(({ command, isPreview }) => {
  const defaultBase = command === 'build' || Boolean(isPreview) ? '/zera-language/' : '/';
  const rawBase = process.env.VITE_BASE_PATH || defaultBase;
  const base = rawBase.replace(/\/+$/, '') + '/';

  return {
    base,
    plugins: [react(), githubPagesSpaFallback()],
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            codemirror: ['@codemirror/view', '@codemirror/state', '@codemirror/language', '@lezer/highlight'],
          },
        },
      },
    },
  };
});
