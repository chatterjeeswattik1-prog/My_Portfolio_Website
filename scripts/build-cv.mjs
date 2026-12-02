// Prints the CV page (#/cv) to PDF in English and German, using the
// installed Microsoft Edge (or Chrome with CV_BROWSER=chrome).
// Usage: npm run build && npm run cv   (starts its own preview server)
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const PORT = 4179;
const server = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', shell: process.platform === 'win32' });
const base = `http://localhost:${PORT}`;
for (let i = 0; i < 60; i++) { try { await fetch(base); break; } catch { await new Promise(r => setTimeout(r, 500)); } }

const browser = await chromium.launch({ channel: process.env.CV_BROWSER === 'chrome' ? 'chrome' : 'msedge' });
const out = [
  ['en', 'public/assets/Swattik_Chatterjee_CV_EN.pdf'],
  ['de', 'public/assets/Swattik_Chatterjee_Lebenslauf_DE.pdf'],
];
try {
  for (const [lang, file] of out) {
    const page = await browser.newPage();
    await page.goto(`${base}/?lang=${lang}#/cv`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForSelector('.cv-head h1');
    await page.pdf({ path: file, format: 'Letter', printBackground: true, preferCSSPageSize: true });
    console.log('wrote', file);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
  if (process.platform === 'win32') spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
}
