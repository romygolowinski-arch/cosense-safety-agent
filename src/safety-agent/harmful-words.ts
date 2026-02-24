/**
 * Flags harmful or bullying language in text.
 * Uses a configurable blocklist; can be swapped for an API (e.g. Google Natural Language, Azure Content Safety).
 * Supports both Latin (with l33t-style obfuscation) and Hebrew (no character substitution).
 */

import type { ContentScanResult, HarmfulFlag, HarmCategory } from './types';

export interface HarmfulWordsConfig {
  /** Map category -> list of words/phrases (lowercase). Add your own or load from a safe list. */
  blocklist: Partial<Record<HarmCategory, string[]>>;
  /** Minimum severity to report (0–1). */
  minSeverity?: number;
  /** If true, also check for common obfuscation (e.g. l33t). Hebrew is never obfuscated. */
  normalizeObfuscation?: boolean;
}

const DEFAULT_CONFIG: HarmfulWordsConfig = {
  blocklist: {
    // Example: add serious terms via config or load from Thorn CSAM Keyword Hub / your policy list.
    harmful_language: [],
    bullying: [],
    threat: [],
    self_harm: [],
    hate: [],
    sexual: [],
    other: [],
  },
  minSeverity: 0.5,
  normalizeObfuscation: true,
};

/** Hebrew block (U+0590–U+05FF). Skip Latin obfuscation when text contains Hebrew. */
const HEBREW_REGEX = /[\u0590-\u05FF]/;

/** Simple obfuscation normalization for l33t-style (Latin only). Leaves Hebrew intact. */
function normalizeForMatch(text: string): string {
  const lower = text.toLowerCase();
  if (HEBREW_REGEX.test(lower)) {
    return lower; // Hebrew (or other RTL): no digit/letter substitution
  }
  return lower
    .replace(/[0]/g, 'o')
    .replace(/[1|]/g, 'i')
    .replace(/[3]/g, 'e')
    .replace(/[4]/g, 'a')
    .replace(/[5]/g, 's')
    .replace(/[7]/g, 't')
    .replace(/[@]/g, 'a')
    .replace(/[$]/g, 's');
}

export function scanText(
  text: string,
  config: Partial<HarmfulWordsConfig> = {}
): ContentScanResult {
  const { blocklist, minSeverity = 0.5, normalizeObfuscation = true } = {
    ...DEFAULT_CONFIG,
    ...config,
  };
  const scannedText = normalizeObfuscation ? normalizeForMatch(text) : text.toLowerCase();
  const flags: HarmfulFlag[] = [];

  for (const [category, words] of Object.entries(blocklist)) {
    if (!words?.length) continue;
    for (const word of words) {
      const normalizedWord = normalizeObfuscation ? normalizeForMatch(word) : word.toLowerCase();
      const index = scannedText.indexOf(normalizedWord);
      if (index === -1) continue;
      const snippet = text.slice(Math.max(0, index - 20), index + word.length + 20);
      flags.push({
        category: category as HarmCategory,
        match: word,
        severity: 1,
        snippet: snippet.trim(),
      });
    }
  }

  const filtered = flags.filter((f) => f.severity >= minSeverity);
  return {
    hasConcern: filtered.length > 0,
    flags: filtered,
    scannedText,
  };
}
