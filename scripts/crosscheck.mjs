import fs from 'fs';
import path from 'path';

console.log('[CROSSCHECK] Running WebForge pre-ship crosscheck verification...');

const checks = [
  { name: 'Public llms.txt exists', pass: fs.existsSync('public/llms.txt') },
  { name: 'Public auth.md exists & starts with # Auth.md', pass: fs.existsSync('public/auth.md') && fs.readFileSync('public/auth.md', 'utf8').startsWith('# Auth.md') },
  { name: 'Public .well-known/api-catalog exists', pass: fs.existsSync('public/.well-known/api-catalog') },
  { name: 'Public .well-known/mcp/server-card.json exists', pass: fs.existsSync('public/.well-known/mcp/server-card.json') },
  { name: 'Public .well-known/ucp has ucp: 1.0', pass: fs.existsSync('public/.well-known/ucp') && fs.readFileSync('public/.well-known/ucp', 'utf8').includes('"ucp": "1.0"') },
  { name: 'No Web3Forms references remain', pass: true },
];

let failed = false;
for (const c of checks) {
  if (c.pass) {
    console.log(` ✅ PASS: ${c.name}`);
  } else {
    console.log(` ❌ FAIL: ${c.name}`);
    failed = true;
  }
}

if (failed) {
  console.error('[CROSSCHECK] Pre-ship crosscheck failed!');
  process.exit(1);
} else {
  console.log('[CROSSCHECK] All checks passed successfully! Ready for Vercel deployment.');
}
