import { defineConfig, loadEnv } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import tailwindcss from '@tailwindcss/vite';
import { developmentConfig } from './scripts/dev/config.ts';
export default defineConfig(({ command, mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const development =
    command === 'serve' && (env.CYTOKINE_MODE || env.CYTOKINE_BFF_ORIGIN)
      ? developmentConfig(env)
      : null;
  return {
    plugins: [
      tailwindcss(),
      sveltekit({
        adapter: adapter({ fallback: '200.html' }),
        csp: {
          mode: 'hash',
          directives: {
            'default-src': ['self'],
            'script-src': ['self'],
            'style-src': ['self', 'unsafe-inline'],
            'connect-src': ['self'],
            'img-src': ['self'],
            'object-src': ['none'],
            'base-uri': ['self'],
            'form-action': ['self'],
          },
        },
        compilerOptions: { dev: command === 'serve' },
      }),
    ],
    define: { __DEMO__: JSON.stringify(command === 'serve' && development?.mode === 'mock') },
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      proxy: development
        ? { '/api/v1': { target: development.origin, changeOrigin: false } }
        : undefined,
    },
    preview: { host: '127.0.0.1' },
  };
});
