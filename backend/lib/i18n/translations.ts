export type Language = "en" | "hi" | "mr";

export interface TranslationContent {
  nav: {
    brand: string;
    home: string;
    howItWorks: string;
    safetyTips: string;
    languageLabel: string;
  };
  hero: {
    badge: string;
    heading: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    visualTitle: string;
    visualSubtitle: string;
    visualItems: [string, string, string];
  };
  checker: {
    sectionTitle: string;
    sectionSubtitle: string;
    privacyWarning: string;
    inputLabel: string;
    placeholder: string;
    charCountSuffix: string;
    overLimitError: string;
    clearButton: string;
    analyzeButton: string;
    milestoneTitle: string;
    milestoneMessage: string;
  };
  howItWorks: {
    title: string;
    subtitle: string;
    steps: Array<{
      stepNumber: string;
      title: string;
      description: string;
    }>;
  };
  categories: {
    title: string;
    subtitle: string;
    items: Array<{
      id: string;
      title: string;
      description: string;
      example: string;
    }>;
  };
  safety: {
    title: string;
    subtitle: string;
    tips: Array<{
      title: string;
      description: string;
    }>;
  };
  emergency: {
    title: string;
    subtitle: string;
    helplineLabel: string;
    helplineValue: string;
    helplineNote: string;
    portalLabel: string;
    portalValue: string;
    portalNote: string;
  };
  footer: {
    brand: string;
    purpose: string;
    disclaimer: string;
    navHeading: string;
    copyright: string;
  };
}

export const LANGUAGE_OPTIONS: Array<{ code: Language; label: string }> = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
];

