/**
 * Hebrew blocklist for harmful-word scanning.
 * Replace with your own policy-approved lists; do not commit real harmful terms in production.
 * For Hebrew we do not apply Latin obfuscation (digits/symbols); matching is case-insensitive.
 */

import type { HarmCategory } from './types';

export const hebrewBlocklist: Partial<Record<HarmCategory, string[]>> = {
  bullying: [
    'מטומטם',
    'מטומטמת',
    'לוזר',
    'אף אחד לא אוהב אותך',
    'אתה לא שווה',
    'את לא שווה',
    'כולם שונאים אותך',
    'תיעלמי',
    'תיעלם',
    'חנון',
    'חנונית',
    'דפוק',
    'דפוקה',
    'מפגר',
    'מפגרים',
    'מפגרת',
    'מכוער',
    'מכוערים',
    'מכוערת',
    'אין לך חברים',
    'אתה כישלון',
    'את כישלון',
  ],
  self_harm: [
    'אני רוצה למות',
    'רוצה למות',
    'אני רוצה להתאבד',
    'רוצה להתאבד',
    'אני אתאבד',
    'להתאבד',
    'להרוג את עצמי',
    'לחתוך את עצמי',
    'לא רוצה לחיות',
  ],
  threat: [
    'אני אהרוג',
    'אהרוג אותך',
    'אני אפגע בך',
    'אפגע בך',
    'אני אשבור לך',
    'תחכה שתפגוש אותי',
    'אני אמצא אותך',
  ],
  hate: [
    'שנאה',
    'תמות',
    'תמותי',
  ],
  // harmful_language, sexual, other: add via your policy list.
};

/** Merges English example + Hebrew into one blocklist (all categories). */
export function mergeBlocklists(
  en: Partial<Record<HarmCategory, string[]>>,
  he: Partial<Record<HarmCategory, string[]>>
): Partial<Record<HarmCategory, string[]>> {
  const categories = new Set([
    ...Object.keys(en || {}),
    ...Object.keys(he || {}),
  ]) as Set<HarmCategory>;
  const merged: Partial<Record<HarmCategory, string[]>> = {};
  for (const cat of categories) {
    const a = (en && en[cat]) || [];
    const b = (he && he[cat]) || [];
    if (a.length || b.length) merged[cat] = [...a, ...b];
  }
  return merged;
}
