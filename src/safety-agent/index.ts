/**
 * Safety agent: harmful-word flagging + behavior-change detection.
 * For use in apps that monitor a child's environment for bullying and alarming behavior.
 */

export { scanText } from './harmful-words';
export type { HarmfulWordsConfig } from './harmful-words';
export { buildBaseline, detectBehaviorAlerts } from './behavior';
export type { BehaviorConfig } from './behavior';
export { hebrewBlocklist, mergeBlocklists } from './blocklist.hebrew';
export { exampleBlocklist, exampleBlocklistEnHe } from './blocklist.example';
export type {
  ContentScanResult,
  HarmfulFlag,
  HarmCategory,
  BehaviorMetrics,
  BehaviorBaseline,
  BehaviorAlert,
  BehaviorAlertType,
  SafetyAgentResult,
} from './types';

import type { ContentScanResult, BehaviorAlert, BehaviorBaseline, BehaviorMetrics } from './types';
import { scanText } from './harmful-words';
import { detectBehaviorAlerts } from './behavior';

/**
 * Run content scan only (e.g. on new message text).
 */
export function runContentScan(
  text: string,
  config?: Parameters<typeof scanText>[1]
): ContentScanResult {
  return scanText(text, config);
}

/**
 * Run behavior check: compare current period to baseline (e.g. chatty → silent).
 */
export function runBehaviorCheck(
  userId: string,
  current: BehaviorMetrics,
  baseline: BehaviorBaseline,
  config?: Parameters<typeof detectBehaviorAlerts>[3]
): BehaviorAlert[] {
  return detectBehaviorAlerts(userId, current, baseline, config);
}

/**
 * Full agent: scan text and optionally attach behavior alerts.
 * Use when you have both new text and current metrics.
 */
export function runSafetyAgent(
  text: string,
  options?: {
    contentConfig?: Parameters<typeof scanText>[1];
    userId?: string;
    currentMetrics?: BehaviorMetrics;
    baseline?: BehaviorBaseline;
    behaviorConfig?: Parameters<typeof detectBehaviorAlerts>[3];
  }
): { content: ContentScanResult; behaviorAlerts: BehaviorAlert[] } {
  const content = scanText(text, options?.contentConfig);
  let behaviorAlerts: BehaviorAlert[] = [];
  if (
    options?.userId &&
    options?.currentMetrics &&
    options?.baseline
  ) {
    behaviorAlerts = detectBehaviorAlerts(
      options.userId,
      options.currentMetrics,
      options.baseline,
      options.behaviorConfig
    );
  }
  return { content, behaviorAlerts };
}