export const TRANSLATIONS: Record<Language, TranslationContent> = {
  en: {
    nav: {
      brand: "UPI Scam Shield",
      home: "Home",
      howItWorks: "How It Works",
      safetyTips: "Safety Tips",
      languageLabel: "Select language",
    },
    hero: {
      badge: "Phase 1 • Awareness Foundation",
      heading: "Think Before You Tap.",
      subtitle:
        "UPI Scam Shield helps Indian digital-payment users recognize warning signs in suspicious SMS, WhatsApp, or payment-related messages before clicking links or approving requests.",
      primaryCta: "Check a Message",
      secondaryCta: "Learn How It Works",
      visualTitle: "Message Inspection Flow",
      visualSubtitle: "Designed for clarity, privacy, and cautious guidance",
      visualItems: [
        "Paste SMS or WhatsApp text manually",
        "No automatic inbox or UPI app access",
        "Plain-language guidance in English, हिंदी & मराठी",
      ],
    },
    checker: {
      sectionTitle: "Message Checker",
      sectionSubtitle:
        "Paste a suspicious payment SMS, WhatsApp forward, or email below to prepare it for inspection.",
      privacyWarning:
        "Privacy reminder: Do not paste OTPs, UPI PINs, passwords, card numbers, or bank account details.",
      inputLabel: "Suspicious message text",
      placeholder:
        "Paste an SMS, WhatsApp message, or payment-related text here (e.g., 'Your KYC is pending, click here to avoid account block...')",
      charCountSuffix: "characters",
      overLimitError:
        "Message exceeds the 5,000-character limit. Please shorten the text before continuing.",
      clearButton: "Clear",
      analyzeButton: "Analyze Message",
      milestoneTitle: "Phase 1 Foundation Active",
      milestoneMessage:
        "Automated scam detection and AI analysis are not active yet and will be available in the next development milestone. In the meantime, please review the common scam categories and safety tips below.",
    },
    howItWorks: {
      title: "How It Works",
      subtitle: "Three simple steps to evaluate a suspicious payment message.",
      steps: [
        {
          stepNumber: "01",
          title: "Paste a suspicious message",
          description:
            "Copy and paste the text of an SMS, WhatsApp message, or email you are unsure about.",
        },
        {
          stepNumber: "02",
          title: "Analyze potential scam indicators",
          description:
            "Upcoming milestones will check for urgent threats, lookalike links, unverified numbers, and UPI collect-request tricks.",
        },
        {
          stepNumber: "03",
          title: "Understand the risk and recommended action",
          description:
            "Receive plain-language reasons and safe next steps—never click suspicious links or share your UPI PIN.",
        },
      ],
    },
    categories: {
      title: "Common Scam Categories",
      subtitle:
        "Recognize the six most frequent message-based UPI and digital-payment fraud patterns.",
      items: [
        {
          id: "collect_request",
          title: "UPI Collect Request Scam",
          description:
            "Fraudsters claim you must approve a collect request or enter your UPI PIN to receive money or a refund.",
          example: "“Approve this ₹5,000 request to receive your cashback.”",
        },
        {
          id: "fake_kyc",
          title: "Fake KYC / Account Block",
          description:
            "Creates panic by threatening immediate bank, SIM, or UPI suspension unless you open an unofficial link.",
          example: "“Your account will be blocked today. Update KYC now.”",
        },
        {
          id: "fake_support",
          title: "Fake Customer Support",
          description:
            "Provides unverified phone numbers pretending to be bank, UPI app, or merchant helplines.",
          example: "“Call this helpline immediately to reverse a failed debit.”",
        },
        {
          id: "prize",
          title: "Lottery / Cashback Scam",
          description:
            "Promises unexpected rewards, scratch cards, or prizes while asking for a processing fee or UPI approval.",
          example: "“Congratulations! Pay ₹99 fee to claim your ₹25,000 prize.”",
        },
        {
          id: "job_task",
          title: "Fake Job / Task Scam",
          description:
            "Offers easy part-time income for liking posts or completing tasks, then demands upfront deposits.",
          example: "“Earn ₹3,000/day from home. Deposit ₹1,000 to unlock task.”",
        },
        {
          id: "bill_threat",
          title: "Electricity / FASTag / Challan Threat",
          description:
            "Warns of imminent power disconnection, FASTag blacklisting, or traffic penalties via unofficial links.",
          example: "“Electricity will be cut tonight at 9 PM. Pay via this link.”",
        },
      ],
    },
    safety: {
      title: "Safety Awareness",
      subtitle: "Essential habits to protect yourself and your family from payment fraud.",
      tips: [
        {
          title: "Never share your UPI PIN or OTP",
          description:
            "No bank, RBI official, or genuine customer-care agent will ever ask for your UPI PIN, OTP, or password.",
        },
        {
          title: "Never enter your UPI PIN to receive money",
          description:
            "A UPI PIN is only required to send money out of your account—never to receive a payment, prize, or refund.",
        },
        {
          title: "Verify customer-care numbers through official channels",
          description:
            "Always use the official banking app, the back of your debit/credit card, or the verified official website.",
        },
        {
          title: "Do not click suspicious payment links",
          description:
            "Avoid shortened URLs or unfamiliar links sent with urgent deadlines. Check directly inside your official app.",
        },
      ],
    },
    emergency: {
      title: "Emergency Help",
      subtitle:
        "If you suspect fraud or have already lost money, act immediately. Contact your bank first, then report through official government channels.",
      helplineLabel: "National Cybercrime Helpline",
      helplineValue: "1930",
      helplineNote: "Call immediately to report financial cyber fraud (India).",
      portalLabel: "Official Reporting Portal",
      portalValue: "cybercrime.gov.in",
      portalNote: "File an official complaint on the National Cyber Crime Reporting Portal.",
    },
    footer: {
      brand: "UPI Scam Shield",
      purpose:
        "An educational awareness and decision-support web app helping Indian digital-payment users spot suspicious message patterns.",
      disclaimer:
        "Disclaimer: UPI Scam Shield is an educational awareness tool—not a bank, payment service, law-enforcement agency, or guarantee of safety. Never share OTPs or UPI PINs.",
      navHeading: "Navigation",
      copyright: "Phase 1 Foundation • Educational & Portfolio Project",
    },
  },
  hi: {
    nav: {
      brand: "UPI Scam Shield",
      home: "होम",
      howItWorks: "यह कैसे काम करता है",
      safetyTips: "सुरक्षा सुझाव",
      languageLabel: "भाषा चुनें",
    },
    hero: {
      badge: "चरण 1 • जागरूकता आधार",
      heading: "टैप करने से पहले सोचें।",
      subtitle:
        "UPI Scam Shield भारतीय डिजिटल-भुगतान उपयोगकर्ताओं को संदिग्ध SMS, WhatsApp या भुगतान संदेशों में छिपे खतरों को समझने में मदद करता है, ताकि आप लिंक पर क्लिक करने या पैसे भेजने से पहले सावधान रहें।",
      primaryCta: "संदेश जांचें",
      secondaryCta: "जानें यह कैसे काम करता है",
      visualTitle: "संदेश जांच प्रक्रिया",
      visualSubtitle: "स्पष्टता, गोपनीयता और सावधानीपूर्ण मार्गदर्शन के लिए निर्मित",
      visualItems: [
        "SMS या WhatsApp संदेश स्वयं पेस्ट करें",
        "आपके इनबॉक्स या UPI ऐप तक कोई स्वचालित पहुंच नहीं",
        "English, हिंदी और मराठी में सरल भाषा का इंटरफ़ेस",
      ],
    },
    checker: {
      sectionTitle: "संदेश जांचकर्ता",
      sectionSubtitle:
        "जांच के लिए नीचे कोई भी संदिग्ध भुगतान SMS, WhatsApp संदेश या ईमेल पेस्ट करें।",
      privacyWarning:
        "गोपनीयता चेतावनी: कृपया OTP, UPI PIN, पासवर्ड, कार्ड नंबर या बैंक खाता विवरण पेस्ट न करें।",
      inputLabel: "संदिग्ध संदेश का टेक्स्ट",
      placeholder:
        "यहाँ SMS, WhatsApp संदेश या भुगतान से जुड़ा टेक्स्ट पेस्ट करें (उदा., 'आपका KYC अधूरा है, खाता बंद होने से बचाने के लिए लिंक खोलें...')",
      charCountSuffix: "अक्षर",
      overLimitError:
        "संदेश 5,000 अक्षरों की सीमा से अधिक है। कृपया आगे बढ़ने से पहले टेक्स्ट छोटा करें।",
      clearButton: "साफ़ करें",
      analyzeButton: "संदेश जांचें",
      milestoneTitle: "चरण 1 फ़ाउंडेशन सक्रिय",
      milestoneMessage:
        "स्वचालित स्कैम पहचान और AI विश्लेषण अभी सक्रिय नहीं है और यह अगले विकास चरण (माइलस्टोन) में उपलब्ध होगा। तब तक कृपया नीचे दिए गए सामान्य स्कैम प्रकार और सुरक्षा सुझाव देखें।",
    },
    howItWorks: {
      title: "यह कैसे काम करता है",
      subtitle: "संदिग्ध भुगतान संदेश को समझने के तीन आसान कदम।",
      steps: [
        {
          stepNumber: "01",
          title: "संदिग्ध संदेश पेस्ट करें",
          description:
            "जिस SMS, WhatsApp संदेश या ईमेल पर आपको संदेह हो, उसका टेक्स्ट कॉपी करके पेस्ट करें।",
        },
        {
          stepNumber: "02",
          title: "संभावित स्कैम संकेतों का विश्लेषण",
          description:
            "आगामी चरणों में जल्दबाज़ी की धमकी, नकली लिंक, अनजान नंबर और UPI कलेक्ट-रिक्वेस्ट चालों की जांच की जाएगी।",
        },
        {
          stepNumber: "03",
          title: "जोखिम और सुरक्षित कदम समझें",
          description:
            "सरल भाषा में कारण और सुरक्षित सलाह पाएं—कभी भी संदिग्ध लिंक न खोलें और UPI PIN साझा न करें।",
        },
      ],
    },
    categories: {
      title: "सामान्य स्कैम श्रेणियां",
      subtitle: "UPI और डिजिटल भुगतान से जुड़े छह आम संदेश-आधारित धोखाधड़ी के तरीके।",
      items: [
        {
          id: "collect_request",
          title: "UPI कलेक्ट रिक्वेस्ट स्कैम",
          description:
            "ठग दावा करते हैं कि पैसे या रिफंड पाने के लिए आपको कलेक्ट रिक्वेस्ट स्वीकार करनी होगी या UPI PIN डालना होगा।",
          example: "“अपना ₹5,000 कैशबैक पाने के लिए इस रिक्वेस्ट को अप्रूव करें।”",
        },
        {
          id: "fake_kyc",
          title: "नकली KYC / खाता बंद होने की धमकी",
          description:
            "तुरंत बैंक, सिम या UPI बंद होने का डर दिखाकर अनजान लिंक पर क्लिक करने के लिए दबाव डाला जाता है।",
          example: "“आपका खाता आज बंद हो जाएगा। अभी KYC अपडेट करें।”",
        },
        {
          id: "fake_support",
          title: "नकली कस्टमर सपोर्ट",
          description:
            "बैंक या UPI ऐप की हेल्पलाइन होने का दिखावा करते हुए अनजान फ़ोन नंबर दिए जाते हैं।",
          example: "“असफल भुगतान वापस पाने के लिए तुरंत इस नंबर पर कॉल करें।”",
        },
        {
          id: "prize",
          title: "लॉटरी / कैशबैक स्कैम",
          description:
            "अचानक इनाम या कैशबैक का लालच देकर पहले छोटा शुल्क या UPI अप्रूवल मांगा जाता है।",
          example: "“बधाई हो! ₹25,000 इनाम पाने के लिए ₹99 प्रोसेसिंग शुल्क दें।”",
        },
        {
          id: "job_task",
          title: "नकली नौकरी / टास्क स्कैम",
          description:
            "आसान पार्ट-टाइम कमाई का वादा करके पहले पैसे जमा करने के लिए कहा जाता है।",
          example: "“घर बैठे ₹3,000/दिन कमाएं। टास्क अनलॉक करने के लिए ₹1,000 जमा करें।”",
        },
        {
          id: "bill_threat",
          title: "बिजली / FASTag / चालान धमकी",
          description:
            "बिजली कटने, FASTag ब्लैकलिस्ट होने या चालान की धमकी देकर नकली लिंक से भुगतान कराया जाता है।",
          example: "“आज रात 9 बजे बिजली काट दी जाएगी। इस लिंक से तुरंत भुगतान करें।”",
        },
      ],
    },
    safety: {
      title: "सुरक्षा जागरूकता",
      subtitle: "खुद को और अपने परिवार को भुगतान धोखाधड़ी से बचाने के ज़रूरी नियम।",
      tips: [
        {
          title: "अपना UPI PIN या OTP कभी साझा न करें",
          description:
            "कोई भी बैंक, RBI या असली कस्टमर केयर कभी आपका UPI PIN, OTP या पासवर्ड नहीं मांगता।",
        },
        {
          title: "पैसे पाने के लिए कभी UPI PIN न डालें",
          description:
            "UPI PIN केवल पैसे भेजने के लिए होता है—पैसे, इनाम या रिफंड प्राप्त करने के लिए कभी नहीं।",
        },
        {
          title: "आधिकारिक माध्यम से ही कस्टमर-केयर नंबर जांचें",
          description:
            "हमेशा बैंक के आधिकारिक ऐप, कार्ड के पीछे लिखे नंबर या आधिकारिक वेबसाइट का उपयोग करें।",
        },
        {
          title: "संदिग्ध भुगतान लिंक पर क्लिक न करें",
          description:
            "जल्दबाज़ी वाले संदेशों में आए छोटे या अनजान लिंक से बचें और सीधे अपने आधिकारिक ऐप में जांच करें।",
        },
      ],
    },
    emergency: {
      title: "आपातकालीन सहायता",
      subtitle:
        "यदि आपको धोखाधड़ी का संदेह है या पैसे कट गए हैं, तो तुरंत कार्रवाई करें। पहले अपने बैंक से संपर्क करें, फिर आधिकारिक पोर्टल पर शिकायत दर्ज करें।",
      helplineLabel: "राष्ट्रीय साइबर क्राइम हेल्पलाइन",
      helplineValue: "1930",
      helplineNote: "वित्तीय साइबर धोखाधड़ी की रिपोर्ट करने के लिए तुरंत कॉल करें (भारत)।",
      portalLabel: "आधिकारिक रिपोर्टिंग पोर्टल",
      portalValue: "cybercrime.gov.in",
      portalNote: "राष्ट्रीय साइबर क्राइम रिपोर्टिंग पोर्टल पर आधिकारिक शिकायत दर्ज करें।",
    },
    footer: {
      brand: "UPI Scam Shield",
      purpose:
        "भारतीय डिजिटल-भुगतान उपयोगकर्ताओं को संदिग्ध संदेशों की पहचान समझाने वाला एक शैक्षिक जागरूकता वेब ऐप।",
      disclaimer:
        "अस्वीकरण: UPI Scam Shield केवल एक जागरूकता और सहायता उपकरण है—यह कोई बैंक, भुगतान सेवा, पुलिस सेवा या सुरक्षा की गारंटी नहीं है।",
      navHeading: "नेविगेशन",
      copyright: "चरण 1 फ़ाउंडेशन • शैक्षिक और पोर्टफ़ोलियो प्रोजेक्ट",
    },
  },
  mr: {
    nav: {
      brand: "UPI Scam Shield",
      home: "मुख्यपृष्ठ",
      howItWorks: "हे कसे कार्य करते",
      safetyTips: "सुरक्षा टिप्स",
      languageLabel: "भाषा निवडा",
    },
    hero: {
      badge: "टप्पा १ • जनजागृती पाया",
      heading: "टॅप करण्यापूर्वी विचार करा.",
      subtitle:
        "UPI Scam Shield भारतीय डिजिटल पेमेंट वापरकर्त्यांना संशयास्पद SMS, WhatsApp किंवा पेमेंट संदेशांमधील धोक्याची चिन्हे ओळखण्यास मदत करते, जेणेकरून तुम्ही लिंकवर क्लिक करण्यापूर्वी किंवा पैसे पाठवण्यापूर्वी सावध राहाल.",
      primaryCta: "संदेश तपासा",
      secondaryCta: "हे कसे कार्य करते ते पहा",
      visualTitle: "संदेश तपासणी प्रक्रिया",
      visualSubtitle: "स्पष्टता, गोपनीयता आणि सुरक्षित मार्गदर्शनासाठी तयार केलेले",
      visualItems: [
        "SMS किंवा WhatsApp मजकूर स्वतः पेस्ट करा",
        "इनबॉक्स किंवा UPI अ‍ॅपचा कोणताही स्वयंचलित वापर नाही",
        "English, हिंदी आणि मराठी मध्ये सोप्या भाषेत इंटरफेस",
      ],
    },
    checker: {
      sectionTitle: "संदेश तपासणी",
      sectionSubtitle:
        "तपासणीसाठी खाली कोणताही संशयास्पद पेमेंट SMS, WhatsApp संदेश किंवा ईमेल पेस्ट करा.",
      privacyWarning:
        "गोपनीयता सूचना: कृपया OTP, UPI PIN, पासवर्ड, कार्ड क्रमांक किंवा बँक खाते तपशील पेस्ट करू नका.",
      inputLabel: "संशयास्पद संदेशाचा मजकूर",
      placeholder:
        "येथे SMS, WhatsApp संदेश किंवा पेमेंटशी संबंधित मजकूर पेस्ट करा (उदा., 'तुमचे KYC अपूर्ण आहे, खाते बंद होऊ नये म्हणून लिंक उघडा...')",
      charCountSuffix: "अक्षरे",
      overLimitError:
        "संदेश ५,००० अक्षरांच्या मर्यादेपेक्षा मोठा आहे. कृपया पुढे जाण्यापूर्वी मजकूर लहान करा.",
      clearButton: "साफ करा",
      analyzeButton: "संदेश तपासा",
      milestoneTitle: "टप्पा १ फाउंडेशन सक्रिय",
      milestoneMessage:
        "स्वयंचलित स्कॅम ओळख आणि AI विश्लेषण अद्याप सक्रिय नाही आणि पुढील विकास टप्प्यात उपलब्ध होईल. तोपर्यंत कृपया खालील सामान्य स्कॅम प्रकार आणि सुरक्षा टिप्स पहा.",
    },
    howItWorks: {
      title: "हे कसे कार्य करते",
      subtitle: "संशयास्पद पेमेंट संदेश समजून घेण्याचे तीन सोपे टप्पे.",
      steps: [
        {
          stepNumber: "01",
          title: "संशयास्पद संदेश पेस्ट करा",
          description:
            "ज्या SMS, WhatsApp संदेशाबद्दल किंवा ईमेलबद्दल शंका आहे, तो मजकूर कॉपी करून पेस्ट करा.",
        },
        {
          stepNumber: "02",
          title: "संभाव्य स्कॅम संकेतांचे विश्लेषण",
          description:
            "पुढील टप्प्यांत घाईची धमकी, बनावट लिंक, अनोळखी नंबर आणि UPI कलेक्ट-रिक्वेस्ट युक्त्या तपासल्या जातील.",
        },
        {
          stepNumber: "03",
          title: "धोका आणि सुरक्षित कृती समजून घ्या",
          description:
            "सोप्या भाषेत कारणे आणि सुरक्षित पावले पहा—कधीही संशयास्पद लिंक उघडू नका किंवा UPI PIN शेअर करू नका.",
        },
      ],
    },
    categories: {
      title: "सामान्य स्कॅम प्रकार",
      subtitle: "UPI आणि डिजिटल पेमेंटशी संबंधित सहा प्रमुख संदेश-आधारित फसवणूक पद्धती.",
      items: [
        {
          id: "collect_request",
          title: "UPI कलेक्ट रिक्वेस्ट स्कॅम",
          description:
            "फसवणूक करणारे दावा करतात की पैसे किंवा रिफंड मिळवण्यासाठी कलेक्ट रिक्वेस्ट मंजूर करा किंवा UPI PIN टाका.",
          example: "“तुमचा ₹५,००० कॅशबॅक मिळवण्यासाठी ही रिक्वेस्ट मंजूर करा.”",
        },
        {
          id: "fake_kyc",
          title: "बनावट KYC / खाते बंद होण्याची धमकी",
          description:
            "बँक खाते, सिम किंवा UPI तात्काळ बंद होईल अशी भीती दाखवून अनोळखी लिंक उघडायला लावली जाते.",
          example: "“तुमचे खाते आज बंद होईल. लगेच KYC अपडेट करा.”",
        },
        {
          id: "fake_support",
          title: "बनावट कस्टमर सपोर्ट",
          description:
            "बँक किंवा UPI अ‍ॅपची हेल्पलाइन असल्याचे भासवून अनोळखी फोन नंबर दिले जातात.",
          example: "“अयशस्वी पेमेंट परत मिळवण्यासाठी तात्काळ या नंबरवर कॉल करा.”",
        },
        {
          id: "prize",
          title: "लॉटरी / कॅशबॅक स्कॅम",
          description:
            "अचानक बक्षीस किंवा कॅशबॅकचे आमिष दाखवून आधी शुल्क भरण्यास किंवा UPI मंजुरी देण्यास सांगितले जाते.",
          example: "“अभिनंदन! ₹२५,००० बक्षीस मिळवण्यासाठी ₹९९ शुल्क भरा.”",
        },
        {
          id: "job_task",
          title: "बनावट नोकरी / टास्क स्कॅम",
          description:
            "सोप्या पार्ट-टाइम कामातून मोठ्या कमाईचे आमिष दाखवून आधी पैसे जमा करण्यास सांगितले जाते.",
          example: "“घरबसल्या ₹३,०००/दिवस कमवा. टास्क सुरू करण्यासाठी ₹१,००० जमा करा.”",
        },
        {
          id: "bill_threat",
          title: "वीज / FASTag / चालान धमकी",
          description:
            "वीज कनेक्शन तोडण्याची, FASTag ब्लॅकलिस्ट होण्याची किंवा चालानची धमकी देऊन बनावट लिंकवरून पेमेंट मागितले जाते.",
          example: "“आज रात्री ९ वाजता वीज कनेक्शन तोडले जाईल. या लिंकवरून भरा.”",
        },
      ],
    },
    safety: {
      title: "सुरक्षा जनजागृती",
      subtitle: "स्वतःला आणि कुटुंबाला डिजिटल पेमेंट फसवणुकीपासून वाचवण्याच्या महत्त्वाच्या सवयी.",
      tips: [
        {
          title: "तुमचा UPI PIN किंवा OTP कधीही शेअर करू नका",
          description:
            "कोणतीही बँक, RBI किंवा अधिकृत ग्राहक सेवा कधीही तुमचा UPI PIN, OTP किंवा पासवर्ड मागत नाही.",
        },
        {
          title: "पैसे मिळवण्यासाठी कधीही UPI PIN टाकू नका",
          description:
            "UPI PIN फक्त पैसे पाठवण्यासाठी आवश्यक असतो—पैसे, बक्षीस किंवा रिफंड मिळवण्यासाठी कधीही नाही.",
        },
        {
          title: "अधिकृत माध्यमातूनच कस्टमर-केअर नंबर तपासा",
          description:
            "नेहमी बँकेचे अधिकृत अ‍ॅप, कार्डच्या मागील नंबर किंवा अधिकृत वेबसाइट वापरा.",
        },
        {
          title: "संशयास्पद पेमेंट लिंकवर क्लिक करू नका",
          description:
            "घाई करणाऱ्या संदेशांमधील अनोळखी किंवा लहान लिंक टाळा आणि थेट अधिकृत अ‍ॅपमध्ये तपासा.",
        },
      ],
    },
    emergency: {
      title: "तातडीची मदत",
      subtitle:
        "तुम्हाला फसवणुकीचा संशय असल्यास किंवा पैसे गेले असल्यास तात्काळ कारवाई करा. आधी तुमच्या बँकेशी संपर्क साधा आणि अधिकृत सरकारी पोर्टलवर तक्रार नोंदवा.",
      helplineLabel: "राष्ट्रीय सायबर क्राइम हेल्पलाइन",
      helplineValue: "1930",
      helplineNote: "आर्थिक सायबर फसवणुकीची तक्रार करण्यासाठी तात्काळ कॉल करा (भारत).",
      portalLabel: "अधिकृत तक्रार पोर्टल",
      portalValue: "cybercrime.gov.in",
      portalNote: "राष्ट्रीय सायबर क्राइम रिपोर्टिंग पोर्टलवर अधिकृत तक्रार नोंदवा.",
    },
    footer: {
      brand: "UPI Scam Shield",
      purpose:
        "भारतीय डिजिटल पेमेंट वापरकर्त्यांना संशयास्पद संदेश ओळखण्यास मदत करणारे शैक्षणिक जनजागृती वेब अ‍ॅप.",
      disclaimer:
        "अस्वीकरण: UPI Scam Shield हे केवळ जनजागृती आणि मार्गदर्शनासाठीचे साधन आहे—हे बँक, पेमेंट सेवा, पोलीस सेवा किंवा सुरक्षिततेची हमी नाही.",
      navHeading: "नेव्हिगेशन",
      copyright: "टप्पा १ फाउंडेशन • शैक्षणिक आणि पोर्टफोलिओ प्रकल्प",
    },
  },
};
