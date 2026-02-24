/**
 * Behavior baseline and change detection.
 * Detects abnormal patterns (e.g. chatty kid goes silent, engagement drop).
 */

import type {
  BehaviorAlert,
  BehaviorAlertType,
  BehaviorBaseline,
  BehaviorMetrics,
} from './types';

export interface BehaviorConfig {
  /** How many std devs from baseline to trigger an alert */
  deviationThreshold?: number;
  /** Minimum drop in message count (ratio, e.g. 0.3 = 30% drop) to flag "sudden_silence" */
  silenceDropRatio?: number;
  /** Minimum baseline message count to consider "chatty" (otherwise we don't flag silence) */
  minBaselineMessagesPerDay?: number;
}

const DEFAULT_CONFIG: BehaviorConfig = {
  deviationThreshold: 2,
  silenceDropRatio: 0.5,
  minBaselineMessagesPerDay: 3,
};

function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squareDiffs = values.map((v) => (v - mean) ** 2);
  return Math.sqrt(
    squareDiffs.reduce((a, b) => a + b, 0) / (values.length - 1)
  );
}

/**
 * Build or update a baseline from a series of daily metrics.
 */
export function buildBaseline(
  userId: string,
  dailyMetrics: BehaviorMetrics[],
  windowDays: number = 14
): BehaviorBaseline | null {
  if (dailyMetrics.length < 3) return null;
  const sorted = [...dailyMetrics].sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
  );
  const recent = sorted.slice(-windowDays);
  const counts = recent.map((m) => m.messageCount);
  const lengths = recent.map((m) => m.avgMessageLength);
  const engagements = recent
    .map((m) => m.engagementScore ?? 0)
    .filter((_, i) => recent[i].engagementScore != null);

  const avgMessageCount =
    counts.reduce((a, b) => a + b, 0) / counts.length;
  const avgMessageLength =
    lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const avgEngagement =
    engagements.length > 0
      ? engagements.reduce((a, b) => a + b, 0) / engagements.length
      : undefined;

  const updatedAt = recent[recent.length - 1]?.at ?? new Date().toISOString();

  return {
    userId,
    windowDays,
    avgMessageCount,
    avgMessageLength,
    avgEngagementScore: avgEngagement,
    stdMessageCount: stdDev(counts),
    stdMessageLength: stdDev(lengths),
    stdEngagementScore:
      engagements.length > 1 ? stdDev(engagements) : undefined,
    updatedAt,
  };
}

/**
 * Compare current period metrics to baseline and return alerts (e.g. sudden silence).
 */
export function detectBehaviorAlerts(
  userId: string,
  current: BehaviorMetrics,
  baseline: BehaviorBaseline,
  config: Partial<BehaviorConfig> = {}
): BehaviorAlert[] {
  const {
    deviationThreshold = 2,
    silenceDropRatio = 0.5,
    minBaselineMessagesPerDay = 3,
  } = { ...DEFAULT_CONFIG, ...config };

  const alerts: BehaviorAlert[] = [];
  const now = current.at;

  const countStd = baseline.stdMessageCount ?? 0;
  const countDeviation =
    countStd > 0
      ? (baseline.avgMessageCount - current.messageCount) / countStd
      : baseline.avgMessageCount > 0
        ? (baseline.avgMessageCount - current.messageCount) / baseline.avgMessageCount
        : 0;

  // "Chatty goes silent": was active, now very low
  if (
    baseline.avgMessageCount >= minBaselineMessagesPerDay &&
    current.messageCount <= baseline.avgMessageCount * (1 - silenceDropRatio)
  ) {
    alerts.push({
      type: 'sudden_silence',
      userId,
      current,
      baseline,
      deviation: countStd > 0 ? countDeviation : undefined,
      message: `Message count dropped significantly (${current.messageCount} vs baseline ~${Math.round(baseline.avgMessageCount)}/day). Possible withdrawal or alarming behavior change.`,
      at: now,
    });
  }

  // Statistical outlier: very low vs baseline
  if (
    countStd > 0 &&
    countDeviation >= deviationThreshold &&
    !alerts.some((a) => a.type === 'sudden_silence')
  ) {
    alerts.push({
      type: 'sudden_silence',
      userId,
      current,
      baseline,
      deviation: countDeviation,
      message: `Activity is unusually low compared to recent behavior (${countDeviation.toFixed(1)} std dev below baseline).`,
      at: now,
    });
  }

  // Spike (optional: very high activity)
  if (countStd > 0 && current.messageCount > baseline.avgMessageCount + deviationThreshold * countStd) {
    alerts.push({
      type: 'sudden_spike',
      userId,
      current,
      baseline,
      deviation: (current.messageCount - baseline.avgMessageCount) / countStd,
      message: `Unusually high activity (${current.messageCount} vs baseline ~${Math.round(baseline.avgMessageCount)}/day).`,
      at: now,
    });
  }

  // Much shorter messages
  const lengthStd = baseline.stdMessageLength ?? 0;
  if (
    lengthStd > 0 &&
    baseline.avgMessageLength > 10 &&
    current.avgMessageLength < baseline.avgMessageLength - deviationThreshold * lengthStd
  ) {
    alerts.push({
      type: 'shorter_messages',
      userId,
      current,
      baseline,
      deviation:
        (baseline.avgMessageLength - current.avgMessageLength) / lengthStd,
      message: `Average message length dropped noticeably; may indicate mood or engagement change.`,
      at: now,
    });
  }

  return alerts;
}
