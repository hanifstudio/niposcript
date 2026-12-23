import { defineConfig, devices } from '@playwright/test'

const inCi = Boolean(process.env.CI)
const url = `http://localhost:${process.env.PORT ?? 4173}`

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: inCi,
  retries: inCi ? 1 : 0,
  reporter: inCi ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, trace: 'on-first-retry' },
  // Tests run against the production build, because that is what visitors get.
  // A running server may belong to another project or an older build, so it is never reused.
  webServer: { command: 'pnpm preview', url, reuseExistingServer: false },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
})
