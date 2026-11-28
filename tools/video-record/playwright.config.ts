import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/**
 * Saves the screenshots of a film (docs/videos/README.md, "Screenshots"). It is not a test run
 * and not a sweep: it borrows Playwright to drive Chromium through the real admin app on a
 * recording stage and save pictures of it. The film folder's `shots.ts` says what to do. Neither
 * `npm run e2e` nor CI reads this file. Run it with `node tools/video-record/record.mjs <folder>`.
 */
const folder = process.env['KERYX_VIDEO_DIR'];
const stage = JSON.parse(process.env['KERYX_STAGE_INFO'] ?? 'null');
if (!folder || !stage) throw new Error('Run this through tools/video-record/record.mjs <video folder>.');
const root = path.resolve(__dirname, '..', '..');

export default defineConfig({
  testDir: path.resolve(root, folder),
  testMatch: 'shots.ts',
  outputDir: path.resolve(root, '.cache', 'video-record', String(stage.n)),
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  // A film waits on real work: a run the worker executes, a slot the schedule reaches.
  timeout: 15 * 60_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: stage.web,
    locale: 'en-CA',
    timezoneId: 'America/Toronto',
    trace: 'off',
  },
  // Chromium only (AGENTS.md). Double density, the desktop window, the light theme and no motion
  // are the defaults; `frame(page, 'XS', 'dark')` in shots.ts changes the window and the theme.
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 2,
        colorScheme: 'light',
        contextOptions: { reducedMotion: 'reduce' },
      },
    },
  ],
});
