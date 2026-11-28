#!/usr/bin/env node
// Save the screenshots and facts of a film: start a recording stage, run <folder>/shots.ts in
// Chromium against the real admin app on it, and stop the stage.
//
//   node tools/video-record/record.mjs docs/videos/NN-journey-name            a new stage, numbered NN
//   node tools/video-record/record.mjs docs/videos/NN-journey-name --stage 7  on stage 7 instead
//   node tools/video-record/record.mjs docs/videos/NN-journey-name --attach   on a stage already running (stage.mjs NN)
//   node tools/video-record/record.mjs docs/videos/NN-journey-name --keep     leave the stage running afterwards
//
// Not a test and not a sweep (docs/videos/README.md): it compares nothing. Every stage starts
// from a database made, migrated and seeded for it, so a film is recorded from nothing each
// time and two films can be recorded at once. Build first: tools/video-record/README.md.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addresses } from './stage/stage.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const folder = path.resolve(args[0] ?? '');
if (!args[0] || !fs.existsSync(path.join(folder, 'shots.ts'))) {
  console.error('usage: node tools/video-record/record.mjs <video folder with a shots.ts> [--stage <n>] [--attach] [--keep]');
  process.exit(2);
}
const n = flag('--stage') ? Number(args[args.indexOf('--stage') + 1]) : Number(/^\d+/.exec(path.basename(folder))?.[0] ?? 0);
const modules = path.join(root, 'frontend', 'node_modules');

let daemon = null, info;
if (flag('--attach')) {
  info = await (await fetch(addresses(n).control)).json();
} else {
  daemon = spawn(process.execPath, [path.join(here, 'stage', 'stage.mjs'), String(n)], { stdio: ['ignore', 'pipe', 'inherit'] });
  info = await new Promise((resolve, reject) => {
    let out = '';
    daemon.stdout.on('data', (chunk) => {
      out += chunk;
      const ready = /^ready (.*)$/m.exec(out);
      if (ready) resolve(JSON.parse(ready[1]));
    });
    daemon.on('exit', (code) => reject(new Error(`the stage stopped before it was ready (exit ${code})`)));
  }).catch((error) => { console.error(`record: ${error.message}`); process.exit(1); });
  console.log(`stage ${n}: ${info.web} (admin), ${info.api} (API), database ${info.database}`);
}

// The pictures and facts of the last recording never survive into this one.
fs.rmSync(path.join(folder, 'shots'), { recursive: true, force: true });
fs.rmSync(path.join(folder, 'facts.js'), { force: true });

const run = spawnSync(
  process.execPath,
  [path.join(modules, '@playwright', 'test', 'cli.js'), 'test', '-c', path.join(here, 'playwright.config.ts'), '--trace', 'off'],
  { cwd: path.join(root, 'frontend'), env: { ...process.env, KERYX_VIDEO_DIR: folder, KERYX_STAGE_INFO: JSON.stringify(info), NODE_PATH: modules }, stdio: 'inherit' },
);
if (run.status === 0) {
  const shots = path.join(folder, 'shots');
  const saved = fs.existsSync(shots) ? fs.readdirSync(shots).filter((f) => f.endsWith('.png')) : [];
  console.log(`${saved.length} PNG in ${shots}${fs.existsSync(path.join(folder, 'facts.js')) ? ', and facts.js' : ''}`);
}
if (daemon && !flag('--keep')) {
  daemon.kill('SIGTERM');
  await new Promise((done) => daemon.once('exit', done));
} else if (daemon) {
  console.log(`stage ${n} is still running (pid ${daemon.pid}); stop it with: kill ${daemon.pid}`);
  daemon.unref();
  daemon.stdout.destroy();
}
process.exit(run.status ?? 1);
