export type DetectedScriptLanguage =
  | "en"
  | "hi"
  | "mr"
  | "hinglish"
  | "mixed";

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;
const LATIN_REGEX = /[a-zA-Z]/;

const MARATHI_MARKERS = [
  "आहे",
  "तुमचे",
  "तुमचा",
  "तुम्ही",
  "करा",
  "होईल",
  "होणार",
  "लगेच",
  "तात्काळ",
  "वीज",
  "खाते",
  "मिळवा",
  "पाठवा",
  "नका",
];

const HINDI_MARKERS = [
  "है",
  "हैं",
  "आपका",
  "आपकी",
  "करें",
  "जाएगा",
  "जायेगा",
  "तुरंत",
  "बिजली",
  "खाता",
  "बंद",
  "पाएं",
  "भेजें",
  "नहीं",
];

const HINGLISH_MARKERS = [
  "aapka",
  "apna",
  "karo",
  "karein",
  "turant",
  "abhi",
  "khata",
  "band",
  "paisa",
  "paise",
  "bhejo",
  "milega",
  "kijiye",
  "bijli",
];

/**
 * Separates script/language detection from scam-pattern matching.
 * Used as structural metadata only.
 */
export function detectMessageLanguage(text: string): DetectedScriptLanguage {
  const hasDevanagari = DEVANAGARI_REGEX.test(text);
  const hasLatin = LATIN_REGEX.test(text);
  const lower = text.toLowerCase();

  if (hasDevanagari && hasLatin) {
    const mrHits = MARATHI_MARKERS.filter((m) => text.includes(m)).length;
    const hiHits = HINDI_MARKERS.filter((m) => text.includes(m)).length;
    if (mrHits > hiHits && mrHits > 0) return "mr";
    if (hiHits > 0) return "hi";
    return "mixed";
  }

  if (hasDevanagari) {
    const mrHits = MARATHI_MARKERS.filter((m) => text.includes(m)).length;
    const hiHits = HINDI_MARKERS.filter((m) => text.includes(m)).length;
    return mrHits > hiHits ? "mr" : "hi";
  }

  const hinglishHits = HINGLISH_MARKERS.filter((m) =>
    new RegExp(`\\b${m}\\b`, "i").test(lower)
  ).length;

  if (hinglishHits >= 2) {
    return "hinglish";
  }

  return "en";
}
