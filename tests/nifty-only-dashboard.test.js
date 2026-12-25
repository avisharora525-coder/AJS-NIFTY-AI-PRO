const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
test('dashboard is NIFTY-only and data-only', () => {
  const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
  assert.match(html, /NIFTY 50 INDEX/);
  assert.match(html, /ATM OPTION PREMIUM/);
  assert.match(html, /SUPPORT & RESISTANCE/);
  assert.doesNotMatch(html, /BANK NIFTY|BANKNIFTY|RELIANCE|BHARTIARTL|Top 5 Positive/i);
  assert.doesNotMatch(html, /place-order|Real Order|BUY NOW/i);
});
test('server exposes only the NIFTY index instrument', () => {
  const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
  const block = server.match(/const instruments = \[([\s\S]*?)\n\];/);
  assert.ok(block);
  assert.match(block[1], /id:"NIFTY"/);
  assert.doesNotMatch(block[1], /BANKNIFTY|RELIANCE|BHARTIARTL|ICICIBANK/);
});
