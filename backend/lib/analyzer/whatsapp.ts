import { detectMessageLanguage } from "./language";
import { OutputLanguage, RuleAnalysis } from "./types";

export function inferReplyLanguage(raw: string): {
  language: OutputLanguage;
  cleanedText: string;
} {
  const trimmed = raw.trim();
  const prefixMatch = trimmed.match(/^(en|hi|mr)\s*:\s*([\s\S]+)$/i);
  if (prefixMatch) {
    return {
      language: prefixMatch[1].toLowerCase() as OutputLanguage,
      cleanedText: prefixMatch[2].trim(),
    };
  }

  const detected = detectMessageLanguage(trimmed);
  if (detected === "mr") return { language: "mr", cleanedText: trimmed };
  if (detected === "hi") return { language: "hi", cleanedText: trimmed };
  return { language: "en", cleanedText: trimmed };
}

export function formatWhatsAppReply(result: RuleAnalysis): string {
  const verdictLabel =
    result.language === "hi"
      ? {
          scam: "⚠️ संभावित स्कैम",
          suspicious: "⚠️ संदिग्ध संदेश",
          ok: "कोई स्पष्ट स्कैम संकेत नहीं मिला",
          unsure: "निश्चित नहीं — सावधान रहें",
        }[result.verdict]
      : result.language === "mr"
        ? {
            scam: "⚠️ संभाव्य स्कॅम",
            suspicious: "⚠️ संशयास्पद संदेश",
            ok: "कोणतेही स्पष्ट स्कॅम संकेत आढळले नाहीत",
            unsure: "खात्री नाही — सावध रहा",
          }[result.verdict]
        : {
            scam: "⚠️ Likely Scam",
            suspicious: "⚠️ Suspicious Message",
            ok: "No strong scam indicators found",
            unsure: "Not Sure — Be Careful",
          }[result.verdict];

  const lines: string[] = [
    `*UPI Scam Shield*`,
    `*${verdictLabel}* (${result.risk.toUpperCase()})`,
  ];

  if (result.redFlags.length > 0) {
    lines.push("");
    lines.push(
      result.language === "hi"
        ? "*चेतावनी संकेत:*"
        : result.language === "mr"
          ? "*धोक्याची चिन्हे:*"
          : "*Warning Indicators:*"
    );
    for (const flag of result.redFlags.slice(0, 3)) {
      lines.push(`• ${flag}`);
    }
  }

  if (result.nextSteps.length > 0) {
    lines.push("");
    lines.push(
      result.language === "hi"
        ? "*अगले कदम:*"
        : result.language === "mr"
          ? "*पुढील पावले:*"
          : "*Next Steps:*"
    );
    for (const step of result.nextSteps.slice(0, 3)) {
      lines.push(`• ${step}`);
    }
  }

  if (result.risk === "high" || result.risk === "medium") {
    lines.push("");
    lines.push(
      result.language === "hi"
        ? "सहायता: पैसे कटने पर तुरंत *1930* पर कॉल करें या https://cybercrime.gov.in/ पर रिपोर्ट करें।"
        : result.language === "mr"
          ? "मदत: पैसे गेल्यास तात्काळ *1930* वर कॉल करा किंवा https://cybercrime.gov.in/ वर तक्रार नोंदवा."
          : "Help: If money was lost, call *1930* or report at https://cybercrime.gov.in/."
    );
  }

  lines.push("");
  lines.push(result.disclaimer);
  return lines.join("\n");
}
