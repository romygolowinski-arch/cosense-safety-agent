/**
 * Types for the safety agent: harmful content + behavior change detection.
 */

export type HarmCategory =
  | 'harmful_language'
  | 'bullying'
  | 'threat'
  | 'self_harm'
  | 'hate'
  | 'sexual'
  | 'other';

export interface HarmfulFlag {
  category: HarmCategory;
  /** Matched word/phrase or pattern description */
  match: string;
  /** 0–1 severity from config or detector */
  severity: number;
  /** Optional snippet of surrounding text */
  snippet?: string;
}

export interface ContentScanResult {
  hasConcern: boolean;
  flags: HarmfulFlag[];
  /** Normalized text used for matching (e.g. lowercased) */
  scannedText: string;
}

/** Metrics we track over time for behavior baseline */
export interface BehaviorMetrics {
  /** Messages or interactions per day (or per period) */
  messageCount: number;
  /** Average message length */
  avgMessageLength: number;
  /** Optional: ratio of questions/engagement signals */
  engagementScore?: number;
  /** Timestamp for this snapshot */
  at: string; // ISO date
}

/** Baseline: "normal" behavior for this child */
export interface BehaviorBaseline {
  userId: string;
  /** Rolling window (e.g. last 14 days) */
  windowDays: number;
  /** Average metrics over the baseline window */
  avgMessageCount: number;
  avgMessageLength: number;
  avgEngagementScore?: number;
  /** Std dev for detecting "abnormal" (e.g. 2 sigma) */
  stdMessageCount?: number;
  stdMessageLength?: number;
  stdEngagementScore?: number;
  /** Last updated */
  updatedAt: string;
}

export type BehaviorAlertType =
  | 'sudden_silence'      // chatty → very few messages
  | 'sudden_spike'        // unusually high activity
  | 'shorter_messages'    // avg length drops a lot
  | 'engagement_drop'     // engagement score drops
  | 'other_abnormal';

export interface BehaviorAlert {
  type: BehaviorAlertType;
  userId: string;
  /** Current period (e.g. last 3 days) */
  current: BehaviorMetrics;
  baseline: BehaviorBaseline;
  /** How many standard deviations from baseline (if applicable) */
  deviation?: number;
  message: string;
  at: string;
}

export interface SafetyAgentResult {
  content: ContentScanResult;
  behaviorAlerts: BehaviorAlert[];
}
