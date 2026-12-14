import { defineConfig } from 'vite';

// The static files in this project root are the final production build output
// of the app (built upstream with OpenAI Codex). Vite must only serve them
// as-is, never re-transform them.
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
  plugins: [
    {
      name: 'serve-prebuilt-as-is',
      apply: 'serve',
      transform() {
        return null;
      },
    },
  ],
});
