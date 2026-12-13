import { OutputLanguage, ScamCategory } from "../types";

export interface LocalizedResultTemplates {
  disclaimer: string;
  unsureShortExplanation: string;
  unsureContextExplanation: string;
  unsureShortStep: string;
  mlFlaggedNote: string;
  disagreementNote: string;
  noStrongIndicators: [string, string];
  defaultCautionSteps: [string, string];
  emergencyStep: string;
  nextStepsByCategory: Record<ScamCategory, [string, string]>;
  ruleRedFlags: Record<string, string>;
  ruleExplanations: Record<string, string>;
}

export const RESULT_TEMPLATES: Record<OutputLanguage, LocalizedResultTemplates> = {
  en: {
    disclaimer:
      "UPI Scam Shield provides awareness guidance, not a guarantee. If unsure, do not click, pay, or share sensitive information. Verify through official bank channels.",
    unsureShortExplanation:
      "The submitted text is too short or lacks enough context to assess.",
    unsureContextExplanation:
      "The message does not contain enough context to determine whether it is suspicious.",
    unsureShortStep:
      "Paste the full suspicious SMS or WhatsApp message if available.",
    mlFlaggedNote:
      "The local ML text classifier detected wording patterns commonly seen in scam messages.",
    disagreementNote:
      "Rule checks and AI assessment differed slightly; treating with caution.",
    noStrongIndicators: [
      "No strong scam indicators were matched by the deterministic rule checks.",
      "Absence of matched rules does not guarantee that a message is safe.",
    ],
    defaultCautionSteps: [
      "Never share your OTP, UPI PIN, ATM PIN, CVV, or password with anyone.",
      "If you are unsure, verify independently through your bank's official app.",
    ],
    emergencyStep:
      "If you have already shared details or lost money, contact your bank immediately, call 1930, and report at https://cybercrime.gov.in/.",
    nextStepsByCategory: {
      COLLECT_REQUEST: [
        "Do not enter your UPI PIN or approve any collect request to receive money.",
        "Remember: a UPI PIN is only for sending money, never for receiving funds or refunds.",
      ],
      FAKE_KYC: [
        "Do not click any KYC update links in the message.",
        "Verify your KYC status directly inside your bank's official app or by visiting a branch.",
      ],
      FAKE_CUSTOMER_SUPPORT: [
        "Do not call phone numbers provided in forwarded or unverified messages.",
        "Use only the official customer-care number from your bank's app or the back of your debit/credit card.",
      ],
      PRIZE_CASHBACK: [
        "Do not pay any processing fee, tax, or registration charge to claim a reward.",
        "Ignore unexpected lottery or cashback messages from unknown senders.",
      ],
      FAKE_JOB_TASK: [
        "Do not deposit money to unlock part-time job tasks or guaranteed earnings.",
        "Be cautious of unsolicited work-from-home offers on WhatsApp or Telegram.",
      ],
      BILL_THREAT: [
        "Do not pay utility, FASTag, or challan dues through links sent via SMS or WhatsApp.",
        "Check your bill status directly on the official provider app, BBPS, or parivahan.gov.in.",
      ],
    },
    ruleRedFlags: {
      COLLECT_PIN_TO_RECEIVE:
        "Asks to approve a request or enter UPI PIN to receive money",
      CREDENTIAL_HARVESTING_REQUEST:
        "Requests sensitive credentials (OTP, PIN, CVV) or remote access",
      ACCOUNT_BLOCK_THREAT: "Account blocking or suspension threat",
      URGENT_KYC_UPDATE: "Urgent KYC update request",
      BILL_DISCONNECTION_THREAT:
        "Utility, FASTag, or challan disconnection threat",
      UNVERIFIED_SUPPORT_NUMBER:
        "Directs user to call an unverified 10-digit support number",
      PRIZE_OR_REWARD_CLAIM: "Unexpected lottery, prize, or cashback claim",
      ADVANCE_FEE_PAYMENT:
        "Requests an upfront fee or deposit to unlock funds or rewards",
      FAKE_JOB_OR_TASK_OFFER:
        "Unrealistic part-time job or task-based earning offer",
      SUSPICIOUS_LINK_WITH_URGENCY:
        "Contains an external or shortened link paired with urgent language",
      GENERIC_URGENCY_PRESSURE:
        "Uses urgent deadline or panic-inducing language",
    },
    ruleExplanations: {
      COLLECT_PIN_TO_RECEIVE:
        "Legitimate payments never require entering a UPI PIN or approving a collect request to receive money.",
      CREDENTIAL_HARVESTING_REQUEST:
        "The message asks for confidential security credentials or screen-sharing access, which banks never request.",
      ACCOUNT_BLOCK_THREAT:
        "The message threatens that your bank account, SIM, or UPI service will be blocked or suspended.",
      URGENT_KYC_UPDATE:
        "It pressures you to complete a KYC update through an urgent message, link, or unverified number.",
      BILL_DISCONNECTION_THREAT:
        "The message threatens service disconnection or legal penalty over an unpaid utility bill, FASTag, or challan.",
      UNVERIFIED_SUPPORT_NUMBER:
        "It asks you to call a mobile number for customer support or payment reversal instead of official bank channels.",
      PRIZE_OR_REWARD_CLAIM:
        "The message promises an unexpected reward, lottery win, or cashback offer.",
      ADVANCE_FEE_PAYMENT:
        "Asking for an advance fee, tax, or deposit to release a prize or earnings is a classic scam tactic.",
      FAKE_JOB_OR_TASK_OFFER:
        "The message promotes easy daily income or online tasks, which is frequently used in task-deposit scams.",
      SUSPICIOUS_LINK_WITH_URGENCY:
        "Combining a link with urgency or threats is a common phishing technique to make users tap before verifying.",
      GENERIC_URGENCY_PRESSURE:
        "The message pressures you to act immediately so you do not have time to verify.",
    },
  },
  hi: {
    disclaimer:
      "UPI Scam Shield केवल जागरूकता और मार्गदर्शन प्रदान करता है, यह सुरक्षा की गारंटी नहीं है। यदि संदेह हो, तो क्लिक न करें, भुगतान न करें और संवेदनशील जानकारी साझा न करें। आधिकारिक बैंक माध्यमों से जांच करें।",
    unsureShortExplanation:
      "दिया गया संदेश बहुत छोटा है या जांच के लिए पर्याप्त संदर्भ नहीं है।",
    unsureContextExplanation:
      "यह तय करने के लिए संदेश में पर्याप्त जानकारी नहीं है कि यह संदिग्ध है या नहीं।",
    unsureShortStep:
      "यदि उपलब्ध हो, तो पूरा संदिग्ध SMS या WhatsApp संदेश पेस्ट करें।",
    mlFlaggedNote:
      "स्थानीय ML मॉडल ने इस संदेश में स्कैम संदेशों जैसे शब्द पैटर्न पाए हैं।",
    disagreementNote:
      "नियम जांच और AI मूल्यांकन में थोड़ा अंतर था; सावधानी के साथ परिणाम दिखाया गया है।",
    noStrongIndicators: [
      "नियम-आधारित जांच में कोई स्पष्ट स्कैम संकेत नहीं मिला।",
      "संकेत न मिलने का अर्थ यह नहीं है कि संदेश पूरी तरह सुरक्षित है।",
    ],
    defaultCautionSteps: [
      "अपना OTP, UPI PIN, ATM PIN, CVV या पासवर्ड कभी किसी के साथ साझा न करें।",
      "संदेह होने पर अपने बैंक के आधिकारिक ऐप से स्वयं जांच करें।",
    ],
    emergencyStep:
      "यदि आपने विवरण साझा कर दिया है या पैसे कट गए हैं, तो तुरंत अपने बैंक से संपर्क करें, 1930 पर कॉल करें और https://cybercrime.gov.in/ पर रिपोर्ट करें।",
    nextStepsByCategory: {
      COLLECT_REQUEST: [
        "पैसे पाने के लिए कभी भी UPI PIN न डालें और न ही कोई कलेक्ट रिक्वेस्ट अप्रूव करें।",
        "याद रखें: UPI PIN केवल पैसे भेजने के लिए होता है, पैसे या रिफंड पाने के लिए कभी नहीं।",
      ],
      FAKE_KYC: [
        "संदेश में दिए गए किसी भी KYC अपडेट लिंक पर क्लिक न करें।",
        "अपने बैंक के आधिकारिक ऐप में या शाखा जाकर सीधे अपनी KYC स्थिति जांचें।",
      ],
      FAKE_CUSTOMER_SUPPORT: [
        "फॉरवर्ड किए गए या अनजान संदेशों में दिए गए फ़ोन नंबर पर कॉल न करें।",
        "केवल अपने बैंक ऐप या डेबिट/क्रेडिट कार्ड के पीछे लिखे आधिकारिक नंबर का उपयोग करें।",
      ],
      PRIZE_CASHBACK: [
        "इनाम पाने के लिए कोई भी प्रोसेसिंग शुल्क, टैक्स या रजिस्ट्रेशन चार्ज न दें।",
        "अनजान नंबरों से आने वाले अचानक लॉटरी या कैशबैक संदेशों को अनदेखा करें।",
      ],
      FAKE_JOB_TASK: [
        "पार्ट-टाइम नौकरी के टास्क या कमाई अनलॉक करने के लिए कोई पैसा जमा न करें।",
        "WhatsApp या Telegram पर मिलने वाले अनचाहे वर्क-फ्रॉम-होम ऑफ़र से सावधान रहें।",
      ],
      BILL_THREAT: [
        "SMS या WhatsApp में आए लिंक से बिजली, FASTag या चालान का भुगतान न करें।",
        "आधिकारिक ऐप, BBPS या parivahan.gov.in पर जाकर सीधे बिल की स्थिति जांचें।",
      ],
    },
    ruleRedFlags: {
      COLLECT_PIN_TO_RECEIVE:
        "पैसे पाने के लिए रिक्वेस्ट अप्रूव करने या UPI PIN डालने को कहा गया है",
      CREDENTIAL_HARVESTING_REQUEST:
        "गोपनीय जानकारी (OTP, PIN, CVV) या रिमोट एक्सेस मांगा गया है",
      ACCOUNT_BLOCK_THREAT: "बैंक खाता या UPI बंद करने की धमकी",
      URGENT_KYC_UPDATE: "तुरंत KYC अपडेट करने का दबाव",
      BILL_DISCONNECTION_THREAT:
        "बिजली, FASTag या चालान काटने/जुर्माने की धमकी",
      UNVERIFIED_SUPPORT_NUMBER:
        "अनजान 10-अंकीय मोबाइल हेल्पलाइन पर कॉल करने को कहा गया है",
      PRIZE_OR_REWARD_CLAIM: "अचानक लॉटरी, इनाम या कैशबैक का दावा",
      ADVANCE_FEE_PAYMENT:
        "इनाम या कमाई निकालने के लिए अग्रिम शुल्क/जमा मांगा गया है",
      FAKE_JOB_OR_TASK_OFFER:
        "अवास्तविक पार्ट-टाइम नौकरी या टास्क से कमाई का ऑफ़र",
      SUSPICIOUS_LINK_WITH_URGENCY:
        "जल्दबाज़ी वाली भाषा के साथ संदिग्ध या छोटा लिंक",
      GENERIC_URGENCY_PRESSURE:
        "तुरंत कार्रवाई करने के लिए घबराहट पैदा करने वाली भाषा",
    },
    ruleExplanations: {
      COLLECT_PIN_TO_RECEIVE:
        "पैसे प्राप्त करने के लिए कभी भी UPI PIN डालने या कलेक्ट रिक्वेस्ट स्वीकार करने की आवश्यकता नहीं होती।",
      CREDENTIAL_HARVESTING_REQUEST:
        "यह संदेश गोपनीय सुरक्षा जानकारी (OTP/PIN/CVV) या स्क्रीन-शेयरिंग मांग रहा है, जो बैंक कभी नहीं मांगते।",
      ACCOUNT_BLOCK_THREAT:
        "संदेश में आपका बैंक खाता, सिम या UPI सेवा बंद करने की धमकी दी जा रही है।",
      URGENT_KYC_UPDATE:
        "यह आपको जल्दबाज़ी में किसी लिंक या अनजान नंबर से KYC अपडेट करने के लिए दबाव डालता है।",
      BILL_DISCONNECTION_THREAT:
        "संदेश में बिजली कटने, FASTag बंद होने या चालान जुर्माने की धमकी दी जा रही है।",
      UNVERIFIED_SUPPORT_NUMBER:
        "यह आधिकारिक बैंक चैनल के बजाय किसी अनजान मोबाइल नंबर पर कॉल करने के लिए कहता है।",
      PRIZE_OR_REWARD_CLAIM:
        "संदेश में अचानक इनाम, लॉटरी जीत या कैशबैक का लालच दिया गया है।",
      ADVANCE_FEE_PAYMENT:
        "इनाम या कमाई निकालने के लिए पहले शुल्क या पैसा जमा करने के लिए कहना एक आम धोखाधड़ी तरीका है।",
      FAKE_JOB_OR_TASK_OFFER:
        "यह आसान दैनिक कमाई या ऑनलाइन टास्क का लालच देता है, जो अक्सर टास्क-डिपॉजिट स्कैम में होता है।",
      SUSPICIOUS_LINK_WITH_URGENCY:
        "जल्दबाज़ी या धमकी के साथ लिंक भेजना फ़िशिंग का एक आम तरीका है ताकि आप बिना सोचे क्लिक कर दें।",
      GENERIC_URGENCY_PRESSURE:
        "यह संदेश तुरंत कार्रवाई करने का दबाव डालता है ताकि आपको जांचने का समय न मिले।",
    },
  },
  mr: {
    disclaimer:
      "UPI Scam Shield केवळ जनजागृती आणि मार्गदर्शन देते, ही सुरक्षिततेची हमी नाही. शंका असल्यास क्लिक करू नका, पैसे पाठवू नका आणि गोपनीय माहिती शेअर करू नका. अधिकृत बँक माध्यमातून पडताळणी करा.",
    unsureShortExplanation:
      "दिलेला मजकूर खूप लहान आहे किंवा तपासणीसाठी पुरेसा संदर्भ नाही.",
    unsureContextExplanation:
      "संदेश संशयास्पद आहे की नाही हे ठरवण्यासाठी पुरेशी माहिती उपलब्ध नाही.",
    unsureShortStep:
      "उपलब्ध असल्यास संपूर्ण संशयास्पद SMS किंवा WhatsApp संदेश पेस्ट करा.",
    mlFlaggedNote:
      "स्थानिक ML मॉडेलला या संदेशात स्कॅम संदेशांसारखे शब्द पॅटर्न आढळले आहेत.",
    disagreementNote:
      "नियम तपासणी आणि AI मूल्यमापनात थोडा फरक होता; सावधगिरी म्हणून हा निकाल दाखवला आहे.",
    noStrongIndicators: [
      "नियम-आधारित तपासणीत कोणतेही स्पष्ट स्कॅम संकेत आढळले नाहीत.",
      "संकेत न आढळल्यास संदेश पूर्णपणे सुरक्षित आहे असे समजू नये.",
    ],
    defaultCautionSteps: [
      "तुमचा OTP, UPI PIN, ATM PIN, CVV किंवा पासवर्ड कोणाशीही शेअर करू नका.",
      "शंका असल्यास तुमच्या बँकेच्या अधिकृत अ‍ॅपद्वारे स्वतः खात्री करा.",
    ],
    emergencyStep:
      "तुम्ही माहिती शेअर केली असल्यास किंवा पैसे गमावले असल्यास तात्काळ बँकेशी संपर्क साधा, 1930 वर कॉल करा आणि https://cybercrime.gov.in/ वर तक्रार नोंदवा.",
    nextStepsByCategory: {
      COLLECT_REQUEST: [
        "पैसे मिळवण्यासाठी कधीही UPI PIN टाकू नका किंवा कलेक्ट रिक्वेस्ट मंजूर करू नका.",
        "लक्षात ठेवा: UPI PIN फक्त पैसे पाठवण्यासाठी असतो, पैसे किंवा रिफंड मिळवण्यासाठी नाही.",
      ],
      FAKE_KYC: [
        "संदेशातील कोणत्याही KYC अपडेट लिंकवर क्लिक करू नका.",
        "थेट बँकेच्या अधिकृत अ‍ॅपमध्ये किंवा शाखेत जाऊन तुमची KYC स्थिती तपासा.",
      ],
      FAKE_CUSTOMER_SUPPORT: [
        "फॉरवर्ड केलेल्या किंवा अनोळखी संदेशांतील फोन नंबरवर कॉल करू नका.",
        "फक्त बँकेचे अधिकृत अ‍ॅप किंवा डेबिट/क्रेडिट कार्डच्या मागील नंबरचा वापर करा.",
      ],
      PRIZE_CASHBACK: [
        "बक्षीस मिळवण्यासाठी कोणतेही प्रोसेसिंग शुल्क, कर किंवा नोंदणी शुल्क भरू नका.",
        "अनोळखी व्यक्तींकडून येणाऱ्या अनपेक्षित लॉटरी किंवा कॅशबॅक संदेशांकडे दुर्लक्ष करा.",
      ],
      FAKE_JOB_TASK: [
        "पार्ट-टाइम जॉब टास्क किंवा कमाई अनलॉक करण्यासाठी कोणतेही पैसे जमा करू नका.",
        "WhatsApp किंवा Telegram वरील अनोळखी वर्क-फ्रॉम-होम ऑफर्सपासून सावध रहा.",
      ],
      BILL_THREAT: [
        "SMS किंवा WhatsApp मधील लिंकवरून वीज बिल, FASTag किंवा चालान भरू नका.",
        "अधिकृत अ‍ॅप, BBPS किंवा parivahan.gov.in वर थेट बिलाची स्थिती तपासा.",
      ],
    },
    ruleRedFlags: {
      COLLECT_PIN_TO_RECEIVE:
        "पैसे मिळवण्यासाठी रिक्वेस्ट मंजूर करण्यास किंवा UPI PIN टाकण्यास सांगितले आहे",
      CREDENTIAL_HARVESTING_REQUEST:
        "गोपनीय माहिती (OTP, PIN, CVV) किंवा रिमोट अ‍ॅक्सेस मागितला आहे",
      ACCOUNT_BLOCK_THREAT: "बँक खाते किंवा UPI बंद करण्याची धमकी",
      URGENT_KYC_UPDATE: "तातडीने KYC अपडेट करण्याची मागणी",
      BILL_DISCONNECTION_THREAT:
        "वीज कनेक्शन, FASTag किंवा चालान कारवाईची धमकी",
      UNVERIFIED_SUPPORT_NUMBER:
        "अनोळखी १०-अंकी हेल्पलाइन नंबरवर कॉल करण्यास सांगितले आहे",
      PRIZE_OR_REWARD_CLAIM: "अनपेक्षित लॉटरी, बक्षीस किंवा कॅशबॅकचे आमिष",
      ADVANCE_FEE_PAYMENT:
        "बक्षीस किंवा कमाई मिळवण्यासाठी आधी शुल्क/पैसे भरण्यास सांगितले आहे",
      FAKE_JOB_OR_TASK_OFFER:
        "अवास्तव पार्ट-टाइम नोकरी किंवा टास्क कमाईची ऑफर",
      SUSPICIOUS_LINK_WITH_URGENCY:
        "घाईच्या भाषेसह संशयास्पद किंवा लहान लिंक",
      GENERIC_URGENCY_PRESSURE:
        "तातडीने कृती करण्यासाठी घाईची किंवा भीतीची भाषा",
    },
    ruleExplanations: {
      COLLECT_PIN_TO_RECEIVE:
        "पैसे मिळवण्यासाठी कधीही UPI PIN टाकण्याची किंवा कलेक्ट रिक्वेस्ट मंजूर करण्याची गरज नसते.",
      CREDENTIAL_HARVESTING_REQUEST:
        "संदेश गोपनीय सुरक्षा माहिती (OTP/PIN/CVV) किंवा स्क्रीन-शेअरिंग मागत आहे, जे बँक कधीही मागत नाही.",
      ACCOUNT_BLOCK_THREAT:
        "संदेशात तुमचे बँक खाते, सिम किंवा UPI सेवा बंद करण्याची धमकी दिली जात आहे.",
      URGENT_KYC_UPDATE:
        "घाईत लिंकवरून किंवा अनोळखी नंबरवरून KYC अपडेट करण्याचा दबाव आणला जात आहे.",
      BILL_DISCONNECTION_THREAT:
        "वीज कनेक्शन तोडण्याची, FASTag बंद करण्याची किंवा चालान दंडाची धमकी दिली जात आहे.",
      UNVERIFIED_SUPPORT_NUMBER:
        "अधिकृत बँक सेवेऐवजी अनोळखी मोबाइल नंबरवर कॉल करण्यास सांगितले जात आहे.",
      PRIZE_OR_REWARD_CLAIM:
        "संदेशात अनपेक्षित बक्षीस, लॉटरी किंवा कॅशबॅकचे आमिष दाखवले आहे.",
      ADVANCE_FEE_PAYMENT:
        "बक्षीस किंवा कमाई मिळवण्यासाठी आधी शुल्क किंवा पैसे भरण्यास सांगणे ही फसवणुकीची पद्धत आहे.",
      FAKE_JOB_OR_TASK_OFFER:
        "सोप्या दैनंदिन कमाईचे किंवा ऑनलाइन टास्कचे आमिष दाखवले आहे, जे टास्क-डिपॉझिट स्कॅममध्ये वापरले जाते.",
      SUSPICIOUS_LINK_WITH_URGENCY:
        "घाई किंवा धमकीसह लिंक पाठवणे ही फिशिंगची सामान्य पद्धत आहे.",
      GENERIC_URGENCY_PRESSURE:
        "तुम्हाला तपासणीसाठी वेळ मिळू नये म्हणून तात्काळ कृती करण्याचा दबाव आणला जात आहे.",
    },
  },
};
