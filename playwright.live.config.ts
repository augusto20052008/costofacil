import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e-live',
  timeout: 75_000,
  use: { baseURL: process.env.COSTOFACIL_TEST_URL },
})
