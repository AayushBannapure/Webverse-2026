import { LanguageCode } from '@/types/monsoonwatch';

export interface TranslationDictionary {
  brand: string;
  tagline: string;
  nav: {
    home: string;
    map: string;
    report: string;
    myReports: string;
    shelters: string;
    safety: string;
    responderPortal: string;
    citizenPortal: string;
  };
  sos: {
    buttonLabel: string;
    shortLabel: string;
    modalTitle: string;
    disclaimer: string;
    demoNotice: string;
    categoryLabel: string;
    locationLabel: string;
    useGps: string;
    capturingGps: string;
    confirmSubmit: string;
    cancel: string;
    successTitle: string;
    assignedPriorityNote: string;
    officialContacts: string;
  };
  landing: {
    heroTitle: string;
    heroSubtitle: string;
    reportCta: string;
    sheltersCta: string;
    currentArea: string;
    predictivePreview: string;
    officialWarnings: string;
    noActiveWarnings: string;
    demoBanner: string;
    triggerDemo: string;
    resetDemo: string;
  };
  report: {
    title: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    selectDisaster: string;
    describeLabel: string;
    describePlaceholder: string;
    locationLabel: string;
    locationPlaceholder: string;
    detectLocation: string;
    attachPhoto: string;
    photoHint: string;
    next: string;
    back: string;
    submit: string;
    successTitle: string;
    incidentIdLabel: string;
    trackCta: string;
    validationError: string;
  };
  myReports: {
    title: string;
    empty: string;
    incidentId: string;
    submittedAt: string;
    priority: string;
    status: string;
    timeline: string;
  };
  shelters: {
    title: string;
    subtitle: string;
    originLabel: string;
    useMyLocation: string;
    capacity: string;
    facilities: string;
    accessibility: string;
    contact: string;
    lastVerified: string;
    routeClear: string;
    routeCaution: string;
    routeBlocked: string;
    sampleNotice: string;
  };
  safety: {
    title: string;
    subtitle: string;
    selectHazard: string;
    instructionsHeading: string;
    emergencyNumbers: string;
  };
  statuses: Record<string, string>;
  priorities: Record<string, string>;
  provenance: Record<string, string>;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    brand: 'MONSOONWATCH',
    tagline: 'Predict. Prepare. Protect.',
    nav: {
      home: 'Overview',
      map: 'Hazard Map',
      report: 'Report Emergency',
      myReports: 'My Reports',
      shelters: 'Shelters & Evacuation',
      safety: 'Safety Guide',
      responderPortal: 'Responder Command',
      citizenPortal: 'Citizen Portal',
    },
    sos: {
      buttonLabel: 'SOS — REQUEST EMERGENCY ASSISTANCE',
      shortLabel: 'SOS',
      modalTitle: 'Emergency SOS Confirmation',
      disclaimer:
        'MonsoonWatch is an emergency coordination aid and is NOT a substitute for official emergency services (Dial 112 / 100 / 101 / 108 in India).',
      demoNotice: 'DEMO MODE: This SOS will be logged as a simulated emergency request for demonstration.',
      categoryLabel: 'Emergency Category (Optional)',
      locationLabel: 'Your Current Location',
      useGps: 'Share GPS Location',
      capturingGps: 'Requesting location permission…',
      confirmSubmit: 'Confirm & Send SOS',
      cancel: 'Cancel',
      successTitle: 'SOS Request Logged',
      assignedPriorityNote:
        'Initial Priority: IMPORTANT. Authorized responders have been notified and will triage your request.',
      officialContacts: 'Official Emergency Helplines: National Emergency 112 · Fire 101 · Ambulance 108 · Disaster Helpline 1077',
    },
    landing: {
      heroTitle: 'Predictive Multi-Hazard Intelligence & Coordinated Response',
      heroSubtitle:
        'Understand what disaster could happen next, who and what infrastructure could be affected, and where safe evacuation routes lead.',
      reportCta: 'Report an Emergency',
      sheltersCta: 'Find Safe Shelters',
      currentArea: 'Monitored Region: Mumbai Metropolitan Sector',
      predictivePreview: 'Predictive Risk Preview',
      officialWarnings: 'Active Advisories & Warnings',
      noActiveWarnings: 'No active emergency warnings at this time.',
      demoBanner: 'LIVE DEMONSTRATION MODE ACTIVE — Simulated alerts, GPS & scenario data are clearly labelled.',
      triggerDemo: 'Run Full Demo Scenario',
      resetDemo: 'Reset Demo',
    },
    report: {
      title: 'Report an Emergency',
      step1: 'Disaster Type',
      step2: 'Situation Details',
      step3: 'Location',
      step4: 'Photo (Optional)',
      step5: 'Review & Submit',
      selectDisaster: 'Select the type of emergency or hazard',
      describeLabel: 'Describe what is happening',
      describePlaceholder: 'Example: Knee-deep waterlogging blocking main road near bus stop, 2 vehicles stalled.',
      locationLabel: 'Address or Landmark',
      locationPlaceholder: 'e.g. Hindmata Junction, Parel, Mumbai',
      detectLocation: 'Use Current GPS Coordinates',
      attachPhoto: 'Attach Photograph (Optional, max 5 MB)',
      photoHint: 'Images are used only for incident verification. Do not upload sensitive personal IDs.',
      next: 'Continue',
      back: 'Back',
      submit: 'Submit Emergency Report',
      successTitle: 'Emergency Report Submitted',
      incidentIdLabel: 'Your Unique Incident ID',
      trackCta: 'Track Report Progress',
      validationError: 'Please complete the required fields before continuing.',
    },
    myReports: {
      title: 'My Submitted Reports & SOS',
      empty: 'You have not submitted any reports in this session yet.',
      incidentId: 'Incident ID',
      submittedAt: 'Submitted',
      priority: 'Priority',
      status: 'Current Status',
      timeline: 'Public Progress Timeline',
    },
    shelters: {
      title: 'Evacuation & Shelter Finder',
      subtitle: 'Designated safe locations ranked by distance and hazard-free corridor suitability.',
      originLabel: 'Your Starting Location',
      useMyLocation: 'Use My GPS',
      capacity: 'Available Capacity',
      facilities: 'Facilities',
      accessibility: 'Accessibility',
      contact: 'Contact',
      lastVerified: 'Last Verified',
      routeClear: 'Suitable Corridor (No known blocked zones)',
      routeCaution: 'Caution (Passes near high-risk zone)',
      routeBlocked: 'Hazardous Corridor (Intersects blocked/restricted zone)',
      sampleNotice: 'Note: Sample shelters are clearly marked as Demonstration Samples alongside verified civic centres.',
    },
    safety: {
      title: 'Multilingual Disaster Safety Guide',
      subtitle: 'Clear, hazard-specific protective actions for citizens.',
      selectHazard: 'Select Hazard',
      instructionsHeading: 'Recommended Safety Actions',
      emergencyNumbers: 'Official Emergency Contacts',
    },
    statuses: {
      REPORTED: 'Reported',
      UNDER_REVIEW: 'Under Review',
      VERIFIED: 'Verified',
      DISPATCHED: 'Team Dispatched',
      ON_SCENE: 'Responders On Scene',
      RESOLVED: 'Resolved',
      DISMISSED: 'Dismissed',
    },
    priorities: {
      LOW: 'Low',
      MODERATE: 'Moderate',
      IMPORTANT: 'Important',
      HIGH: 'High',
      CRITICAL: 'Critical',
    },
    provenance: {
      LIVE_PUBLIC_DATA: 'LIVE PUBLIC DATA',
      HISTORICAL_PUBLIC_DATA: 'HISTORICAL PUBLIC DATA',
      MODEL_DERIVED_OUTPUT: 'MODEL-DERIVED OUTPUT',
      VERIFIED_OBSERVATION: 'VERIFIED OBSERVATION',
      SIMULATED_DEMONSTRATION_DATA: 'SIMULATED DEMONSTRATION DATA',
    },
  },
  hi: {
    brand: 'मॉनसूनवॉच (MONSOONWATCH)',
    tagline: 'पूर्वानुमान। तैयारी। सुरक्षा।',
    nav: {
      home: 'मुख्य पृष्ठ',
      map: 'खतरा मानचित्र',
      report: 'आपातकाल की सूचना दें',
      myReports: 'मेरी रिपोर्ट',
      shelters: 'आश्रय और निकासी',
      safety: 'सुरक्षा निर्देश',
      responderPortal: 'रिस्पॉन्डर कमांड सेंटर',
      citizenPortal: 'नागरिक पोर्टल',
    },
    sos: {
      buttonLabel: 'SOS — तत्काल आपातकालीन सहायता मांगें',
      shortLabel: 'SOS',
      modalTitle: 'आपातकालीन SOS पुष्टि',
      disclaimer:
        'मॉनसूनवॉच एक समन्वय सहायता प्रणाली है और आधिकारिक आपातकालीन सेवाओं (भारत में डायल 112 / 100 / 101 / 108) का विकल्प नहीं है।',
      demoNotice: 'डेमो मोड: यह SOS प्रदर्शन के लिए एक सिम्युलेटेड आपातकालीन अनुरोध के रूप में दर्ज होगा।',
      categoryLabel: 'आपातकाल श्रेणी (वैकल्पिक)',
      locationLabel: 'आपका वर्तमान स्थान',
      useGps: 'GPS स्थान साझा करें',
      capturingGps: 'स्थान अनुमति मांगी जा रही है…',
      confirmSubmit: 'पुष्टि करें और SOS भेजें',
      cancel: 'रद्द करें',
      successTitle: 'SOS अनुरोध दर्ज हो गया',
      assignedPriorityNote:
        'प्रारंभिक प्राथमिकता: IMPORTANT (महत्वपूर्ण)। अधिकृत रिस्पॉन्डर्स को सूचित कर दिया गया है।',
      officialContacts: 'आधिकारिक हेल्पलाइन: राष्ट्रीय आपातकाल 112 · अग्निशमन 101 · एम्बुलेंस 108 · आपदा 1077',
    },
    landing: {
      heroTitle: 'पूर्वानुमानित बहु-आपदा बुद्धिमत्ता और समन्वित प्रतिक्रिया',
      heroSubtitle:
        'जानें कि आगे कौन-सी आपदा आ सकती है, कौन-से क्षेत्र और संस्थान प्रभावित हो सकते हैं, और सुरक्षित निकासी मार्ग कहाँ हैं।',
      reportCta: 'आपातकाल की सूचना दें',
      sheltersCta: 'सुरक्षित आश्रय खोजें',
      currentArea: 'निगरानी क्षेत्र: मुंबई महानगर सेक्टर',
      predictivePreview: 'पूर्वानुमानित जोखिम झलक',
      officialWarnings: 'सक्रिय चेतावनियाँ और सूचनाएँ',
      noActiveWarnings: 'इस समय कोई सक्रिय आपातकालीन चेतावनी नहीं है।',
      demoBanner: 'लाइव डेमो मोड सक्रिय — सिम्युलेटेड अलर्ट, GPS और परिदृश्य डेटा स्पष्ट रूप से चिह्नित हैं।',
      triggerDemo: 'पूर्ण डेमो परिदृश्य चलाएं',
      resetDemo: 'डेमो रीसेट करें',
    },
    report: {
      title: 'आपातकाल की सूचना दें',
      step1: 'आपदा प्रकार',
      step2: 'स्थिति विवरण',
      step3: 'स्थान',
      step4: 'फोटो (वैकल्पिक)',
      step5: 'समीक्षा और सबमिट',
      selectDisaster: 'आपातकाल या खतरे का प्रकार चुनें',
      describeLabel: 'स्थिति का विवरण लिखें',
      describePlaceholder: 'उदाहरण: बस स्टॉप के पास मुख्य सड़क पर घुटनों तक पानी भरा है।',
      locationLabel: 'पता या निकटतम स्थान',
      locationPlaceholder: 'जैसे: हिंदमाता जंक्शन, परेल, मुंबई',
      detectLocation: 'वर्तमान GPS निर्देशांक उपयोग करें',
      attachPhoto: 'फोटो संलग्न करें (वैकल्पिक, अधिकतम 5 MB)',
      photoHint: 'फोटो का उपयोग केवल घटना की पुष्टि के लिए किया जाता है।',
      next: 'आगे बढ़ें',
      back: 'पीछे',
      submit: 'आपातकालीन रिपोर्ट भेजें',
      successTitle: 'आपातकालीन रिपोर्ट दर्ज हुई',
      incidentIdLabel: 'आपकी विशिष्ट घटना आईडी',
      trackCta: 'रिपोर्ट की प्रगति देखें',
      validationError: 'कृपया आगे बढ़ने से पहले आवश्यक जानकारी भरें।',
    },
    myReports: {
      title: 'मेरी दर्ज रिपोर्ट और SOS',
      empty: 'आपने इस सत्र में अभी तक कोई रिपोर्ट दर्ज नहीं की है।',
      incidentId: 'घटना आईडी',
      submittedAt: 'दर्ज समय',
      priority: 'प्राथमिकता',
      status: 'वर्तमान स्थिति',
      timeline: 'सार्वजनिक प्रगति समयरेखा',
    },
    shelters: {
      title: 'निकासी और आश्रय खोजक',
      subtitle: 'दूरी और सुरक्षित मार्ग उपयुक्तता के अनुसार सूचीबद्ध सुरक्षित स्थान।',
      originLabel: 'आपका प्रारंभिक स्थान',
      useMyLocation: 'मेरा GPS उपयोग करें',
      capacity: 'उपलब्ध क्षमता',
      facilities: 'सुविधाएँ',
      accessibility: 'सुगम्यता',
      contact: 'संपर्क',
      lastVerified: 'अंतिम सत्यापन',
      routeClear: 'उपयुक्त मार्ग (कोई अवरुद्ध क्षेत्र नहीं)',
      routeCaution: 'सावधानी (उच्च जोखिम क्षेत्र के पास से गुजरता है)',
      routeBlocked: 'खतरनाक मार्ग (अवरुद्ध/प्रतिबंधित क्षेत्र से गुजरता है)',
      sampleNotice: 'नोट: नमूना आश्रय स्पष्ट रूप से प्रदर्शन नमूने के रूप में चिह्नित हैं।',
    },
    safety: {
      title: 'बहुभाषी आपदा सुरक्षा मार्गदर्शिका',
      subtitle: 'नागरिकों के लिए आपदा-विशिष्ट स्पष्ट सुरक्षा निर्देश।',
      selectHazard: 'आपदा चुनें',
      instructionsHeading: 'अनुशंसित सुरक्षा कदम',
      emergencyNumbers: 'आधिकारिक आपातकालीन संपर्क',
    },
    statuses: {
      REPORTED: 'दर्ज किया गया',
      UNDER_REVIEW: 'समीक्षाधीन',
      VERIFIED: 'सत्यापित',
      DISPATCHED: 'टीम रवाना',
      ON_SCENE: 'टीम घटनास्थल पर',
      RESOLVED: 'समाधान हो गया',
      DISMISSED: 'खारिज',
    },
    priorities: {
      LOW: 'कम',
      MODERATE: 'मध्यम',
      IMPORTANT: 'महत्वपूर्ण',
      HIGH: 'उच्च',
      CRITICAL: 'अत्यंत गंभीर',
    },
    provenance: {
      LIVE_PUBLIC_DATA: 'लाइव सार्वजनिक डेटा',
      HISTORICAL_PUBLIC_DATA: 'ऐतिहासिक सार्वजनिक डेटा',
      MODEL_DERIVED_OUTPUT: 'मॉडल-आधारित आउटपुट',
      VERIFIED_OBSERVATION: 'सत्यापित अवलोकन',
      SIMULATED_DEMONSTRATION_DATA: 'सिम्युलेटेड डेमो डेटा',
    },
  },
  mr: {
    brand: 'मॉनसूनवॉच (MONSOONWATCH)',
    tagline: 'अंदाज. तयारी. संरक्षण.',
    nav: {
      home: 'मुख्यपृष्ठ',
      map: 'धोका नकाशा',
      report: 'आपत्कालाची नोंद करा',
      myReports: 'माझ्या तक्रारी',
      shelters: 'निवारा व स्थलांतर',
      safety: 'सुरक्षा मार्गदर्शक',
      responderPortal: 'प्रतिसाद कमांड सेंटर',
      citizenPortal: 'नागरिक पोर्टल',
    },
    sos: {
      buttonLabel: 'SOS — तातडीची आपत्कालीन मदत मागा',
      shortLabel: 'SOS',
      modalTitle: 'आपत्कालीन SOS पुष्टी',
      disclaimer:
        'मॉनसूनवॉच ही मदत समन्वय प्रणाली आहे आणि अधिकृत आपत्कालीन सेवांचा (भारतात ११२ / १०० / १०१ / १०८) पर्याय नाही.',
      demoNotice: 'डेमो मोड: हा SOS प्रात्यक्षिकासाठी सिम्युलेटेड विनंती म्हणून नोंदवला जाईल.',
      categoryLabel: 'आपत्कालीन प्रकार (ऐच्छिक)',
      locationLabel: 'तुमचे सध्याचे ठिकाण',
      useGps: 'GPS स्थान शेअर करा',
      capturingGps: 'स्थान परवानगी मागितली जात आहे…',
      confirmSubmit: 'पुष्टी करा आणि SOS पाठवा',
      cancel: 'रद्द करा',
      successTitle: 'SOS विनंती नोंदवली गेली',
      assignedPriorityNote:
        'प्रारंभिक प्राधान्य: IMPORTANT (महत्त्वाचे). अधिकृत पथकांना कळवले आहे.',
      officialContacts: 'अधिकृत हेल्पलाईन: राष्ट्रीय आपत्कालीन ११२ · अग्निशमन १०१ · रुग्णवाहिका १०८ · आपत्ती १०७७',
    },
    landing: {
      heroTitle: 'बहु-आपत्ती पूर्वानुमान बुद्धिमत्ता आणि समन्वित प्रतिसाद',
      heroSubtitle:
        'पुढे कोणती आपत्ती येऊ शकते, कोणते नागरिक व पायाभूत सुविधा प्रभावित होऊ शकतात आणि सुरक्षित स्थलांतर मार्ग कोणते आहेत ते जाणून घ्या.',
      reportCta: 'आपत्कालाची नोंद करा',
      sheltersCta: 'सुरक्षित निवारा शोधा',
      currentArea: 'निरीक्षण क्षेत्र: मुंबई महानगर विभाग',
      predictivePreview: 'पूर्वानुमानित धोका झलक',
      officialWarnings: 'सक्रिय इशारे व सूचना',
      noActiveWarnings: 'सध्या कोणताही सक्रिय आपत्कालीन इशारा नाही.',
      demoBanner: 'लाइव्ह डेमो मोड सुरू आहे — सिम्युलेटेड इशारे, GPS व डेटा स्पष्टपणे चिन्हांकित आहेत.',
      triggerDemo: 'संपूर्ण डेमो चालवा',
      resetDemo: 'डेमो रीसेट करा',
    },
    report: {
      title: 'आपत्कालाची नोंद करा',
      step1: 'आपत्ती प्रकार',
      step2: 'स्थिती तपशील',
      step3: 'ठिकाण',
      step4: 'फोटो (ऐच्छिक)',
      step5: 'तपासणी व सबमिट',
      selectDisaster: 'आपत्कालीन किंवा धोक्याचा प्रकार निवडा',
      describeLabel: 'परिस्थितीचे वर्णन करा',
      describePlaceholder: 'उदाहरण: बस थांब्याजवळ मुख्य रस्त्यावर गुडघाभर पाणी साचले आहे.',
      locationLabel: 'पत्ता किंवा जवळची खूण',
      locationPlaceholder: 'उदा. हिंदमाता जंक्शन, परळ, मुंबई',
      detectLocation: 'सध्याचे GPS निर्देशांक वापरा',
      attachPhoto: 'फोटो जोडा (ऐच्छिक, कमाल ५ MB)',
      photoHint: 'फोटो फक्त घटनेच्या पडताळणीसाठी वापरला जातो.',
      next: 'पुढे जा',
      back: 'मागे',
      submit: 'आपत्कालीन अहवाल पाठवा',
      successTitle: 'आपत्कालीन अहवाल नोंदवला गेला',
      incidentIdLabel: 'तुमचा विशेष घटना क्रमांक',
      trackCta: 'अहवालाची प्रगती पहा',
      validationError: 'कृपया पुढे जाण्यापूर्वी आवश्यक माहिती भरा.',
    },
    myReports: {
      title: 'माझे नोंदवलेले अहवाल आणि SOS',
      empty: 'तुम्ही या सत्रात अद्याप कोणताही अहवाल नोंदवलेला नाही.',
      incidentId: 'घटना क्रमांक',
      submittedAt: 'नोंदवलेली वेळ',
      priority: 'प्राधान्य',
      status: 'सध्याची स्थिती',
      timeline: 'सार्वजनिक प्रगती कालरेषा',
    },
    shelters: {
      title: 'स्थलांतर व निवारा केंद्र शोधक',
      subtitle: 'अंतर आणि सुरक्षित मार्गानुसार उपलब्ध सुरक्षित ठिकाणे.',
      originLabel: 'तुमचे सुरुवातीचे ठिकाण',
      useMyLocation: 'माझे GPS वापरा',
      capacity: 'उपलब्ध क्षमता',
      facilities: 'सुविधा',
      accessibility: 'प्रवेशयोग्यता',
      contact: 'संपर्क',
      lastVerified: 'शेवटची पडताळणी',
      routeClear: 'योग्य मार्ग (बंद रस्ते नाहीत)',
      routeCaution: 'सावधानता (उच्च धोका क्षेत्राजवळून मार्ग)',
      routeBlocked: 'धोकादायक मार्ग (बंद/प्रतिबंधित क्षेत्रातून जातो)',
      sampleNotice: 'टीप: नमुना निवारा केंद्रे स्पष्टपणे प्रात्यक्षिक नमुने म्हणून दर्शविली आहेत.',
    },
    safety: {
      title: 'बहुभाषिक आपत्ती सुरक्षा मार्गदर्शक',
      subtitle: 'नागरिकांसाठी आपत्तीनिहाय स्पष्ट सुरक्षा सूचना.',
      selectHazard: 'आपत्ती निवडा',
      instructionsHeading: 'शिफारस केलेल्या सुरक्षा उपाययोजना',
      emergencyNumbers: 'अधिकृत आपत्कालीन संपर्क',
    },
    statuses: {
      REPORTED: 'नोंदवलेले',
      UNDER_REVIEW: 'तपासणी सुरू',
      VERIFIED: 'पडताळलेले',
      DISPATCHED: 'पथक रवाना',
      ON_SCENE: 'पथक घटनास्थळी',
      RESOLVED: 'निराकरण झाले',
      DISMISSED: 'नाकारले',
    },
    priorities: {
      LOW: 'कमी',
      MODERATE: 'मध्यम',
      IMPORTANT: 'महत्त्वाचे',
      HIGH: 'उच्च',
      CRITICAL: 'अत्यंत गंभीर',
    },
    provenance: {
      LIVE_PUBLIC_DATA: 'थेट सार्वजनिक डेटा',
      HISTORICAL_PUBLIC_DATA: 'ऐतिहासिक सार्वजनिक डेटा',
      MODEL_DERIVED_OUTPUT: 'मॉडेल-आधारित निष्कर्ष',
      VERIFIED_OBSERVATION: 'पडताळलेले निरीक्षण',
      SIMULATED_DEMONSTRATION_DATA: 'सिम्युलेटेड डेमो डेटा',
    },
  },
};
