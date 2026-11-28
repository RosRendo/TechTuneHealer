const { spawn } = require('child_process');
const path = require('path');

const isWin = process.platform === 'win32';
const pnpmCmd = isWin ? 'pnpm.cmd' : 'pnpm';

console.log('========================================================');
console.log('  TechTune Healer Control (Express/WS API + Expo App)');
console.log('========================================================');
console.log('  🚀 Backend API:   http://localhost:4000');
console.log('  📱 Expo Bundler:  http://localhost:8081');
console.log('--------------------------------------------------------\n');

// 1. Launch Backend (Express + WebSocket on port 4000)
const backend = spawn(pnpmCmd, ['--dir', 'backend', 'dev'], {
  cwd: __dirname,
  stdio: ['ignore', 'pipe', 'pipe'],
  shell: isWin,
});

backend.stdout?.on('data', (d) => {
  const lines = d.toString().split(/\r?\n/).filter(Boolean);
  for (const line of lines) console.log('[API] ' + line);
});
backend.stderr?.on('data', (d) => {
  const lines = d.toString().split(/\r?\n/).filter(Boolean);
  for (const line of lines) console.error('[API Error] ' + line);
});

// 2. Launch Mobile Bundler (Expo on port 8081)
const frontend = spawn(pnpmCmd, ['start'], {
  cwd: __dirname,
  stdio: ['ignore', 'pipe', 'pipe'],
  shell: isWin,
});

frontend.stdout?.on('data', (d) => {
  const lines = d.toString().split(/\r?\n/).filter(Boolean);
  for (const line of lines) console.log('[Expo] ' + line);
});
frontend.stderr?.on('data', (d) => {
  const lines = d.toString().split(/\r?\n/).filter(Boolean);
  for (const line of lines) console.error('[Expo Error] ' + line);
});

// Graceful cleanup
function shutdown() {
  try { if (backend && !backend.killed) backend.kill(); } catch {}
  try { if (frontend && !frontend.killed) frontend.kill(); } catch {}
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('exit', shutdown);

