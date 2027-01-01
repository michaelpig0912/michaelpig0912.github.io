import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({ mode }) => {
  const bundled = mode === 'portable'
  return {
    plugins: [react()],
    base: bundled || mode === 'pages' ? './' : '/',
    define: bundled
      ? {
          'import.meta.env.VITE_FIREBASE_API_KEY': '""',
          'import.meta.env.VITE_FIREBASE_PROJECT_ID': '""',
          'import.meta.env.VITE_FIREBASE_AUTH_DOMAIN': '""',
          'import.meta.env.VITE_FIREBASE_APP_ID': '""',
        }
      : {},
    build: {
      target: 'es2020',
      manifest: true,
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: bundled ? 2250 : 605,
      outDir: bundled ? 'dist-portable' : mode === 'pages' ? 'dist-pages' : 'dist',
      ...(bundled
        ? {
            cssCodeSplit: false,
            modulePreload: false,
            rollupOptions: { output: { format: 'iife' as const, inlineDynamicImports: true } },
          }
        : {}),
    },
    server: { port: 5173, strictPort: false },
    preview: { port: 4173, strictPort: false },
  }
})
