import { defineConfig } from '@playwright/test';

const dev = process.env.TEST_DEV === '1';
const port = dev ? 4328 : 4329;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  use: { baseURL, browserName: 'chromium' },
  webServer: {
    command: dev
      ? `npm run dev -- --hostname 127.0.0.1 --port ${port}`
      : `npm run preview -- --ip 127.0.0.1 --port ${port}`,
    url: `${baseURL}/docs/`,
    timeout: 60_000,
    env: { NEXT_TELEMETRY_DISABLED: '1', WRANGLER_SEND_METRICS: 'false' },
  },
});
