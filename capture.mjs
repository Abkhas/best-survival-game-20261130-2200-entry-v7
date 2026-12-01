// capture.mjs — EMBER HARVEST: take the four screenshots.
// One job: render each shot of the game in a headless browser and save it
// as a JPEG under screenshots/. The shots are real renders of the game's own
// code (file://, no network), frozen by ?shot= so a shot is the same every
// time it loads. Each JPEG must be <= 256 KiB, 1280x800.
//
// Run: node capture.mjs  (from the repo root)

import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const HS = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell';
const SHOTS = [
  { shot: 'cover', out: '01-cover.jpg' },
  { shot: 'decision', out: '02-night.jpg' },
  { shot: 'ledger', out: '03-ledger.jpg' },
  { shot: 'dawn', out: '04-dawn.jpg' },
];

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: 'pipe', timeout: 90000 });
}

for (const { shot, out } of SHOTS) {
  const png = join('/tmp', 'ember-' + shot + '.png');
  const url = 'file://' + join(here, 'game', 'index.html') + '?shot=' + shot;
  run(HS, ['--headless', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--window-size=1280,800', '--virtual-time-budget=4000',
    '--screenshot=' + png, url]);
  // JPEG at a quality that keeps the file under 256 KiB; step down if needed.
  let q = 82;
  for (;;) {
    run('ffmpeg', ['-y', '-v', 'error', '-i', png, '-q:v', String(q),
      join(here, 'screenshots', out)]);
    const bytes = statSync(join(here, 'screenshots', out)).size;
    console.log(shot.padEnd(9), out, bytes + ' B', 'q=' + q, bytes <= 262144 ? 'OK' : 'TOO BIG');
    if (bytes <= 262144 || q <= 40) break;
    q -= 10;
  }
}
console.log('done. screenshots/ now holds:', SHOTS.map(s => s.out).join(', '));
