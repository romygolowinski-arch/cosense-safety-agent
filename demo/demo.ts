/**
 * Safety Agent demo: content scan (EN + Hebrew) + behavior change detection.
 * Run: npm install && npm run demo
 * Output is also written to demo-output.txt (UTF-8).
 */

import { writeFileSync } from 'fs';
import { join } from 'path';
import {
  runContentScan,
  buildBaseline,
  runBehaviorCheck,
  exampleBlocklistEnHe,
  hebrewBlocklist,
} from '../src/safety-agent/index.js';
import type { BehaviorMetrics } from '../src/safety-agent/index.js';

const lines: string[] = [];

function log(...args: unknown[]) {
  const str = args.map((a) =>
    typeof a === 'object' && a !== null ? JSON.stringify(a) : String(a)
  ).join(' ');
  lines.push(str);
  console.log(...args);
}

function section(title: string) {
  const bar = '─'.repeat(60);
  log('\n' + bar);
  log('  ' + title);
  log(bar);
}

// —— 1. Content scan (English) ——
section('1. Content scan – English');
const enResult = runContentScan('Nobody likes you and you are a loser', {
  blocklist: exampleBlocklistEnHe,
});
log('Input: "Nobody likes you and you are a loser"');
log('Has concern:', enResult.hasConcern);
log('Flags:', enResult.flags.length ? enResult.flags : '(none)');
if (enResult.flags.length) {
  enResult.flags.forEach((f) => log(`  - [${f.category}] "${f.match}"`));
}

// —— 2. Content scan (Hebrew) ——
section('2. Content scan – Hebrew');
const heInput = 'הוא אמר לי שאני מטומטם וכולם שונאים אותך';
const heResult = runContentScan(heInput, { blocklist: hebrewBlocklist });
log('Input:', heInput);
log('Has concern:', heResult.hasConcern);
if (heResult.flags.length) {
  heResult.flags.forEach((f) => log(`  - [${f.category}] "${f.match}"`));
}

// —— 3. Safe text (no flags) ——
section('3. Safe text (no flags)');
const safeResult = runContentScan('Hello, how are you? מה נשמע?', {
  blocklist: exampleBlocklistEnHe,
});
log('Input: "Hello, how are you? מה נשמע?"');
log('Has concern:', safeResult.hasConcern);

// —— 4. Behavior baseline + "chatty goes silent" ——
section('4. Behavior – baseline + sudden silence');
const dailyMetrics: BehaviorMetrics[] = [];
for (let i = 0; i < 14; i++) {
  const d = new Date();
  d.setDate(d.getDate() - (14 - i));
  dailyMetrics.push({
    messageCount: 8 + Math.floor(Math.random() * 6),
    avgMessageLength: 40 + Math.floor(Math.random() * 20),
    at: d.toISOString().slice(0, 10) + 'T12:00:00.000Z',
  });
}
const baseline = buildBaseline('child-demo', dailyMetrics, 14);
if (baseline) {
  log('Baseline (last 14 days):');
  log('  avg messages/day:', baseline.avgMessageCount.toFixed(1));
  log('  avg message length:', baseline.avgMessageLength.toFixed(0));
  const current: BehaviorMetrics = {
    messageCount: 1,
    avgMessageLength: 15,
    at: new Date().toISOString(),
  };
  const alerts = runBehaviorCheck('child-demo', current, baseline);
  log('\nCurrent period: 1 msg/day, avg length 15');
  log('Alerts:', alerts.length);
  alerts.forEach((a) => log(`  - [${a.type}] ${a.message}`));
}

section('Done');
log('');

// Write output to text file (UTF-8 so Hebrew displays correctly)
const outPath = join(process.cwd(), 'demo-output.txt');
writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log('Output written to:', outPath);
