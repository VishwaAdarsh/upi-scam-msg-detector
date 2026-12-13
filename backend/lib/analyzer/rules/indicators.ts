const URL_PATTERN =
  /(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+|(?:[a-z0-9-]+\.)+(?:xyz|top|click|tk|ml|ga|cf|gq|buzz|info|vip|online|site|store|live|link|in|com|co\.in|org|net)(?:\/[^\s<>"{}|\\^`[\]]*)?/gi;

const SHORTENER_DOMAINS = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "rb.gy",
  "cutt.ly",
  "is.gd",
  "shorturl.at",
  "ow.ly",
  "tiny.cc",
  "rebrand.ly",
];

const SUSPICIOUS_TLDS = /\.(xyz|top|click|tk|ml|ga|cf|gq|buzz|vip|icu|cfd)\b/i;

const LOOKALIKE_BRAND_PATTERN =
  /(?:sbi|hdfc|icici|axis|kotak|pnb|paytm|phonepe|gpay|googlepay|bhim|upi|npci|kyc|fastag|bescom|msedcl|mahavitaran|adani|tata)[-_a-z0-9]*\.(?:xyz|top|click|tk|ml|com|in|info|site|online|link)/i;

const OFFICIAL_SAFE_DOMAINS = [
  "onlinesbi.sbi",
  "sbi.co.in",
  "hdfcbank.com",
  "icicibank.com",
  "axisbank.com",
  "npci.org.in",
  "cybercrime.gov.in",
  "rbi.org.in",
  "uidai.gov.in",
  "parivahan.gov.in",
];

const INDIAN_PHONE_PATTERN = /(?:\+91[\s-]?|0)?[6-9]\d{9}\b/g;

const URGENCY_PATTERNS: RegExp[] = [
  /\bimmediately\b/i,
  /\burgent(?:ly)?\b/i,
  /\bwithin\s*24\s*(?:hours?|hrs?)\b/i,
  /\bwithin\s*\d+\s*(?:hours?|hrs?|minutes?|mins?)\b/i,
  /\blast\s*warning\b/i,
  /\bfinal\s*notice\b/i,
  /\btoday\s*only\b/i,
  /\btonight\b/i,
  /\bact\s*now\b/i,
  /\bexpire[sd]?\s*(?:today|soon)\b/i,
  /\b(?:turant|abhi|jaldi|fauran)\b/i,
  /तुरंत|तत्काल|फौरन|आज ही|अंतिम चेतावनी/,
  /लगेच|तात्काळ|आजच|अंतिम सूचना/,
];

/**
 * Matches protective/educational phrases that warn users NOT to share secrets.
 * Used to avoid false positives on legitimate bank/UPI safety advisories.
 */
const SAFETY_ADVISORY_PATTERNS: RegExp[] = [
  /\b(?:never|do\s+not|don't)\s+(?:share|enter|disclose|reveal|give|tell)\b/i,
  /\bbanks?\s+(?:never|do\s+not|don't)\s+ask\b/i,
  /\bwe\s+(?:never|do\s+not)\s+ask\s+for\b/i,
  /\bbeware\s+of\s+(?:fraud|scam)/i,
  /साझा\s*न\s*करें|शेअर\s*करू\s*नका|मत\s*बताएं|कभी\s*न\s*दें/,
  /\b(?:kabhi|kisi\s+ko)\s+(?:mat|na)\s+(?:bataye|batao|share\s+karo|de)\b/i,
];

export interface LinkSignals {
  urls: string[];
  hasShortener: boolean;
  hasHttpOnly: boolean;
  hasSuspiciousDomain: boolean;
}

export function extractLinkSignals(text: string): LinkSignals {
  const rawMatches = text.match(URL_PATTERN) ?? [];
  const urls = Array.from(new Set(rawMatches));

  let hasShortener = false;
  let hasHttpOnly = false;
  let hasSuspiciousDomain = false;

  for (const url of urls) {
    const lower = url.toLowerCase();
    if (lower.startsWith("http://")) {
      hasHttpOnly = true;
    }
    if (SHORTENER_DOMAINS.some((domain) => lower.includes(domain))) {
      hasShortener = true;
    }
    const isOfficial = OFFICIAL_SAFE_DOMAINS.some((official) =>
      lower.includes(official)
    );
    if (
      !isOfficial &&
      (SUSPICIOUS_TLDS.test(lower) || LOOKALIKE_BRAND_PATTERN.test(lower))
    ) {
      hasSuspiciousDomain = true;
    }
  }

  return {
    urls,
    hasShortener,
    hasHttpOnly,
    hasSuspiciousDomain,
  };
}

export function extractPhoneNumbers(text: string): string[] {
  const matches = text.match(INDIAN_PHONE_PATTERN) ?? [];
  return Array.from(new Set(matches.map((m) => m.trim())));
}

export function hasUrgencyLanguage(text: string): boolean {
  return URGENCY_PATTERNS.some((pattern) => pattern.test(text));
}

export function isSafetyAdvisoryContext(text: string): boolean {
  return SAFETY_ADVISORY_PATTERNS.some((pattern) => pattern.test(text));
}
