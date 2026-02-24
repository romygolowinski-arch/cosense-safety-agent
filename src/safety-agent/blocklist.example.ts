/**
 * Example blocklists for harmful-word scanning (English and Hebrew).
 * Replace with your own lists or load from Thorn CSAM Keyword Hub / moderation API.
 * Do NOT commit real harmful terms; keep production lists in a secure config.
 */

import type { HarmCategory } from './types';
import { hebrewBlocklist, mergeBlocklists } from './blocklist.hebrew';

/** English (Latin) blocklist – example placeholders. */
export const exampleBlocklist: Partial<Record<HarmCategory, string[]>> = {
  bullying: [
    'dumb',
    'loser',
    'nobody likes you',
  ],
  self_harm: [
    'kill myself',
    'want to die',
  ],
  threat: [
    'going to hurt',
    'will kill',
  ],
};

/** Combined English + Hebrew blocklist for scanning mixed-language text. */
export const exampleBlocklistEnHe = mergeBlocklists(exampleBlocklist, hebrewBlocklist);
