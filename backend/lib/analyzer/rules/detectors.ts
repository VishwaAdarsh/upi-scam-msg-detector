import { RuleSignal } from "../types";
import {
  extractLinkSignals,
  extractPhoneNumbers,
  hasUrgencyLanguage,
  isSafetyAdvisoryContext,
} from "./indicators";

/**
 * Extracts deduplicated, context-aware scam signals across English, Hindi, Hinglish, and Marathi.
 */
export function extractSignals(text: string): RuleSignal[] {
  const signals: RuleSignal[] = [];
  const advisoryContext = isSafetyAdvisoryContext(text);
  const urgencyPresent = hasUrgencyLanguage(text);
  const linkSignals = extractLinkSignals(text);
  const phoneNumbers = extractPhoneNumbers(text);
  const hasAnyUrl = linkSignals.urls.length > 0;
  const hasRiskyUrl =
    linkSignals.hasShortener ||
    linkSignals.hasHttpOnly ||
    linkSignals.hasSuspiciousDomain;

  // 1. COLLECT_REQUEST: Approve collect request / enter UPI PIN to receive money
  const pinToReceivePattern =
    /(?:enter|type|put|input|share|daalo|dalo|enter\s*karo|टाका|डालें).{0,40}(?:upi\s*pin|pin).{0,40}(?:receive|get|claim|credit|paane|pane|milega|मिळवण्यासाठी|पाने\s*के\s*लिए)|(?:upi\s*pin|pin).{0,30}(?:enter|daalo|dalo|share|karo|टाका|डालें).{0,40}(?:receive|get|claim|credit|paane|pane|milega|मिळवण्यासाठी|पाने\s*के\s*लिए)|(?:receive|get|claim|credit|paane|pane|मिळवण्यासाठी|पाने\s*के\s*लिए).{0,40}(?:enter|type|put|karo|टाका|डालें).{0,30}(?:upi\s*pin|pin)/i;

  const approveCollectPattern =
    /(?:approve|accept|confirm|click).{0,35}(?:collect\s*request|payment\s*request|request).{0,40}(?:receive|get|claim|cashback|prize|refund|reward|money|paise|रुपये)|(?:collect\s*request|payment\s*request).{0,35}(?:approve|accept)|(?:scan\s*(?:qr|code)).{0,35}(?:receive|get|claim|money|cashback|refund)/i;

  const hindiMarathiCollectPattern =
    /(?:कलेक्ट\s*रिक्वेस्ट|पेमेंट\s*रिक्वेस्ट|पैसे\s*(?:पाने|मिलने|मिळवण्यासाठी)|रिफंड).{0,45}(?:अप्रूव|मंजूर|स्वीकार|पिन\s*(?:डालें|टाका)|स्कैन)/i;

  if (
    !advisoryContext &&
    (pinToReceivePattern.test(text) ||
      approveCollectPattern.test(text) ||
      hindiMarathiCollectPattern.test(text))
  ) {
    signals.push({
      ruleId: "COLLECT_PIN_TO_RECEIVE",
      category: "COLLECT_REQUEST",
      weight: 4,
      highRiskTrigger: true,
      redFlag: "Asks to approve a request or enter UPI PIN to receive money",
      explanation:
        "Legitimate payments never require entering a UPI PIN or approving a collect request to receive money.",
    });
  }

  // 2. Credential harvesting context (skip if purely protective safety advisory)
  const credentialRequestPattern =
    /(?:share|send|provide|enter|verify|submit|update|confirm|tell|batao|bhejo|do|साझा\s*करें|बताएं|पाठवा|टाका).{0,35}\b(?:otp|upi\s*pin|atm\s*pin|cvv|mpin|password|netbanking\s*password)\b|\b(?:otp|upi\s*pin|atm\s*pin|cvv|mpin)\b.{0,35}(?:share|send|verify|enter|required|bhejo|बताएं|पाठवा)/i;

  const remoteAccessPattern =
    /\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*share)\b/i;

  if (!advisoryContext && (credentialRequestPattern.test(text) || remoteAccessPattern.test(text))) {
    signals.push({
      ruleId: "CREDENTIAL_HARVESTING_REQUEST",
      category: phoneNumbers.length > 0 ? "FAKE_CUSTOMER_SUPPORT" : undefined,
      weight: 4,
      highRiskTrigger: true,
      redFlag: "Requests sensitive credentials (OTP, PIN, CVV) or remote access",
      explanation:
        "The message asks for confidential security credentials or screen-sharing access, which banks never request.",
    });
  }

  // 3. FAKE_KYC: Account blocking threat + KYC update
  const accountBlockThreat =
    /(?:account|bank\s*account|upi|card|wallet|sim|khata|खाता|खाते).{0,35}(?:block(?:ed)?|suspend(?:ed)?|deactivat(?:ed)?|freez(?:e|ed)|band\s*ho|बंद\s*हो|निष्क्रिय|बंद\s*किया)/i;

  const kycMention = /\b(?:kyc|re-?kyc|e-?kyc|pan\s*update|aadhaar\s*update)\b|केवायसी/i;

  if (accountBlockThreat.test(text)) {
    signals.push({
      ruleId: "ACCOUNT_BLOCK_THREAT",
      category: "FAKE_KYC",
      weight: 2,
      redFlag: "Account blocking or suspension threat",
      explanation:
        "The message threatens that your bank account, SIM, or UPI service will be blocked or suspended.",
    });
  }

  if (kycMention.test(text) && (urgencyPresent || hasAnyUrl || accountBlockThreat.test(text) || phoneNumbers.length > 0)) {
    signals.push({
      ruleId: "URGENT_KYC_UPDATE",
      category: "FAKE_KYC",
      weight: 2,
      redFlag: "Urgent KYC update request",
      explanation:
        "It pressures you to complete a KYC update through an urgent message, link, or unverified number.",
    });
  }

  // 4. BILL_THREAT: Electricity / FASTag / Challan disconnection threat
  const billThreatPattern =
    /(?:electricity|power|bijli|बिजली|वीज|meter|fastag|challan|चालान|traffic\s*fine|gas\s*connection|water\s*bill).{0,45}(?:disconnect(?:ed)?|cut|suspend(?:ed)?|blacklist(?:ed)?|pending|unpaid|overdue|penalty|court|कट\s*जाएगी|बंद\s*होगा|तोडले\s*जाईल|अवैध)/i;

  if (billThreatPattern.test(text)) {
    signals.push({
      ruleId: "BILL_DISCONNECTION_THREAT",
      category: "BILL_THREAT",
      weight: 2,
      redFlag: "Utility, FASTag, or challan disconnection threat",
      explanation:
        "The message threatens service disconnection or legal penalty over an unpaid utility bill, FASTag, or challan.",
    });
  }

  // 5. FAKE_CUSTOMER_SUPPORT: Unverified phone number with bank/UPI/support claim
  const supportClaimPattern =
    /(?:customer\s*care|helpline|support\s*(?:number|team|desk)|toll\s*free|call\s*(?:us|now|immediately|this\s*number)|contact\s*(?:officer|executive|helpline)|कस्टमर\s*केयर|हेल्पलाइन|कॉल\s*करें|संपर्क\s*करा)/i;

  const isLegitDebitAlertWithTollFree =
    /\b(?:debited|credited)\b/i.test(text) &&
    /\b1800\d+\b/.test(text) &&
    phoneNumbers.length === 0 &&
    !hasRiskyUrl;

  if (
    !advisoryContext &&
    !isLegitDebitAlertWithTollFree &&
    supportClaimPattern.test(text) &&
    phoneNumbers.length > 0
  ) {
    signals.push({
      ruleId: "UNVERIFIED_SUPPORT_NUMBER",
      category: "FAKE_CUSTOMER_SUPPORT",
      weight: 2,
      redFlag: "Directs user to call an unverified 10-digit support number",
      explanation:
        "It asks you to call a mobile number for customer support or payment reversal instead of official bank channels.",
    });
  }

  // 6. PRIZE_CASHBACK: Lottery, unexpected reward, cashback + fee/claim
  const prizePattern =
    /(?:won|winner|lottery|lucky\s*draw|jackpot|kbc|scratch\s*card|unexpected\s*cashback|claim\s*(?:your\s*)?(?:prize|reward|cashback|bonus)|लॉटरी|इनाम|कैशबैक|बक्षीस|कॅशबॅक)/i;

  const advanceFeePattern =
    /(?:pay|deposit|send|transfer|fee|charge|tax|gst|processing\s*fee|registration\s*fee|शुल्क|फीस).{0,35}(?:claim|unlock|release|receive|withdraw|मिळवण्यासाठी|पाने\s*के\s*लिए)/i;

  if (prizePattern.test(text)) {
    signals.push({
      ruleId: "PRIZE_OR_REWARD_CLAIM",
      category: "PRIZE_CASHBACK",
      weight: 2,
      redFlag: "Unexpected lottery, prize, or cashback claim",
      explanation:
        "The message promises an unexpected reward, lottery win, or cashback offer.",
    });
  }

  if (advanceFeePattern.test(text)) {
    signals.push({
      ruleId: "ADVANCE_FEE_PAYMENT",
      category: prizePattern.test(text) ? "PRIZE_CASHBACK" : "FAKE_JOB_TASK",
      weight: 4,
      highRiskTrigger: true,
      redFlag: "Requests an upfront fee or deposit to unlock funds or rewards",
      explanation:
        "Asking for an advance fee, tax, or deposit to release a prize or earnings is a classic scam tactic.",
    });
  }

  // 7. FAKE_JOB_TASK: Part-time job / task scheme / guaranteed daily income
  const jobTaskPattern =
    /(?:part[- ]?time\s*job|work\s*from\s*home|online\s*task|like\s*and\s*subscribe|youtube\s*task|telegram\s*task|earn\s*(?:rs\.?|₹|inr)?\s*\d[\d,]*\s*(?:daily|per\s*day|weekly)|guaranteed\s*(?:income|return|profit)|घर\s*बैठे.{0,25}कमा|घरबसल्या.{0,25}कमवा|टास्क)/i;

  if (jobTaskPattern.test(text)) {
    signals.push({
      ruleId: "FAKE_JOB_OR_TASK_OFFER",
      category: "FAKE_JOB_TASK",
      weight: 2,
      redFlag: "Unrealistic part-time job or task-based earning offer",
      explanation:
        "The message promotes easy daily income or online tasks, which is frequently used in task-deposit scams.",
    });
  }

  // 8. Suspicious link combined with urgency or threat
  if (hasAnyUrl && (hasRiskyUrl || urgencyPresent || accountBlockThreat.test(text) || billThreatPattern.test(text))) {
    signals.push({
      ruleId: "SUSPICIOUS_LINK_WITH_URGENCY",
      weight: 3,
      redFlag: linkSignals.hasShortener
        ? "Contains a shortened URL paired with urgent or threatening language"
        : "Contains an external link paired with urgent or threatening language",
      explanation:
        "Combining a link with urgency or threats is a common phishing technique to make users tap before verifying.",
    });
  }

  // 9. Generic urgency (only scored once, and only if not already a safety advisory)
  if (!advisoryContext && urgencyPresent) {
    signals.push({
      ruleId: "GENERIC_URGENCY_PRESSURE",
      weight: 1,
      redFlag: "Uses urgent deadline or panic-inducing language",
      explanation:
        "The message pressures you to act immediately so you do not have time to verify.",
    });
  }

  // Deduplicate by ruleId just in case
  const seen = new Set<string>();
  return signals.filter((signal) => {
    if (seen.has(signal.ruleId)) return false;
    seen.add(signal.ruleId);
    return true;
  });
}
