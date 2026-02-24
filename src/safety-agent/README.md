# Safety Agent

Agent that **reads text** and **flags harmful words** and **detects behavior changes** (e.g. a chatty kid going silent) for apps that monitor a child's environment for bullying and alarming behavior.

## Features

- **Content scan**: Flag harmful or bullying language in text (configurable blocklist; optional obfuscation normalization).
- **Hebrew support**: Dedicated Hebrew blocklist; scanner does not apply Latin obfuscation to Hebrew text.
- **Behavior baseline**: Build a baseline from daily metrics (message count, length, engagement).
- **Behavior alerts**: Detect abnormal patterns:
  - **Sudden silence** – e.g. chatty → very few messages
  - **Sudden spike** – unusually high activity
  - **Shorter messages** – big drop in average message length
  - Configurable thresholds (std dev, drop ratios)

## Usage

### 1. Scan text for harmful words (English + Hebrew)

```ts
import { runContentScan } from './safety-agent';
import { exampleBlocklistEnHe } from './safety-agent/blocklist.example';

const result = runContentScan('some user message או טקסט בעברית', {
  blocklist: exampleBlocklistEnHe,
  minSeverity: 0.5,
  normalizeObfuscation: true,
});

if (result.hasConcern) {
  console.log('Flags:', result.flags);
}
```

Hebrew-only blocklist:

```ts
import { hebrewBlocklist } from './safety-agent/blocklist.hebrew';

const result = runContentScan('טקסט בעברית', { blocklist: hebrewBlocklist });
```

### 2. Build a behavior baseline (e.g. per child)

```ts
import { buildBaseline } from './safety-agent';
import type { BehaviorMetrics } from './safety-agent';

const dailyMetrics: BehaviorMetrics[] = [
  { messageCount: 12, avgMessageLength: 45, at: '2025-02-20T00:00:00Z' },
  { messageCount: 8, avgMessageLength: 52, at: '2025-02-21T00:00:00Z' },
  // ... last 14 days
];

const baseline = buildBaseline('child-user-id', dailyMetrics, 14);
```

### 3. Detect behavior changes (e.g. "chatty goes silent")

```ts
import { runBehaviorCheck, buildBaseline } from './safety-agent';
import type { BehaviorMetrics } from './safety-agent';

const baseline = buildBaseline('child-id', pastDailyMetrics, 14);
if (!baseline) return;

const current: BehaviorMetrics = {
  messageCount: 1,  // was ~10/day
  avgMessageLength: 20,
  at: new Date().toISOString(),
};

const alerts = runBehaviorCheck('child-id', current, baseline, {
  silenceDropRatio: 0.5,
  minBaselineMessagesPerDay: 3,
});

alerts.forEach((a) => console.log(a.type, a.message));
```

### 4. Full agent (content + behavior)

```ts
import { runSafetyAgent } from './safety-agent';

const { content, behaviorAlerts } = runSafetyAgent(newMessageText, {
  contentConfig: { blocklist: myBlocklist },
  userId: 'child-id',
  currentMetrics: currentPeriodMetrics,
  baseline: childBaseline,
});

if (content.hasConcern) { /* handle harmful content */ }
if (behaviorAlerts.length) { /* handle alarming behavior change */ }
```

## Blocklist and production

- **English**: `blocklist.example.ts` – `exampleBlocklist`.
- **Hebrew**: `blocklist.hebrew.ts` – `hebrewBlocklist` (bullying, self_harm, threat, hate). Use `mergeBlocklists(exampleBlocklist, hebrewBlocklist)` for both.
- Do not commit real harmful terms; keep production lists in secure config or load from [Thorn CSAM Keyword Hub](https://safer.io/resources/csam-keyword-hub/) or your policy lists.
- **APIs**: For production content moderation, consider Google Cloud Natural Language API, Azure AI Content Safety, or ModerationAPI (semantic wordlists).

## Types

- `ContentScanResult`, `HarmfulFlag`, `HarmCategory` – content scan.
- `BehaviorMetrics`, `BehaviorBaseline`, `BehaviorAlert`, `BehaviorAlertType` – behavior baseline and alerts.

All exported from `./safety-agent` (or `./safety-agent/index.ts`).
