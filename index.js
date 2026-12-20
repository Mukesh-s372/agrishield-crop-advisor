/* =====================================================
   AgriShield AI - Team Byteforce-4
   Features:
   1. Config, AP + India Market Dataset, Bilingual I18N (EN / తెలుగు)
   2. Built-in Andhra Pradesh Weather + 3-Day Forecast (Open-Meteo)
   3. Irrigation Advice Engine
   4. Soil Photo Water Check (On-device Pixel + Weather Engine / Optional Gemini Vision)
   5. AI Leaf Disease Check & Crop-Saving Plan (On-device / Teachable Machine / Optional Gemini Vision)
   6. Bilingual Smart Farming & Market Chatbot
   7. Live Market Prices (Vijayawada & Mandis + Optional data.gov.in Sync)
   ===================================================== */

/* ---------- 1. CONFIG & DATA ---------- */

// Optional Teachable Machine shareable URL. Leave "" to use On-Device Vision / Gemini Vision.
const DISEASE_MODEL_URL = "";

const STORAGE_GEMINI_KEY = "agrishield_gemini_key";
const STORAGE_AGMARK_KEY = "agrishield_agmark_key";
const STORAGE_LANG = "agrishield_lang";
const STORAGE_PRICE_SNAP = "agrishield_price_snapshot";

// Average crop water need (mm/day)
const CROP_WATER = {
  rice: 7.0,
  chilli: 5.5,
  cotton: 5.2,
  tomato: 5.0,
  groundnut: 4.5,
  maize: 5.0,
  sugarcane: 8.0,
  wheat: 4.0
};

// Soil retention multiplier
const SOIL_FACTOR = {
  sandy: 1.2,
  loam: 1.0,
  clay: 0.85,
  black: 0.82,
  red: 1.12
};

// Reference mandi rates (₹/quintal) featuring Vijayawada & major Andhra Pradesh + India markets
const DEFAULT_PRICES = [
  { crop: "Tomato",    market: "Vijayawada",    state: "Andhra Pradesh", price: 1950, trend: "up" },
  { crop: "Rice (Paddy)", market: "Vijayawada", state: "Andhra Pradesh", price: 2380, trend: "up" },
  { crop: "Chilli (Dry)", market: "Guntur",     state: "Andhra Pradesh", price: 16800, trend: "up" },
  { crop: "Banana",    market: "Vijayawada",    state: "Andhra Pradesh", price: 2200, trend: "up" },
  { crop: "Cotton",    market: "Adilabad",      state: "Telangana",      price: 7200, trend: "down" },
  { crop: "Groundnut", market: "Kurnool",       state: "Andhra Pradesh", price: 6450, trend: "up" },
  { crop: "Maize",     market: "Rajahmundry",   state: "Andhra Pradesh", price: 2180, trend: "up" },
  { crop: "Onion",     market: "Kurnool",       state: "Andhra Pradesh", price: 1620, trend: "down" },
  { crop: "Turmeric",  market: "Duggirala (Guntur)", state: "Andhra Pradesh", price: 13400, trend: "up" },
  { crop: "Sugarcane", market: "Vijayawada",    state: "Andhra Pradesh", price: 365,  trend: "up" },
  { crop: "Black Gram", market: "Tenali (Guntur)", state: "Andhra Pradesh", price: 7850, trend: "up" },
  { crop: "Tomato",    market: "Visakhapatnam", state: "Andhra Pradesh", price: 2050, trend: "up" },
  { crop: "Rice (Paddy)", market: "Nellore",    state: "Andhra Pradesh", price: 2420, trend: "up" },
  { crop: "Groundnut", market: "Anantapur",     state: "Andhra Pradesh", price: 6300, trend: "down" },
  { crop: "Tomato",    market: "Hyderabad",     state: "Telangana",      price: 1850, trend: "up" },
  { crop: "Onion",     market: "Nashik",        state: "Maharashtra",    price: 1500, trend: "down" },
  { crop: "Wheat",     market: "Indore",        state: "Madhya Pradesh", price: 2450, trend: "up" },
  { crop: "Potato",    market: "Agra",          state: "Uttar Pradesh",  price: 1200, trend: "down" }
];

let PRICES = DEFAULT_PRICES.slice();
let priceSourceLive = false;
let currentLang = localStorage.getItem(STORAGE_LANG) === "te" ? "te" : "en";

const I18N = {
  en: {
    navWeather: "Weather",
    navSoil: "Soil Water",
    navDisease: "Crop Disease",
    navChat: "AI Chat",
    navPrices: "Market Prices",
    settingsBtn: "Keys (Optional)",
    heroBadge1: "Andhra Pradesh Ready",
    heroBadge2: "Soil, Leaf & Fruit Photo AI",
    heroBadge3: "Vijayawada Mandi Rates",
    heroTitle: "Your all-in-one AI farming assistant",
    heroSubtitle: "Find the crop disease and how fast it spreads from leaf and fruit photos, check soil dryness and when to water by photo, track Andhra Pradesh weather, and compare live market prices.",
    heroCtaLeaf: "Scan Leaf & Fruit Disease",
    heroCtaSoil: "Check Soil Dryness",
    heroCtaPrices: "Vijayawada Prices",
    settingsTitle: "Optional AI & Live Market Keys",
    closeBtn: "Close",
    settingsDesc: "AgriShield works immediately with no API key! If you have free keys, paste them here (saved only in your browser) to unlock Gemini Vision AI and live Agmarknet mandi sync.",
    geminiKeyLabel: "Gemini API Key (optional — for deep Vision AI & chat)",
    agmarkKeyLabel: "data.gov.in API Key (optional — for live Agmarknet rates)",
    saveKeysBtn: "Save Keys",
    clearKeysBtn: "Clear Keys",
    weatherTitle: "Built-in Andhra Pradesh Weather & Irrigation",
    cityPlaceholder: "Enter AP town / city (e.g. Vijayawada, Guntur)",
    getWeatherBtn: "Get weather",
    gpsBtn: "Use my location",
    apQuickLabel: "Andhra Pradesh quick locations:",
    cropLabel: "Your crop:",
    soilLabel: "Soil:",
    soilCheckTitle: "Soil Photo Water Check",
    soilModeLocal: "Photo + Weather Engine",
    soilModeGemini: "Gemini Vision AI",
    soilCheckDesc: "Upload or snap a close-up photo of your field soil. We read the dryness level, tell you how dry the soil is, and give you a clear time and amount to water your crop.",
    soilTip: "Best photo: fill the frame with soil, take it in daylight with no shadow, and avoid flash. After the result, tap the feedback button so the reading gets better for your soil.",
    soilUploadLabel: "Choose or capture a soil photo",
    uploadSub: "Supports JPG, PNG, WebP",
    soilEmpty: "No soil photo yet. Upload one to check if irrigation is needed.",
    diseaseTitle: "AI Crop Disease, Spread & Crop-Saving Plan",
    diseaseDesc: "Upload a crop leaf photo, a fruit photo, or both. Get the likely disease, how it spreads and how fast it can reach the rest of your crop, plus step-by-step actions to stop it.",
    leafUploadLabel: "Leaf photo — choose or capture",
    fruitUploadLabel: "Fruit photo — choose or capture",
    leafEmpty: "No leaf or fruit image yet. Upload a photo to find the disease and its spread.",
    chatTitle: "AI Farming & Market Chatbot",
    chatPlaceholder: "Ask about irrigation, diseases, or Vijayawada prices…",
    sendBtn: "Send",
    pricesTitle: "Crop Market Prices (Vijayawada & Mandis)",
    pricePlaceholder: "Search crop or city (e.g. tomato, Vijayawada, Guntur)",
    syncPricesBtn: "Sync Live Prices",
    filterAll: "All Places",
    filterAP: "Andhra Pradesh",
    filterVja: "Vijayawada Only",
    thCrop: "Crop",
    thMarket: "Market",
    thPrice: "Price (₹/quintal)",
    thTrend: "Trend",
    priceNoteDefault: "Showing example reference Andhra Pradesh & India mandi rates (collected December 2026 — not today's price). Add a free data.gov.in API key in Keys (Optional) to pull live daily Agmarknet prices.",
    priceNoteLive: "Live Andhra Pradesh mandi rates from Agmarknet (data.gov.in). Updated: {time}.",
    priceNoteFailed: "Could not reach the Agmarknet live feed. Showing example reference AP & India rates (collected December 2026 — not today's price).",
    priceBadgeRef: "Reference Mandi Rates",
    priceBadgeLive: "Live Agmarknet Data",
    sortBtn: "Sort by price ↓",
    steady: "No change",
    newTrend: "New",
    ariaCity: "Village or city name",
    ariaChat: "Ask about irrigation, leaf disease, soil, or market prices",
    ariaPrices: "Search crop or market",
    leafBadgeLocal: "On-Device Vision (trained models)",
    chatBadgeLocal: "Smart Assistant",
    modeNoteLocal: "On-device vision is active (no API key needed). Leaf and fruit photos each use a small trained model plus simple photo rules. Add a leaf photo, a fruit photo, or both to get the disease and its spread risk. Add an optional Gemini key in Keys (Optional) for deeper recognition.",
    tmNoLib: "Teachable Machine library did not load. Using On-Device Vision.",
    tmLoaded: "Custom Teachable Machine AI model loaded for leaf photos.",
    tmFailed: "Could not load custom model. Using On-Device Vision.",
    gpsUnsupported: "Location is not supported in this browser. Type your town name above.",
    gpsDenied: "Location permission denied. Type your town name instead.",
    gpsFailed: "Could not get your location. Type your town name instead.",
    findingLocation: "Finding your location…",
    yourLocation: "Your location",
    footerText: "Built by Team Byteforce-4 for the 1M1B Hackathon · AgriShield AI",
    sortDesc: "Sort by price ↓",
    sortAsc: "Sort by price ↑",
    rising: "▲ Rising",
    falling: "▼ Falling",
    noPriceMatch: "No matching crop or market found.",
    lblLocation: "Location",
    lblTemp: "Temperature",
    lblHumidity: "Humidity",
    lblWind: "Wind",
    lblRainChance: "Rain chance today",
    lblRainToday: "Rain expected today",
    lblRainTomorrow: "Rain tomorrow",
    dayToday: "Today",
    dayTomorrow: "Tomorrow",
    dayNext: "Day 3",
    loadingWeather: "Loading weather…",
    needWeatherAdvice: "Load weather first to get irrigation advice.",
    chips: {
      waterToday: "Should I water today?",
      vijayawadaPrice: "Tomato price in Vijayawada?",
      stopSpread: "How to stop leaf disease spread?",
      soilNeed: "Does my soil need water?",
      rainTomorrow: "Will it rain tomorrow?",
      howMuchRice: "How much water for rice?"
    },
    welcomeBot: "Namaste! I'm AgriShield AI. Ask me about Vijayawada weather, whether your soil needs water, stopping leaf disease spread, or crop market prices."
  },
  te: {
    navWeather: "వాతావరణం",
    navSoil: "మట్టి తేమ",
    navDisease: "పంట రోగం",
    navChat: "AI చాట్",
    navPrices: "మార్కెట్ ధరలు",
    settingsBtn: "కీలు (ఐచ్ఛికం)",
    heroBadge1: "ఆంధ్రప్రదేశ్ సిద్ధం",
    heroBadge2: "మట్టి, ఆకు & కాయ ఫోటో AI",
    heroBadge3: "విజయవాడ మార్కెట్ ధరలు",
    heroTitle: "మీ సంపూర్ణ AI వ్యవసాయ సహాయకుడు",
    heroSubtitle: "ఆకు మరియు కాయ ఫోటోలతో పంట రోగాన్ని, దాని వ్యాప్తి వేగాన్ని తెలుసుకోండి. మట్టి ఫోటోతో పొడితనం, నీరు ఎప్పుడు పెట్టాలో చూడండి. ఆంధ్రప్రదేశ్ వాతావరణం & లైవ్ మార్కెట్ ధరలు కూడా చూడండి.",
    heroCtaLeaf: "ఆకు & కాయ రోగం పరీక్ష",
    heroCtaSoil: "మట్టి పొడితనం పరీక్ష",
    heroCtaPrices: "విజయవాడ ధరలు",
    settingsTitle: "ఐచ్ఛిక AI & లైవ్ మార్కెట్ కీలు",
    closeBtn: "మూసివేయి",
    settingsDesc: "AgriShield ఎలాంటి API కీ లేకుండానే పనిచేస్తుంది! మీ దగ్గర ఉచిత Gemini లేదా data.gov.in కీ ఉంటే ఇక్కడ సేవ్ చేయండి.",
    geminiKeyLabel: "Gemini API కీ (ఐచ్ఛికం — లోతైన ఫోటో AI & చాట్ కోసం)",
    agmarkKeyLabel: "data.gov.in API కీ (ఐచ్ఛికం — లైవ్ Agmarknet ధరల కోసం)",
    saveKeysBtn: "కీలు సేవ్ చేయి",
    clearKeysBtn: "కీలు తొలగించు",
    weatherTitle: "ఆంధ్రప్రదేశ్ వాతావరణం & నీటిపారుదల సలహా",
    cityPlaceholder: "ఆంధ్రప్రదేశ్ నగరం / గ్రామం నమోదు చేయండి (ఉదా: Vijayawada, Guntur)",
    getWeatherBtn: "వాతావరణం చూడు",
    gpsBtn: "నా లొకేషన్",
    apQuickLabel: "ఆంధ్రప్రదేశ్ ముఖ్య ప్రాంతాలు:",
    cropLabel: "మీ పంట:",
    soilLabel: "నేల రకం:",
    soilCheckTitle: "మట్టి ఫోటో నీటి పరీక్ష",
    soilModeLocal: "ఫోటో + వాతావరణ విశ్లేషణ",
    soilModeGemini: "Gemini విజన్ AI",
    soilCheckDesc: "మీ పొలం మట్టిని దగ్గరగా ఫోటో తీసి అప్‌లోడ్ చేయండి. మట్టి పొడితనాన్ని చదివి, ఎంత పొడిగా ఉందో చెప్పి, నీరు ఎప్పుడు, ఎంత ఇవ్వాలో స్పష్టంగా చెబుతాము.",
    soilTip: "మంచి ఫోటో: ఫ్రేమ్ మొత్తం మట్టితో నిండాలి, నీడ లేకుండా పగటి వెలుతురులో తీయండి, ఫ్లాష్ వాడకండి. ఫలితం వచ్చాక ఫీడ్‌బ్యాక్ బటన్ నొక్కండి — అప్పుడు మీ నేలకు రీడింగ్ మరింత కచ్చితంగా అవుతుంది.",
    soilUploadLabel: "మట్టి ఫోటో ఎంచుకోండి లేదా తీయండి",
    uploadSub: "JPG, PNG, WebP సపోర్ట్ చేస్తుంది",
    soilEmpty: "ఇంకా మట్టి ఫోటో అప్‌లోడ్ చేయలేదు. నీరు అవసరమో చూడటానికి ఫోటో పెట్టండి.",
    diseaseTitle: "AI పంట రోగం, వ్యాప్తి & పంట రక్షణ ప్రణాళిక",
    diseaseDesc: "ఆకు ఫోటో, కాయ ఫోటో లేదా రెండూ అప్‌లోడ్ చేయండి. సంభావ్య రోగం, అది ఎలా వ్యాపిస్తుంది, ఎంత వేగంగా మిగతా పంటకు చేరుతుంది, దాన్ని ఆపే దశలవారీ చర్యలు తెలుసుకోండి.",
    leafUploadLabel: "ఆకు ఫోటో — ఎంచుకోండి లేదా తీయండి",
    fruitUploadLabel: "కాయ ఫోటో — ఎంచుకోండి లేదా తీయండి",
    leafEmpty: "ఇంకా ఆకు లేదా కాయ ఫోటో లేదు. రోగం, దాని వ్యాప్తి తెలుసుకోవడానికి ఫోటో అప్‌లోడ్ చేయండి.",
    chatTitle: "AI వ్యవసాయ & మార్కెట్ చాట్‌బాట్",
    chatPlaceholder: "నీరు, ఆకు రోగం లేదా విజయవాడ ధరల గురించి అడగండి…",
    sendBtn: "పంపండి",
    pricesTitle: "పంట మార్కెట్ ధరలు (విజయవాడ & ఇతర ప్రాంతాలు)",
    pricePlaceholder: "పంట లేదా నగరం వెతకండి (ఉదా: Tomato, Vijayawada, Guntur)",
    syncPricesBtn: "లైవ్ ధరలు తెచ్చుకో",
    filterAll: "అన్ని ప్రాంతాలు",
    filterAP: "ఆంధ్రప్రదేశ్",
    filterVja: "విజయవాడ మాత్రమే",
    thCrop: "పంట",
    thMarket: "మార్కెట్",
    thPrice: "ధర (₹/క్వింటాల్)",
    thTrend: "ధోరణి",
    priceNoteDefault: "ఇవి ఉదాహరణ సూచన ధరలు (డిసెంబర్ 2026లో సేకరించినవి — ఈరోజు ధర కాదు). లైవ్ Agmarknet ధరల కోసం Keys (Optional) లో ఉచిత data.gov.in కీ జోడించండి.",
    priceNoteLive: "Agmarknet (data.gov.in) నుండి ఆంధ్రప్రదేశ్ లైవ్ మార్కెట్ ధరలు. చివరి నవీకరణ: {time}.",
    priceNoteFailed: "Agmarknet లైవ్ ఫీడ్ అందుబాటులో లేదు. ఉదాహరణ సూచన ధరలు (డిసెంబర్ 2026లో సేకరించినవి — ఈరోజు ధర కాదు) చూపబడుతున్నాయి.",
    priceBadgeRef: "సూచన మార్కెట్ ధరలు",
    priceBadgeLive: "లైవ్ Agmarknet ధరలు",
    sortBtn: "ధర క్రమం ↓",
    steady: "మార్పు లేదు",
    newTrend: "కొత్తది",
    ariaCity: "గ్రామం లేదా నగరం పేరు",
    ariaChat: "నీరు, ఆకు రోగం, మట్టి లేదా మార్కెట్ ధరల గురించి అడగండి",
    ariaPrices: "పంట లేదా మార్కెట్ వెతకండి",
    leafBadgeLocal: "ఆన్-డివైస్ శిక్షణ పొందిన విజన్",
    chatBadgeLocal: "స్మార్ట్ అసిస్టెంట్",
    modeNoteLocal: "ఆన్-డివైస్ విశ్లేషణ సిద్ధంగా ఉంది (API కీ అవసరం లేదు). ఆకు మరియు కాయ ఫోటోలకు చిన్న శిక్షణ పొందిన మోడల్ మరియు ఫోటో నియమాలు వాడుతాము. ఆకు, కాయ ఫోటోలను ఒకటేసారి అప్‌లోడ్ చేసి రోగం, దాని వ్యాప్తి ప్రమాదం తెలుసుకోండి. లోతైన గుర్తింపు కోసం Keys (Optional) లో ఉచిత Gemini కీ జోడించవచ్చు.",
    tmNoLib: "Teachable Machine లైబ్రరీ లోడ్ కాలేదు. ఆన్-డివైస్ విజన్ వాడుతున్నాము.",
    tmLoaded: "ఆకు ఫోటోల కోసం మీ Teachable Machine మోడల్ లోడ్ అయింది.",
    tmFailed: "మీ మోడల్ లోడ్ కాలేదు. ఆన్-డివైస్ విజన్ వాడుతున్నాము.",
    gpsUnsupported: "ఈ బ్రౌజర్‌లో లొకేషన్ సపోర్ట్ లేదు. పైన మీ ఊరి పేరు టైప్ చేయండి.",
    gpsDenied: "లొకేషన్ అనుమతి ఇవ్వలేదు. బదులుగా మీ ఊరి పేరు టైప్ చేయండి.",
    gpsFailed: "మీ లొకేషన్ తెలుసుకోలేకపోయాము. బదులుగా మీ ఊరి పేరు టైప్ చేయండి.",
    findingLocation: "మీ లొకేషన్ కనుగొంటోంది…",
    yourLocation: "మీ లొకేషన్",
    footerText: "1M1B హ్యాకథాన్ కోసం Team Byteforce-4 రూపొందించింది · AgriShield AI",
    sortDesc: "ధర క్రమం ↓",
    sortAsc: "ధర క్రమం ↑",
    rising: "▲ పెరుగుతోంది",
    falling: "▼ తగ్గుతోంది",
    noPriceMatch: "సరిపోయే పంట లేదా మార్కెట్ కనబడలేదు.",
    lblLocation: "ప్రాంతం",
    lblTemp: "ఉష్ణోగ్రత",
    lblHumidity: "తేమ",
    lblWind: "గాలి వేగం",
    lblRainChance: "నేడు వర్షం అవకాశం",
    lblRainToday: "నేడు వర్షపాతం",
    lblRainTomorrow: "రేపు వర్షపాతం",
    dayToday: "ఈరోజు",
    dayTomorrow: "రేపు",
    dayNext: "ఎల్లుండి",
    loadingWeather: "వాతావరణం లోడ్ అవుతోంది…",
    needWeatherAdvice: "నీటిపారుదల సలహా కోసం ముందుగా వాతావరణం లోడ్ చేయండి.",
    chips: {
      waterToday: "ఈరోజు నీరు పెట్టాలా?",
      vijayawadaPrice: "విజయవాడలో టమాటా ధర ఎంత?",
      stopSpread: "ఆకు రోగం పంటంతా వ్యాపించకుండా ఎలా ఆపాలి?",
      soilNeed: "నా మట్టికి నీరు అవసరమా?",
      rainTomorrow: "రేపు వర్షం పడుతుందా?",
      howMuchRice: "వరికి ఎంత నీరు అవసరం?"
    },
    welcomeBot: "నమస్కారం! నేను AgriShield AI. విజయవాడ వాతావరణం, మట్టికి నీరు అవసరమా, ఆకు రోగం నివారణ లేదా మార్కెట్ ధరల గురించి అడగండి."
  }
};

const CROP_LABELS_TE = {
  rice: "వరి (Rice)",
  chilli: "మిరప (Chilli)",
  cotton: "పత్తి (Cotton)",
  tomato: "టమాటా (Tomato)",
  groundnut: "వేరుశనగ (Groundnut)",
  maize: "మొక్కజొన్న (Maize)",
  sugarcane: "చెరకు (Sugarcane)",
  wheat: "గోధుమ (Wheat)"
};
const CROP_LABELS_EN = {
  rice: "Rice (Paddy)",
  chilli: "Chilli (Mirchi)",
  cotton: "Cotton",
  tomato: "Tomato",
  groundnut: "Groundnut",
  maize: "Maize",
  sugarcane: "Sugarcane",
  wheat: "Wheat"
};

const SOIL_LABELS_TE = {
  sandy: "ఇసుక నేల (నీరు త్వరగా ఇంకుతుంది)",
  loam: "ఒండ్రు నేల (Loam)",
  clay: "బంకమట్టి నేల (నీటిని నిల్వ ఉంచుతుంది)",
  black: "నల్లరేగడి నేల (Black Cotton)",
  red: "ఎర్ర నేల (Red Soil)"
};
const SOIL_LABELS_EN = {
  sandy: "Sandy (drains fast)",
  loam: "Loam",
  clay: "Clay (holds water)",
  black: "Black Cotton Soil",
  red: "Red Soil"
};

// Disease knowledge base with whole-crop protection steps
const DISEASE_KB = {
  "Healthy": {
    severity: "low",
    bad: false,
    nameTe: "ఆరోగ్యకరమైన ఆకు (Healthy)",
    summaryEn: "Leaf tissue looks healthy with strong green chlorophyll and minimal spots.",
    summaryTe: "ఆకు పచ్చగా ఆరోగ్యంగా ఉంది. మచ్చలు లేదా కుళ్లు కనిపించడం లేదు.",
    stepsEn: [
      "Inspect 5–10 random plants across the field every 3–4 days.",
      "Keep proper spacing and weed control so air flows freely around stems.",
      "Water at the root zone in the early morning instead of wetting leaves."
    ],
    stepsTe: [
      "ప్రతి 3–4 రోజులకు పొలంలోని 5–10 మొక్కలను పరిశీలించండి.",
      "గాలి బాగా తగిలేలా కలుపు తీసి మొక్కల మధ్య దూరం ఉంచండి.",
      "ఆకులపై కాకుండా వేరు భాగంలో ఉదయం పూట నీరు పెట్టండి."
    ]
  },
  "Early Blight / Leaf Spot": {
    severity: "medium",
    bad: true,
    nameTe: "ఆకు మచ్చ తెగులు / ఎర్లీ బ్లైట్ (Early Blight)",
    summaryEn: "Brown or dark target-like spots with yellowing rings often indicate fungal leaf spot or Early Blight.",
    summaryTe: "గోధుమ/నలుపు మచ్చలు మరియు పసుపు వలయాలు ఆకు మచ్చ తెగులు లేదా ఎర్లీ బ్లైట్‌ను సూచిస్తాయి.",
    stepsEn: [
      "TODAY: Pluck and burn or bury infected lower leaves away from the field — do not leave them in irrigation channels.",
      "STOP SPREAD: Switch to drip/furrow watering; avoid overhead sprinklers that splash spores onto healthy plants.",
      "PROTECT REST OF CROP: Spray neem oil (3 ml/L) or ask your local Mandal Agriculture Officer for a copper oxychloride / mancozeb schedule.",
      "SANITATION: Wash hands and pruning tools with soap water before touching healthy rows."
    ],
    stepsTe: [
      "ఈరోజే చేయండి: రోగం సోకిన క్రింది ఆకులను తుంచి పొలం బయట కాల్చండి లేదా గొయ్యి తీసి పూడ్చండి.",
      "వ్యాప్తి ఆపండి: పైనుంచి నీరు చిమ్మడం ఆపి, కాలువల ద్వారా లేదా డ్రిప్‌తో మాత్రమే నీరు పెట్టండి.",
      "మిగతా పంట రక్షణ: వేప నూనె (3 ml/లీటర్) లేదా మీ మండల వ్యవసాయ అధికారి సూచించిన ఫంగిసైడ్ పిచికారీ చేయండి.",
      "శుభ్రత: ఆరోగ్యకరమైన మొక్కలను తాకే ముందు కత్తెరలు/చేతులను సబ్బు నీటితో శుభ్రం చేయండి."
    ]
  },
  "Late Blight / Fungal Rot": {
    severity: "high",
    bad: true,
    nameTe: "లేట్ బ్లైట్ / ఆకు కుళ్లు తెగులు (Late Blight)",
    summaryEn: "Dark water-soaked or blackish-brown patches spread rapidly in humid weather and can destroy a whole crop within days.",
    summaryTe: "తడిగా ఉండే నలుపు/గోధుమ మచ్చలు తేమ వాతావరణంలో చాలా వేగంగా వ్యాపించి మొత్తం పంటను దెబ్బతీస్తాయి.",
    stepsEn: [
      "URGENT ISOLATION: Immediately remove heavily infected plants/branches and bag them before carrying out of the plot.",
      "STOP WATERING TEMPORARILY: Avoid watering if humidity is high or rain is expected; drain any standing water.",
      "PROTECT HEALTHY BORDER: Apply a protective fungicide recommended by your nearest Rythu Bharosa Kendra (RBK) / agri officer across surrounding healthy rows today.",
      "MONITOR DAILY: Check neighboring plants every morning and evening for 7 days."
    ],
    stepsTe: [
      "అత్యవసర చర్య: తీవ్రంగా దెబ్బతిన్న మొక్కలను వెంటనే సంచిలో వేసి పొలం బయటకు తీసి నాశనం చేయండి.",
      "నీరు ఆపండి: గాలిలో తేమ ఎక్కువగా ఉంటే లేదా వర్షం సూచన ఉంటే నీరు పెట్టడం ఆపి, మురుగునీరు బయటకు పంపండి.",
      "పక్క పంట రక్షణ: సమీప రైతు భరోసా కేంద్రం (RBK) / వ్యవసాయ అధికారిని సంప్రదించి చుట్టుపక్కల ఆరోగ్యకరమైన మొక్కలకు వెంటనే మందు పిచికారీ చేయండి.",
      "రోజూ తనిఖీ: రాబోయే 7 రోజులు ఉదయం, సాయంత్రం పక్క వరుసలను గమనించండి."
    ]
  },
  "Powdery / Downy Mildew": {
    severity: "medium",
    bad: true,
    nameTe: "బూజు తెగులు (Powdery / Downy Mildew)",
    summaryEn: "Pale, dusty white or gray patches on the leaf surface block sunlight and weaken crop growth.",
    summaryTe: "ఆకులపై తెల్లని లేదా బూడిద రంగు పొడి వంటి మచ్చలు మొక్క ఎదుగుదలను బలహీనపరుస్తాయి.",
    stepsEn: [
      "PRUNE & THIN: Remove worst-affected leaves and trim dense foliage to improve sunlight and airflow.",
      "ORGANIC CONTROL: Spray diluted neem oil or potassium bicarbonate solution in the late afternoon.",
      "PROTECT NEIGHBORS: Avoid excess nitrogen fertilizer (urea), which makes new leaves soft and susceptible.",
      "EXPERT CHECK: If patches spread to flowers/fruits, consult your RBK agri officer for targeted mildew spray."
    ],
    stepsTe: [
      "ఆకుల కత్తిరింపు: ఎక్కువగా సోకిన ఆకులను తీసివేసి, గాలి మరియు ఎండ తగిలేలా గుబురు ఆకులను పలుచగా చేయండి.",
      "సేంద్రీయ నివారణ: సాయంత్రం వేళలో వేప నూనె ద్రావణం పిచికారీ చేయండి.",
      "పక్క మొక్కల రక్షణ: యూరియా (నత్రజని) ఎక్కువగా వేయకండి, లేత ఆకులకు తెగులు త్వరగా పడుతుంది.",
      "అధికారి సలహా: పూత/కాయలకు పాకితే వెంటనే RBK వ్యవసాయ అధికారి సలహా తీసుకోండి."
    ]
  },
  "Nutrient Stress / Yellowing": {
    severity: "low",
    bad: true,
    nameTe: "పోషక లోపం / ఆకు పసుపుబారడం (Yellowing)",
    summaryEn: "Widespread yellowing without dark fungal rot often signals nitrogen/iron deficiency, water stress, or early root stress.",
    summaryTe: "కుళ్లు లేకుండా ఆకులు పసుపు రంగులోకి మారడం పోషక లోపం లేదా నీటి ఒత్తిడిని సూచిస్తుంది.",
    stepsEn: [
      "CHECK SOIL & DRAINAGE: Verify soil is neither bone-dry nor waterlogged at the roots.",
      "BALANCED NUTRITION: Apply compost/vermicompost or a foliar micronutrient spray as advised for your crop stage.",
      "CHECK UNDERSIDE: Inspect beneath yellow leaves for tiny sucking pests (aphids, whiteflies, thrips) that transmit viral curl.",
      "ISOLATE VIRAL PLANTS: If leaves are curled + stunted, uproot affected plants to protect the rest of the field."
    ],
    stepsTe: [
      "నేల & నీరు చూడండి: వేర్ల వద్ద నీరు నిలబడిందో లేక పూర్తిగా ఎండిపోయిందో తనిఖీ చేయండి.",
      "పోషకాల సమతుల్యత: పంట దశకు తగిన కంపోస్ట్ లేదా సూక్ష్మపోషక పిచికారీ (micronutrients) చేయండి.",
      "ఆకు అడుగుభాగం చూడండి: పేనుబంక, తెల్లదోమ వంటి రసం పీల్చే పురుగులు ఉన్నాయో పరిశీలించండి.",
      "వైరస్ జాగ్రత్త: ఆకులు ముడుచుకుపోయి మొక్క ఎదగకపోతే వెంటనే ఆ మొక్కను పీకివేసి మిగతా పంటను కాపాడండి."
    ]
  }
};

// How each leaf problem spreads (shown in the disease spread box)
const SPREAD_INFO = {
  "Healthy": {
    en: "No active infection on this photo.",
    te: "ఈ ఫోటోలో సోకిన రోగం కనిపించలేదు."
  },
  "Early Blight / Leaf Spot": {
    en: "Fungal spores splash from soil and old leaves to healthy leaves with rain or sprinkler water. Tools, hands and insects also carry spores from plant to plant.",
    te: "శిలీంధ్ర బీజాణువులు మట్టి నుండి, పాత ఆకుల నుండి వర్షపు చినుకులతో లేదా స్ప్రింక్లర్ నీటితో ఆరోగ్యకరమైన ఆకులపై చేరుతాయి. కత్తెరలు, చేతులు, పురుగుల ద్వారా కూడా ఒక మొక్క నుండి మరొక మొక్కకు వ్యాపిస్తాయి."
  },
  "Late Blight / Fungal Rot": {
    en: "Spores travel fast in wind, rain splash and cool humid air. Wet leaves, standing water and close spacing help it jump to nearby plants.",
    te: "గాలి, వర్షపు జల్లులు, మరియు చల్లటి తేమతో కూడిన గాలిలో బీజాణువులు చాలా వేగంగా ప్రయాణిస్తాయి. తడి ఆకులు, నిలబడిన నీరు, దగ్గర దగ్గర మొక్కలు వ్యాప్తిని వేగవంతం చేస్తాయి."
  },
  "Powdery / Downy Mildew": {
    en: "Wind carries light spores to neighbouring fields. Shade, high humidity and soft new leaves from excess urea make spread faster.",
    te: "గాలి తేలికపాటి బీజాణువులను పక్క పొలాలకు మోసుకెళ్తుంది. నీడ, ఎక్కువ తేమ, మరియు యూరియా వల్ల వచ్చే లేత ఆకులు వ్యాప్తిని వేగవంతం చేస్తాయి."
  },
  "Nutrient Stress / Yellowing": {
    en: "Not contagious by itself. But sap-sucking insects (aphids, whiteflies, thrips) move plant to plant and can carry viruses.",
    te: "ఇది స్వయంగా వ్యాపించదు. కానీ పేనుబంక, తెల్లదోమ, తామర పురుగులు మొక్క నుండి మొక్కకు వెళ్లి వైరస్లను మోసుకెళ్లవచ్చు."
  }
};

// Fruit disease knowledge base (fruit photo check)
const FRUIT_KB = {
  "Healthy Fruit": {
    severity: "low",
    bad: false,
    nameTe: "ఆరోగ్యకరమైన కాయ (Healthy Fruit)",
    summaryEn: "Fruit colour is even. No rot, sunken spots, holes or mould seen.",
    summaryTe: "కాయ రంగు సమంగా ఉంది. కుళ్లు, గుంటలు, రంధ్రాలు లేదా బూజు కనిపించలేదు.",
    spreadEn: "No sign of infection on this fruit, so it is not spreading from here.",
    spreadTe: "ఈ కాయలో సోకిన సూచనలు లేవు, కాబట్టి ఇక్కడి నుండి వ్యాప్తి లేదు.",
    stepsEn: [
      "Keep harvesting healthy fruits carefully so the skin does not break.",
      "Store fruits in a cool, airy place; do not heap wet fruits together.",
      "Check plants every 3–4 days for early spots on leaves and fruits."
    ],
    stepsTe: [
      "ఆరోగ్యకరమైన కాయలను జాగ్రత్తగా కోయండి, తొక్క గాయపడకూడదు.",
      "కాయలను గాలి తగిలే చల్లని చోట ఉంచండి; తడి కాయలను ఒకచోట కుప్పగా వేయకండి.",
      "ప్రతి 3–4 రోజులకు ఆకులు, కాయలపై ముందస్తు మచ్చల కోసం మొక్కలను పరిశీలించండి."
    ]
  },
  "Fruit Rot / Anthracnose": {
    severity: "high",
    bad: true,
    nameTe: "కాయ కుళ్లు తెగులు / యాంథ్రాక్నోస్ (Fruit Rot)",
    summaryEn: "Dark sunken brown or black patches on the fruit usually mean fruit rot or anthracnose. It spreads fast in wet weather and can spoil the harvest.",
    summaryTe: "కాయపై నలుపు/గోధుమ గుంటల మచ్చలు కాయ కుళ్లు లేదా యాంథ్రాక్నోస్‌ను సూచిస్తాయి. తడి వాతావరణంలో ఇది వేగంగా వ్యాపించి దిగుబడిని పాడు చేయగలదు.",
    spreadEn: "Spores splash with rain and overhead watering onto healthy fruits and flowers. Rotten fruits left in the field keep releasing spores.",
    spreadTe: "వర్షం, పైనుంచి పెట్టే నీటితో బీజాణువులు ఆరోగ్యకరమైన కాయలు, పూతలపై చేరుతాయి. పొలంలో వదిలేసిన కుళ్ళిన కాయలు మళ్లీ మళ్లీ బీజాణువులు విడుదల చేస్తూనే ఉంటాయి.",
    stepsEn: [
      "TODAY: Pick all rotten, spotted or fallen fruits and carry them out of the field in a bag. Bury or destroy them far away — never leave them near healthy plants.",
      "STOP SPREAD: Pick fruits with dry hands and clean scissors. Wash hands and tools before touching healthy plants.",
      "WATERING: Switch to drip or furrow watering at the root. Stop overhead sprinklers that wet fruits and leaves.",
      "PROTECT THE CROP: Ask your local RBK / agriculture officer for the right fungicide (for example mancozeb or copper-based) and spray healthy rows as advised. Repeat after rain if told."
    ],
    stepsTe: [
      "ఈరోజే: కుళ్లిన, మచ్చలున్న, రాలిన కాయలను ఏరి సంచిలో వేసి పొలం బయటకు తీసుకెళ్లండి. దూరంగా పూడ్చండి లేదా నాశనం చేయండి — ఆరోగ్యకరమైన మొక్కల దగ్గర వదిలేయకండి.",
      "వ్యాప్తి ఆపండి: పొడి చేతులతో, శుభ్రమైన కత్తెరతో కాయలు కోయండి. ఆరోగ్యకరమైన మొక్కలను తాకే ముందు చేతులు, పరికరాలు కడుక్కోండి.",
      "నీరు: వేర్ల వద్ద డ్రిప్ లేదా కాలువ ద్వారా మాత్రమే నీరు పెట్టండి. కాయలు, ఆకులు తడిచేలా పైనుంచి చిమ్మడం ఆపండి.",
      "పంట రక్షణ: తగిన ఫంగిసైడ్ (ఉదా: మాంకోజెబ్ లేదా రాగి ఆధారిత మందు) కోసం మీ సమీప RBK / వ్యవసాయ అధికారిని అడిగి, ఆరోగ్యకరమైన వరుసలకు సలహా ప్రకారం పిచికారీ చేయండి. వర్షం తర్వాత మళ్లీ చెప్పినట్లు చేయండి."
    ]
  },
  "Bacterial Spot / Canker": {
    severity: "medium",
    bad: true,
    nameTe: "బాక్టీరియల్ మచ్చలు / క్యాంకర్ (Bacterial Spot)",
    summaryEn: "Small brown rough spots or raised scabby patches on the fruit often point to bacterial spot or canker. They grow in warm, wet weather.",
    summaryTe: "కాయపై చిన్న గోధుమ గరుకు మచ్చలు లేదా పొక్కుల వంటి మచ్చలు బాక్టీరియల్ స్పాట్ లేదా క్యాంకర్‌ను సూచిస్తాయి. వెచ్చని, తడి వాతావరణంలో ఇవి పెరుగుతాయి.",
    spreadEn: "Bacteria splash with rain and overhead watering, and travel on wet hands, tools and infected seedlings.",
    spreadTe: "వర్షం, పైనుంచి పెట్టే నీటితో బాక్టీరియా చిమ్ముకుంటుంది. తడి చేతులు, పరికరాలు, సోకిన నారు ద్వారా కూడా వ్యాపిస్తుంది.",
    stepsEn: [
      "TODAY: Remove the worst spotted fruits and leaves away from the field.",
      "WATERING: Water only at the root zone in the early morning. Never work in the field when leaves are wet.",
      "PROTECT THE CROP: Do not take seedlings or cuttings from infected plants. Ask your RBK officer for a copper-based spray and the right dose.",
      "SANITATION: Clean scissors and hands with soap water between rows."
    ],
    stepsTe: [
      "ఈరోజే: ఎక్కువ మచ్చలున్న కాయలు, ఆకులను తీసి పొలం బయటకు వేయండి.",
      "నీరు: ఉదయం వేళ వేర్ల వద్ద మాత్రమే నీరు పెట్టండి. ఆకులు తడిగా ఉన్నప్పుడు పొలంలో పని చేయకండి.",
      "పంట రక్షణ: సోకిన మొక్కల నుండి నారు లేదా కొమ్మలు తీసుకోకండి. రాగి ఆధారిత పిచికారీ మరియు సరైన మోతాదు కోసం RBK అధికారిని అడగండి.",
      "శుభ్రత: వరుసల మధ్య కత్తెరలు, చేతులను సబ్బు నీటితో శుభ్రం చేయండి."
    ]
  },
  "Fruit Fly / Worm Damage": {
    severity: "medium",
    bad: true,
    nameTe: "కాయ పురుగు / తొలుచు పురుగు (Fruit Fly / Worm)",
    summaryEn: "Small dark holes or soft brown patches with tiny white worms inside mean fruit fly or borer damage. The fruit rots from inside.",
    summaryTe: "చిన్న నల్ల రంధ్రాలు లేదా లోపల తెల్లని పురుగులు ఉన్న మెత్తని గోధుమ మచ్చలు కాయ పురుగు లేదా తొలుచు పురుగు సూచనలు. కాయ లోపలి నుండి కుళ్లుతుంది.",
    spreadEn: "Adult flies lay eggs in healthy fruits nearby, so one infected fruit can lead to many more within a few days.",
    spreadTe: "పెద్ద ఈగలు పక్కనే ఉన్న ఆరోగ్యకరమైన కాయల్లో గుడ్లు పెడతాయి. కాబట్టి ఒక సోకిన కాయ కొన్ని రోజుల్లో చాలా కాయలకు కారణం అవుతుంది.",
    stepsEn: [
      "TODAY: Collect and destroy all fallen and worm-hit fruits far from the field. Do not throw them in compost near the crop.",
      "TRAP THE FLIES: Hang fruit fly traps (pheromone or methyl eugenol traps) as advised by your agriculture officer.",
      "PROTECT FRUITS: Ask your RBK officer for a safe spray schedule and follow the waiting period before harvest.",
      "HARVEST ON TIME: Do not keep over-ripe fruits on the plant; they attract flies."
    ],
    stepsTe: [
      "ఈరోజే: రాలిన, పురుగు పట్టిన కాయలను ఏరి పొలం నుండి దూరంగా నాశనం చేయండి. పంట దగ్గర కంపోస్ట్‌లో వేయకండి.",
      "ఈగలను ఆపండి: వ్యవసాయ అధికారి సలహా ప్రకారం కాయ పురుగు బుట్టలు (ఫెరమోన్ / మిథైల్ యూజినాల్ ట్రాప్‌లు) వేయండి.",
      "కాయల రక్షణ: సురక్షితమైన పిచికారీ షెడ్యూల్ కోసం RBK అధికారిని అడగండి; కోతకు ముందు వేచి ఉండాల్సిన రోజులు పాటించండి.",
      "సమయానికి కోయండి: మరీ ముదిరిన కాయలను మొక్కపై ఉంచకండి; అవి ఈగలను ఆకర్షిస్తాయి."
    ]
  },
  "Sunburn / Over-Ripe": {
    severity: "low",
    bad: false,
    nameTe: "ఎండ కాయ / ముదిరిన కాయ (Sunburn / Over-Ripe)",
    summaryEn: "Pale white patches on the sunny side, or small dark marks on fully ripe yellow fruit (like banana or mango), usually mean sunburn or over-ripening. These are not an infection.",
    summaryTe: "ఎండ కొట్టే వైపున తెల్లని మచ్చలు, లేదా పూర్తిగా ముదిరిన పసుపు కాయలపై (అరటి, మామిడి వంటివి) చిన్న నల్ల మచ్చలు సాధారణంగా ఎండ కాయ లేదా ముదిరిన కాయను సూచిస్తాయి; ఇది రోగం కాదు.",
    spreadEn: "Sunburn and over-ripening do not spread from fruit to fruit.",
    spreadTe: "ఎండ కాయ, ముదిరిన కాయ ఒక కాయ నుండి మరొక కాయకు వ్యాపించవు.",
    stepsEn: [
      "Harvest over-ripe fruits early and keep them in shade.",
      "Water at the root in the early morning or evening; heat stress makes sunburn worse.",
      "If more than a few fruits show soft rot, upload a fruit photo again or show it to your RBK officer."
    ],
    stepsTe: [
      "ముదిరిన కాయలను ముందుగానే కోసి నీడలో ఉంచండి.",
      "ఉదయం లేదా సాయంత్రం వేర్ల వద్ద నీరు పెట్టండి; ఎండ ఒత్తిడి ఎండ కాయను పెంచుతుంది.",
      "కొన్ని కాయలకు మించి మెత్తని కుళ్లు కనిపిస్తే మళ్లీ కాయ ఫోటో అప్‌లోడ్ చేయండి లేదా RBK అధికారికి చూపండి."
    ]
  }
};

/* ---------- HELPERS ---------- */

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (ch) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
  });
}

function getGeminiKey() {
  return (localStorage.getItem(STORAGE_GEMINI_KEY) || "").trim();
}

function getAgmarkKey() {
  return (localStorage.getItem(STORAGE_AGMARK_KEY) || "").trim();
}

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

function weatherCodeInfo(code) {
  const c = Number(code);
  if (c === 0) return { icon: "☀️", en: "Clear Sky", te: "నిర్మలమైన ఆకాశం" };
  if (c <= 3) return { icon: "⛅", en: "Partly Cloudy", te: "పాక్షికంగా మేఘావృతం" };
  if (c === 45 || c === 48) return { icon: "🌫️", en: "Foggy", te: "పొగమంచు" };
  if (c >= 51 && c <= 67) return { icon: "🌧️", en: "Rain / Drizzle", te: "వర్షం / జల్లులు" };
  if (c >= 71 && c <= 77) return { icon: "❄️", en: "Cold / Hail", te: "చలి / వడగళ్ళు" };
  if (c >= 80 && c <= 82) return { icon: "🌦️", en: "Rain Showers", te: "వర్షపు జల్లులు" };
  if (c >= 95) return { icon: "⛈️", en: "Thunderstorm", te: "ఉరుములతో కూడిన వర్షం" };
  return { icon: "🌤️", en: "Fair Weather", te: "సాధారణ వాతావరణం" };
}

/* ---------- 2. WEATHER + ANDHRA PRADESH LOCATIONS ---------- */

let currentWeather = null;
const weatherBox = document.getElementById("weatherBox");
const forecastBox = document.getElementById("forecastBox");
const weatherConditionPill = document.getElementById("weatherConditionPill");
const cityBtn = document.getElementById("cityBtn");
const gpsBtn = document.getElementById("gpsBtn");

function setWeatherLoading(isLoading) {
  cityBtn.disabled = isLoading;
  gpsBtn.disabled = isLoading;
}

function highlightActiveApChip(cityName) {
  const lower = (cityName || "").toLowerCase();
  document.querySelectorAll(".ap-chip").forEach(function (btn) {
    const match = btn.dataset.city.toLowerCase() === lower || lower.startsWith(btn.dataset.city.toLowerCase());
    btn.classList.toggle("active", match);
  });
}

async function fetchWeatherByCity(city) {
  const cleanCity = (city || "").trim();
  highlightActiveApChip(cleanCity);
  if (!cleanCity) {
    currentWeather = null;
    weatherBox.textContent = currentLang === "te" ? "దయచేసి నగరం లేదా గ్రామం పేరు నమోదు చేయండి." : "Please enter a village or city name.";
    forecastBox.innerHTML = "";
    weatherConditionPill.textContent = "--";
    renderAdvice();
    return;
  }
  setWeatherLoading(true);
  weatherBox.textContent = t("loadingWeather");
  try {
    const geoRes = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?count=5&name=" + encodeURIComponent(cleanCity)
    );
    if (!geoRes.ok) throw new Error("Geocoding failed");
    const geo = await geoRes.json();
    if (!geo.results || !geo.results.length) {
      currentWeather = null;
      weatherBox.textContent = currentLang === "te" ? "నగరం కనబడలేదు. మరొక పేరు ప్రయత్నించండి." : "City not found. Try another name.";
      forecastBox.innerHTML = "";
      weatherConditionPill.textContent = "--";
      renderAdvice();
      return;
    }
    // Prefer Andhra Pradesh, then India, then top match
    const apMatch = geo.results.find(function (r) {
      return r.country_code === "IN" && r.admin1 && r.admin1.toLowerCase().includes("andhra pradesh");
    });
    const inMatch = geo.results.find(function (r) { return r.country_code === "IN"; });
    const p = apMatch || inMatch || geo.results[0];
    const placeLabel = [p.name, p.admin1, p.country_code].filter(Boolean).join(", ");
    await fetchWeather(p.latitude, p.longitude, placeLabel || p.name);
  } catch (e) {
    currentWeather = null;
    weatherBox.textContent = currentLang === "te" ? "వాతావరణం లోడ్ కాలేదు. ఇంటర్నెట్ తనిఖీ చేయండి." : "Could not load weather. Check your internet connection.";
    forecastBox.innerHTML = "";
    weatherConditionPill.textContent = "--";
    renderAdvice();
  } finally {
    setWeatherLoading(false);
  }
}

async function fetchWeather(lat, lon, placeName) {
  setWeatherLoading(true);
  try {
    const url =
      "https://api.open-meteo.com/v1/forecast?latitude=" + encodeURIComponent(lat) +
      "&longitude=" + encodeURIComponent(lon) +
      "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code" +
      "&daily=weather_code,precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min" +
      "&forecast_days=3&timezone=auto";
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather request failed");
    const d = await res.json();
    if (!d || !d.current || !d.daily) throw new Error("Incomplete weather data");

    currentWeather = {
      place: placeName,
      temp: d.current.temperature_2m,
      humidity: d.current.relative_humidity_2m,
      wind: d.current.wind_speed_10m,
      rainNow: d.current.precipitation,
      weatherCode: d.current.weather_code ?? 0,
      rainToday: d.daily.precipitation_sum[0] ?? 0,
      rainChance: d.daily.precipitation_probability_max[0] ?? 0,
      rainTomorrow: d.daily.precipitation_sum[1] ?? 0,
      maxTemp: d.daily.temperature_2m_max[0] ?? d.current.temperature_2m,
      forecast: [0, 1, 2].map(function (idx) {
        return {
          code: d.daily.weather_code ? d.daily.weather_code[idx] : 0,
          max: d.daily.temperature_2m_max[idx],
          min: d.daily.temperature_2m_min ? d.daily.temperature_2m_min[idx] : null,
          rain: d.daily.precipitation_sum[idx] ?? 0,
          chance: d.daily.precipitation_probability_max[idx] ?? 0
        };
      })
    };
    renderWeather();
    renderAdvice();
    if (lastSoilAnalysis) renderSoilResult(lastSoilAnalysis);
    if (lastLeafAnalysis) renderDisease();
  } catch (e) {
    currentWeather = null;
    weatherBox.textContent = currentLang === "te" ? "వాతావరణం లోడ్ కాలేదు. ఇంటర్నెట్ తనిఖీ చేయండి." : "Could not load weather. Check your internet connection.";
    forecastBox.innerHTML = "";
    weatherConditionPill.textContent = "--";
    renderAdvice();
  } finally {
    setWeatherLoading(false);
  }
}

function renderWeather() {
  const w = currentWeather;
  if (!w) return;
  const cond = weatherCodeInfo(w.weatherCode);
  weatherConditionPill.textContent = cond.icon + " " + (currentLang === "te" ? cond.te : cond.en);

  weatherBox.innerHTML =
    stat(w.place, t("lblLocation")) +
    stat(w.temp + "°C", t("lblTemp")) +
    stat(w.humidity + "%", t("lblHumidity")) +
    stat(w.wind + " km/h", t("lblWind")) +
    stat(w.rainChance + "%", t("lblRainChance")) +
    stat(w.rainToday + " mm", t("lblRainToday")) +
    stat(w.rainTomorrow + " mm", t("lblRainTomorrow"));

  const dayNames = [t("dayToday"), t("dayTomorrow"), t("dayNext")];
  forecastBox.innerHTML = w.forecast.map(function (day, i) {
    const info = weatherCodeInfo(day.code);
    const tempStr = day.min !== null ? Math.round(day.min) + "° / " + Math.round(day.max) + "°C" : Math.round(day.max) + "°C";
    return '<div class="forecast-day">' +
      '<div class="f-name">' + escapeHtml(dayNames[i]) + '</div>' +
      '<div class="f-icon">' + info.icon + '</div>' +
      '<div class="f-temp">' + escapeHtml(tempStr) + '</div>' +
      '<div class="f-rain">' + escapeHtml(day.rain + " mm (" + day.chance + "%)") + '</div>' +
      '</div>';
  }).join("");
}

function stat(big, lbl) {
  return '<div class="stat"><div class="big">' + escapeHtml(big) + '</div><div class="lbl">' + escapeHtml(lbl) + "</div></div>";
}

/* ---------- 3. IRRIGATION ADVICE ENGINE ---------- */

function getAdviceFor(crop, soil) {
  const w = currentWeather;
  if (!w) return null;

  const baseWater = CROP_WATER[crop] ?? 5;
  const soilFactor = SOIL_FACTOR[soil] ?? 1.0;
  let need = baseWater * soilFactor;
  if (w.maxTemp > 35) need *= 1.2;
  if (w.humidity > 80) need *= 0.9;
  need = Math.round(need * 10) / 10;

  const rain = w.rainToday || 0;
  const rainChance = w.rainChance || 0;
  const expectedRain = rain * (rainChance / 100);
  const net = Math.max(0, need - expectedRain);

  let status, text, textTe;
  if (rainChance >= 70 && rain >= 5) {
    status = "skip";
    text = "Skip irrigation today. Good rain is expected (" + rain + " mm, " + rainChance + "% chance).";
    textTe = "ఈరోజు నీరు పెట్టాల్సిన అవసరం లేదు. మంచి వర్షం పడే అవకాశం ఉంది (" + rain + " mm, " + rainChance + "%).";
  } else if (net < 1) {
    status = "skip";
    text = "No irrigation needed today. Rain and soil moisture should cover the need.";
    textTe = "ఈరోజు నీరు అవసరం లేదు. వర్షం మరియు మట్టిలోని తేమ సరిపోతుంది.";
  } else if (rainChance >= 40) {
    status = "wait";
    text = "Wait until evening and check the sky. Rain is possible (" + rainChance + "%). If dry, give about " + net.toFixed(1) + " mm.";
    textTe = "సాయంత్రం వరకు ఆగి ఆకాశం చూడండి (" + rainChance + "% వర్షం అవకాశం). పొడిగా ఉంటే సుమారు " + net.toFixed(1) + " mm నీరు ఇవ్వండి.";
  } else {
    status = "water";
    text = "Irrigate today. Give about " + net.toFixed(1) + " mm of water (1 mm = 1 litre per square metre).";
    textTe = "ఈరోజు నీరు పెట్టండి. సుమారు " + net.toFixed(1) + " mm నీరు ఇవ్వండి (1 mm = చదరపు మీటరుకు 1 లీటర్).";
  }
  const timingEn = w.maxTemp > 32
    ? "Best time: early morning or after sunset to reduce evaporation."
    : "Best time: early morning.";
  const timingTe = w.maxTemp > 32
    ? "ఉత్తమ సమయం: ఆవిరి కాకుండా ఉదయం త్వరగా లేదా సూర్యాస్తమయం తర్వాత."
    : "ఉత్తమ సమయం: ఉదయం వేళ.";
  const tomorrowEn = w.rainTomorrow >= 10
    ? " Heavy rain (" + w.rainTomorrow + " mm) is forecast tomorrow — avoid over-watering."
    : "";
  const tomorrowTe = w.rainTomorrow >= 10
    ? " రేపు భారీ వర్షం (" + w.rainTomorrow + " mm) సూచన ఉంది — ఎక్కువ నీరు పెట్టకండి."
    : "";

  return {
    status: status,
    text: currentLang === "te" ? textTe : text,
    timing: currentLang === "te" ? (timingTe + tomorrowTe) : (timingEn + tomorrowEn),
    textEn: text,
    timingEn: timingEn + tomorrowEn,
    need: need,
    net: net,
    crop: crop,
    soil: soil
  };
}

function getAdvice() {
  return getAdviceFor(
    document.getElementById("cropSelect").value,
    document.getElementById("soilSelect").value
  );
}

function renderAdvice() {
  const a = getAdvice();
  const box = document.getElementById("adviceBox");
  if (!a) {
    box.className = "advice";
    box.textContent = t("needWeatherAdvice");
    return;
  }
  box.className = "advice " + (a.status === "water" ? "water" : a.status === "wait" ? "wait" : "");
  const icon = "";
  box.innerHTML = "<strong>" + icon + escapeHtml(a.text) + "</strong><br>" + escapeHtml(a.timing);
}

/* ---------- OPTIONAL GEMINI VISION / TEXT HELPER ---------- */

function fileToBase64(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onload = function () {
      const parts = String(reader.result).split(",");
      resolve(parts[1] || "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function callGeminiInteraction(promptText, imageFile) {
  const key = getGeminiKey();
  if (!key) return null;

  let inputPayload;
  if (imageFile) {
    // Accept one file or a list of files (for example a leaf photo + a fruit photo)
    const files = Array.isArray(imageFile) ? imageFile : [imageFile];
    inputPayload = [];
    for (let i = 0; i < files.length; i++) {
      const b64 = await fileToBase64(files[i]);
      inputPayload.push({ type: "image", data: b64, mime_type: files[i].type || "image/jpeg" });
    }
    inputPayload.push({ type: "text", text: promptText });
  } else {
    inputPayload = promptText;
  }

  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key
    },
    body: JSON.stringify({
      model: "gemini-3.6-flash",
      input: inputPayload
    })
  });
  if (!res.ok) throw new Error("Gemini request failed: " + res.status);
  const data = await res.json();
  if (data.output_text) return data.output_text;
  if (Array.isArray(data.outputs)) {
    const texts = data.outputs.filter(function (o) { return o.type === "text"; }).map(function (o) { return o.text; });
    if (texts.length) return texts.join("\n");
  }
  return null;
}

/* ---------- 4. SOIL PHOTO WATER CHECK ---------- */

const soilFile = document.getElementById("soilFile");
const soilPreview = document.getElementById("soilPreview");
const soilResult = document.getElementById("soilResult");
let soilObjectUrl = null;
let lastSoilAnalysis = null;
let soilFeedbackChoice = null;
let soilPhotoBaseOffset = null;
let soilOffsetSteps = 0;

// Feedback from the farmer is saved in this browser and is used to fine-tune later readings
const STORAGE_SOIL_OFFSET = "agrishield_soil_offset";
const STORAGE_SOIL_FEEDBACK = "agrishield_soil_feedback";

// Tips shown when the soil photo is not clear enough for a reading
const SOIL_TIPS = [
  { en: "Fill the frame with soil. Move closer if the soil looks small.", te: "ఫ్రేమ్ నిండా మట్టి కనిపించేలా దగ్గరగా తీయండి." },
  { en: "Take the photo in daylight. Do not use flash.", te: "పగటి వెలుతురులో తీయండి. ఫ్లాష్ వాడకండి." },
  { en: "Keep your shadow out of the photo.", te: "మీ నీడ ఫోటోపై పడకుండా చూసుకోండి." }
];

function getSoilOffset() {
  const v = Number(localStorage.getItem(STORAGE_SOIL_OFFSET));
  return isFinite(v) ? Math.max(-25, Math.min(25, v)) : 0;
}

function setSoilOffset(v) {
  localStorage.setItem(STORAGE_SOIL_OFFSET, String(Math.max(-25, Math.min(25, v))));
}

function saveSoilFeedback(entry) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(STORAGE_SOIL_FEEDBACK) || "[]"); } catch (e) { list = []; }
  if (!Array.isArray(list)) list = [];
  list.push(entry);
  try { localStorage.setItem(STORAGE_SOIL_FEEDBACK, JSON.stringify(list.slice(-50))); } catch (e) { /* storage full */ }
}

/* ---------- Shared helpers for leaf, fruit and soil photo checks ---------- */

const PIXEL_SIZE = 96;

// Shrink the photo to 96x96 pixels and read luma, hue and saturation for each pixel.
function readPixels(imgEl) {
  const size = PIXEL_SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(imgEl, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  const n = size * size;
  const luma = new Float32Array(n);
  const hueA = new Float32Array(n);
  const satA = new Float32Array(n);
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    luma[p] = 0.299 * r + 0.587 * g + 0.114 * b;
    const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
    const span = maxC - minC;
    satA[p] = maxC > 0 ? span / maxC : 0;
    let hue = 0;
    if (span > 0) {
      if (maxC === r) hue = ((g - b) / span) % 6;
      else if (maxC === g) hue = (b - r) / span + 2;
      else hue = (r - g) / span + 4;
      hue *= 60;
      if (hue < 0) hue += 360;
    }
    hueA[p] = hue;
  }
  return { size: size, data: data, n: n, luma: luma, hueA: hueA, satA: satA };
}

// Keep the largest group of touching marked pixels. Returns null if it is smaller than minShare.
function largestRegion(cand, size, minShare) {
  const n = size * size;
  const seen = new Uint8Array(n);
  const queue = new Int32Array(n);
  let best = null, bestLen = 0;
  for (let p0 = 0; p0 < n; p0++) {
    if (!cand[p0] || seen[p0]) continue;
    let qh = 0, qt = 0;
    queue[qt++] = p0; seen[p0] = 1;
    while (qh < qt) {
      const p = queue[qh++];
      const x = p % size, y = (p - x) / size;
      if (x > 0 && cand[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; queue[qt++] = p - 1; }
      if (x < size - 1 && cand[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; queue[qt++] = p + 1; }
      if (y > 0 && cand[p - size] && !seen[p - size]) { seen[p - size] = 1; queue[qt++] = p - size; }
      if (y < size - 1 && cand[p + size] && !seen[p + size]) { seen[p + size] = 1; queue[qt++] = p + size; }
    }
    if (qt > bestLen) { bestLen = qt; best = queue.slice(0, qt); }
  }
  if (!best || bestLen < n * minShare) return null;
  const comp = new Uint8Array(n);
  for (let k = 0; k < best.length; k++) comp[best[k]] = 1;
  return comp;
}

// Fill holes: mark every pixel that cannot reach the photo border through unmarked pixels.
function fillHoles(mask, size) {
  const n = size * size;
  const outside = new Uint8Array(n);
  const queue = new Int32Array(n);
  let qh = 0, qt = 0;
  function pushOut(p) { if (!outside[p] && !mask[p]) { outside[p] = 1; queue[qt++] = p; } }
  for (let x = 0; x < size; x++) { pushOut(x); pushOut((size - 1) * size + x); }
  for (let y = 0; y < size; y++) { pushOut(y * size); pushOut(y * size + size - 1); }
  while (qh < qt) {
    const p = queue[qh++];
    const x = p % size, y = (p - x) / size;
    if (x > 0) pushOut(p - 1);
    if (x < size - 1) pushOut(p + 1);
    if (y > 0) pushOut(p - size);
    if (y < size - 1) pushOut(p + size);
  }
  const filled = new Uint8Array(n);
  for (let p = 0; p < n; p++) if (!outside[p]) filled[p] = 1;
  return filled;
}

// Grow a mask by radius pixels (writes into a new array).
function growMask(mask, size, radius) {
  const grown = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!mask[y * size + x]) continue;
      for (let dy = -radius; dy <= radius; dy++) {
        const yy = y + dy; if (yy < 0 || yy >= size) continue;
        for (let dx = -radius; dx <= radius; dx++) {
          const xx = x + dx; if (xx < 0 || xx >= size) continue;
          grown[yy * size + xx] = 1;
        }
      }
    }
  }
  return grown;
}

// Remove the 1-pixel rim: keep pixels whose four neighbours are all marked (writes into a new array).
function erodeRim(mask, size) {
  const out = new Uint8Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const p = y * size + x;
      if (mask[p] && mask[p - 1] && mask[p + 1] && mask[p - size] && mask[p + size]) out[p] = 1;
    }
  }
  return out;
}

// Centre 60% box of the photo, used when no clear leaf or fruit area is found.
function centreMask(size) {
  const mask = new Uint8Array(size * size);
  const from = Math.floor(size * 0.2), to = Math.ceil(size * 0.8);
  for (let y = from; y < to; y++) {
    for (let x = from; x < to; x++) mask[y * size + x] = 1;
  }
  return mask;
}

// Share of the photo that is marked (0..1).
function maskShare(mask) {
  let count = 0;
  for (let p = 0; p < mask.length; p++) if (mask[p]) count++;
  return count / mask.length;
}

// Turn raw class scores into a list of class probabilities that add up to 1.
function toProbabilities(scores) {
  let sum = 0;
  for (const name in scores) sum += scores[name];
  return Object.keys(scores).map(function (name) {
    return { className: name, probability: scores[name] / sum };
  });
}

function analyzeSoilPixels(imgEl) {
  const px = readPixels(imgEl);
  const size = px.size, data = px.data, luma = px.luma, satA = px.satA;

  // Read the centre of the photo (the soil close-up), not the background at the edges
  const from = Math.floor(size * 0.2);
  const to = Math.ceil(size * 0.8);

  let sumLuma = 0;
  let sumWarm = 0;
  let edgeDiff = 0;
  let darkWetPx = 0;
  let paleDryPx = 0;
  let crackLinePx = 0;
  let count = 0;

  for (let y = from; y < to; y++) {
    for (let x = from; x < to; x++) {
      const p = y * size + x;
      const idx = p * 4;
      const L = luma[p];
      sumLuma += L;
      sumWarm += data[idx] - data[idx + 2]; // dry soil looks warmer (brown/yellow)
      if (L < 95) darkWetPx++;
      if (L > 165 && satA[p] < 0.42) paleDryPx++;
      if (x > from) edgeDiff += Math.abs(L - luma[p - 1]);
      // Crack detector: a dark thin line is much darker than the soil on both sides of it
      if (x > from + 2 && x < to - 3 && y > from + 2 && y < to - 3) {
        const side = (luma[p - 2] + luma[p + 2] + luma[p - 2 * size] + luma[p + 2 * size]) / 4;
        if (side - L > 22) crackLinePx++;
      }
      count++;
    }
  }

  const avgLuma = sumLuma / count;          // 0..255 (darker soil is usually wet)
  const crackScore = edgeDiff / count;      // rough texture
  const wetRatio = darkWetPx / count;       // share of dark wet-looking soil
  const paleRatio = paleDryPx / count;      // share of pale dry-looking soil
  const warmScore = sumWarm / count;        // brown / yellow tone
  const crackRatio = crackLinePx / count;   // share of thin dark crack lines

  // Dryness teller:
  //   dark + rich + smooth = wet
  //   pale + bright + warm = dry
  //   visible thin crack lines = clearly dry (cracks open when the soil dries out)
  let moisture =
    64
    - ((avgLuma - 110) / 100) * 32
    + wetRatio * 24
    - paleRatio * 26
    + Math.max(-6, Math.min(6, warmScore / 8))
    - Math.min(18, crackRatio * 80)
    - Math.min(8, Math.max(0, crackScore - 18) * 0.6);
  // Many crack lines mean dry soil, even when the soil looks dark or shaded
  if (crackRatio > 0.08) moisture = Math.min(moisture, 42 - (crackRatio - 0.08) * 200);
  moisture = Math.round(Math.max(8, Math.min(92, moisture)));

  // Photo quality feedback so the farmer knows when to retake the photo
  let quality = "ok";
  let qualityNoteEn = "";
  let qualityNoteTe = "";
  if (avgLuma < 45) {
    quality = "dark";
    qualityNoteEn = "This photo is too dark. Take it again in daylight with no shadow.";
    qualityNoteTe = "ఈ ఫోటో చాలా చీకటిగా ఉంది. నీడ లేకుండా పగటి వెలుతురులో మళ్లీ తీయండి.";
  } else if (avgLuma > 205) {
    quality = "bright";
    qualityNoteEn = "This photo is too bright. Avoid harsh sunlight and flash, then try again.";
    qualityNoteTe = "ఈ ఫోటో చాలా ప్రకాశవంతంగా ఉంది. ఎండ, ఫ్లాష్ లేకుండా మళ్లీ తీయండి.";
  }

  return {
    moisture: moisture,
    crackScore: Math.round(crackScore),
    quality: quality,
    qualityNoteEn: qualityNoteEn,
    qualityNoteTe: qualityNoteTe
  };
}

function getDrynessGrade(m) {
  if (m < 30) return { en: "Very Dry (cracked)", te: "చాలా పొడి (పగుళ్లతో)" };
  if (m < 45) return { en: "Dry", te: "పొడి" };
  if (m < 60) return { en: "Slightly Dry", te: "కొంచెం పొడి" };
  if (m < 75) return { en: "Moist", te: "తేమగా" };
  return { en: "Wet", te: "తడిగా" };
}

function dayLabel(daysAhead) {
  const d = new Date(Date.now() + daysAhead * 86400000);
  try {
    return d.toLocaleDateString(currentLang === "te" ? "te-IN" : "en-IN", { weekday: "short", day: "numeric", month: "short" });
  } catch (e) {
    return d.toDateString();
  }
}

function renderSoilResult(analysis) {
  lastSoilAnalysis = analysis;
  const te = currentLang === "te";
  const w = currentWeather;
  const crop = document.getElementById("cropSelect").value;
  const soilType = document.getElementById("soilSelect").value;
  const advice = getAdvice();

  if (analysis.geminiText) {
    soilResult.innerHTML =
      '<div class="demo-badge">Gemini Vision AI</div>' +
      '<div style="white-space: pre-line;">' + escapeHtml(analysis.geminiText) + '</div>';
    return;
  }

  // A photo that is too dark or too bright gives a wrong moisture reading, so ask for a new photo
  if (analysis.quality && analysis.quality !== "ok") {
    soilResult.innerHTML =
      '<div class="demo-badge">' + escapeHtml(te ? "ఫోటో పరిశీలన" : "Photo Check") + '</div>' +
      '<div class="top-result wait">' + escapeHtml(te ? "ఖచ్చితంగా తెలియలేదు — మరొక ఫోటో తీయండి" : "Not Sure — Take Another Photo") + '</div>' +
      '<p>' + escapeHtml(te ? analysis.qualityNoteTe : analysis.qualityNoteEn) + '</p>' +
      '<div class="prevention-box"><h3>' + escapeHtml(te ? "మంచి మట్టి ఫోటో ఎలా తీయాలి" : "How to Take a Good Soil Photo") + '</h3><ul>' +
      SOIL_TIPS.map(function (s) { return '<li>' + escapeHtml(te ? s.te : s.en) + '</li>'; }).join('') +
      '</ul></div>';
    return;
  }

  // Weather adjustment: rain raises effective moisture; heat and dry air lower it
  let weatherAdjust = 0;
  const adjEn = [];
  const adjTe = [];
  if (w) {
    if (w.rainNow > 0 || w.rainToday >= 5) { weatherAdjust += 15; adjEn.push("rain today"); adjTe.push("నేడు వర్షం"); }
    else if (w.rainChance >= 60) { weatherAdjust += 5; adjEn.push("rain likely"); adjTe.push("వర్షం అవకాశం"); }
    if (w.maxTemp > 35) { weatherAdjust -= 8; adjEn.push("high heat"); adjTe.push("అధిక ఎండ"); }
    if (w.humidity < 35) { weatherAdjust -= 5; adjEn.push("dry air"); adjTe.push("పొడి గాలి"); }
  }
  const offset = getSoilOffset();
  const effectiveMoisture = Math.max(5, Math.min(95, analysis.moisture + weatherAdjust + offset));
  const grade = getDrynessGrade(effectiveMoisture);

  const baseWater = CROP_WATER[crop] ?? 5;
  const soilFactor = SOIL_FACTOR[soilType] ?? 1.0;
  const cropName = te ? (CROP_LABELS_TE[crop] || crop) : (CROP_LABELS_EN[crop] || crop);
  let amountMm = advice ? advice.net : Math.round(baseWater * soilFactor * 10) / 10;
  const rainToday = w ? (w.rainToday || 0) : 0;
  const rainChance = w ? (w.rainChance || 0) : 0;
  const rainTomorrow = w ? (w.rainTomorrow || 0) : 0;
  const hot = !!(w && w.maxTemp > 32);

  let verdictClass, verdictText, reasonText;
  let whenEn, whenTe, nextEn, nextTe;
  let waterToday = false;

  if (w && rainChance >= 60 && rainToday >= 3) {
    verdictClass = "good";
    waterToday = false;
    amountMm = 0;
    verdictText = te ? "నీరు అవసరం లేదు (వర్షం రానుంది)" : "No Water Needed (Rain Expected)";
    reasonText = te
      ? "ఫోటోలో మట్టి తేమ సుమారు " + effectiveMoisture + "% — " + grade.te + ". నేడు మంచి వర్షం (" + rainToday + " mm, " + rainChance + "% అవకాశం) రానుంది, కాబట్టి నీరు పెట్టాల్సిన అవసరం లేదు."
      : "Soil moisture is about " + effectiveMoisture + "% — " + grade.en + ". Good rain (" + rainToday + " mm, " + rainChance + "% chance) is expected today, so skip watering.";
    whenEn = "Do not water today. Rain will do the job.";
    whenTe = "ఈరోజు నీరు పెట్టకండి. వర్షమే నీరు అందిస్తుంది.";
    nextEn = "Check the soil again tomorrow evening (" + dayLabel(1) + ").";
    nextTe = "రేపు సాయంత్రం (" + dayLabel(1) + ") మట్టిని మళ్లీ తనిఖీ చేయండి.";
  } else if (effectiveMoisture < 42) {
    verdictClass = "bad";
    waterToday = true;
    const halfForRain = rainTomorrow >= 10;
    if (halfForRain) amountMm = amountMm * 0.5;
    verdictText = te ? "మీ మట్టి పొడిగా ఉంది — ఈరోజే నీరు పెట్టండి" : "Soil Is Dry — Water Today";
    reasonText = te
      ? "ఫోటోలో మట్టి పొడిగా ఉంది. తేమ సుమారు " + effectiveMoisture + "% మాత్రమే — " + grade.te + ". " + cropName + " పంటకు ఇప్పుడు నీరు అవసరం."
      : "The soil photo shows dry soil: moisture is only about " + effectiveMoisture + "% — " + grade.en + ". " + cropName + " needs water now.";
    if (halfForRain) {
      whenEn = hot ? "Give only HALF water today, before 9 AM or after 5 PM. Heavy rain (" + rainTomorrow + " mm) is forecast tomorrow." : "Give only HALF water today in the morning. Heavy rain (" + rainTomorrow + " mm) is forecast tomorrow.";
      whenTe = "ఈరోజు సగం నీరే ఇవ్వండి (" + (hot ? "ఉదయం 9 గంటల ముందు లేదా సాయంత్రం 5 తర్వాత" : "ఉదయం వేళ") + "). రేపు భారీ వర్షం (" + rainTomorrow + " mm) సూచన ఉంది.";
    } else {
      whenEn = hot ? "Water TODAY: before 9 AM or after 5 PM, when it is cooler." : "Water TODAY in the morning.";
      whenTe = hot ? "ఈరోజే నీరు పెట్టండి: ఎండ తక్కువగా ఉండే ఉదయం 9 లోపు లేదా సాయంత్రం 5 తర్వాత." : "ఈరోజే ఉదయం వేళ నీరు పెట్టండి.";
    }
    nextEn = halfForRain ? "No water tomorrow. Check again on " + dayLabel(2) + "." : "Check the root zone again on " + dayLabel(1) + " or " + dayLabel(2) + ".";
    nextTe = halfForRain ? "రేపు నీరు వద్దు. " + dayLabel(2) + " న మళ్లీ తనిఖీ చేయండి." : dayLabel(1) + " లేదా " + dayLabel(2) + " న వేర్ల దగ్గర తేమను మళ్లీ చూడండి.";
  } else if (effectiveMoisture < 55) {
    verdictClass = "wait";
    verdictText = te ? "కొంచెం పొడి — రేపు ఉదయం నీరు పెట్టండి" : "Slightly Dry — Water Tomorrow Morning";
    reasonText = te
      ? "మట్టిలో తేమ సుమారు " + effectiveMoisture + "% — " + grade.te + ". ఈరోజు అవసరం లేదు, కానీ రేపు ఉదయం నీరు ఇవ్వండి."
      : "Soil moisture is about " + effectiveMoisture + "% — " + grade.en + ". No water needed today, but plan to water tomorrow morning.";
    whenEn = hot ? "Water TOMORROW early morning, before 9 AM." : "Water TOMORROW in the morning.";
    whenTe = hot ? "రేపు ఉదయం 9 గంటల ముందు నీరు పెట్టండి." : "రేపు ఉదయం వేళ నీరు పెట్టండి.";
    nextEn = "Check again on " + dayLabel(2) + ".";
    nextTe = dayLabel(2) + " న మళ్లీ తనిఖీ చేయండి.";
  } else if (effectiveMoisture < 65) {
    verdictClass = "wait";
    amountMm = 0;
    verdictText = te ? "మధ్యస్థ తేమ — వేర్ల దగ్గర తనిఖీ చేయండి" : "Moderate Moisture — Check the Root Zone";
    reasonText = te
      ? "మట్టిలో సుమారు " + effectiveMoisture + "% తేమ ఉంది — " + grade.te + ". ఈరోజు నీరు అవసరం లేదు."
      : "Soil has about " + effectiveMoisture + "% moisture — " + grade.en + ". No water needed today.";
    whenEn = "No water today. Push a finger 2 inches into the soil near the roots. If it feels dry there, water tomorrow morning.";
    whenTe = "ఈరోజు నీరు వద్దు. వేలిని వేర్ల దగ్గర 2 అంగుళాల లోతులో పెట్టి చూడండి. అక్కడ పొడిగా ఉంటే రేపు ఉదయం నీరు పెట్టండి.";
    nextEn = "Check again on " + dayLabel(1) + ".";
    nextTe = dayLabel(1) + " న మళ్లీ తనిఖీ చేయండి.";
  } else {
    verdictClass = "good";
    amountMm = 0;
    verdictText = te ? "మట్టిలో తేమ సరిపడా ఉంది — నీరు అవసరం లేదు" : "Soil Has Enough Moisture — No Water Needed";
    reasonText = te
      ? "ఫోటోలో మట్టి ముదురుగా, తేమగా (" + effectiveMoisture + "% — " + grade.te + ") ఉంది. అతిగా నీరు పెడితే వేరు కుళ్లు రావచ్చు."
      : "Soil looks dark and moist (" + effectiveMoisture + "% — " + grade.en + "). Avoid over-watering to prevent root rot.";
    whenEn = "Do not water today. Water only if the top 2 inches become dry.";
    whenTe = "ఈరోజు నీరు పెట్టకండి. పైన 2 అంగుళాలు పొడిగా అయితే మాత్రమే నీరు ఇవ్వండి.";
    nextEn = "Check again on " + dayLabel(2) + " or " + dayLabel(3) + ".";
    nextTe = dayLabel(2) + " లేదా " + dayLabel(3) + " న మళ్లీ తనిఖీ చేయండి.";
  }

  // Water amount for the watering session
  let amtEn, amtTe;
  if (amountMm <= 0) {
    amtEn = "No water needed for this watering.";
    amtTe = "ఈసారి నీరు అవసరం లేదు.";
  } else if (w && rainTomorrow >= 10 && !waterToday) {
    amtEn = "Wait for the rain tomorrow. If it does not rain, give about " + amountMm.toFixed(1) + " mm (" + amountMm.toFixed(1) + " litres per square metre).";
    amtTe = "రేపు వర్షం కోసం ఆగండి. వర్షం పడకపోతే సుమారు " + amountMm.toFixed(1) + " mm (చదరపు మీటరుకు " + amountMm.toFixed(1) + " లీటర్లు) ఇవ్వండి.";
  } else {
    amtEn = "Give about " + amountMm.toFixed(1) + " mm of water = " + amountMm.toFixed(1) + " litres per square metre, at the root zone. Crop: " + cropName + ".";
    amtTe = "సుమారు " + amountMm.toFixed(1) + " mm నీరు = చదరపు మీటరుకు " + amountMm.toFixed(1) + " లీటర్లు, వేర్ల దగ్గర ఇవ్వండి. పంట: " + cropName + ".";
  }

  const badgeLabel = te ? "ఫోటో + వాతావరణ విశ్లేషణ" : "Photo + Weather Analysis";
  const m1 = te ? "అంచనా తేమ" : "Est. Moisture";
  const m2 = te ? "పొడితనం స్థాయి" : "Dryness Level";
  const m3 = te ? "పొడి/పగుళ్ల సూచిక" : "Dry / Crack Index";
  const gradeText = te ? grade.te : grade.en;

  let html = '<div class="demo-badge">' + escapeHtml(badgeLabel) + '</div>';
  html += '<div class="top-result ' + verdictClass + '">' + escapeHtml(verdictText) + '</div>';
  html += '<p>' + escapeHtml(reasonText) + '</p>';

  // Dryness meter: 0% = very dry, 100% = wet
  html += '<div class="dry-meter">' +
    '<div class="dry-track"><div class="dry-marker" style="left:' + effectiveMoisture + '%"></div></div>' +
    '<div class="dry-scale"><span>' + escapeHtml(te ? "చాలా పొడి" : "Very Dry") + '</span><span>' + escapeHtml(te ? "పొడి" : "Dry") + '</span><span>' + escapeHtml(te ? "కొంచెం పొడి" : "Slightly Dry") + '</span><span>' + escapeHtml(te ? "తేమగా" : "Moist") + '</span><span>' + escapeHtml(te ? "తడిగా" : "Wet") + '</span></div>' +
    '</div>';

  html += '<div class="soil-metrics">' +
    '<div class="soil-metric"><div class="m-val">' + effectiveMoisture + '%</div><div class="m-lbl">' + escapeHtml(m1) + '</div></div>' +
    '<div class="soil-metric"><div class="m-val">' + escapeHtml(gradeText) + '</div><div class="m-lbl">' + escapeHtml(m2) + '</div></div>' +
    '<div class="soil-metric"><div class="m-val">' + analysis.crackScore + '</div><div class="m-lbl">' + escapeHtml(m3) + '</div></div>' +
    '</div>';

  // When to water plan
  html += '<div class="prevention-box water-plan"><h3>' + escapeHtml(te ? "నీరు ఎప్పుడు, ఎంత ఇవ్వాలి" : "When and How Much to Water") + '</h3>' +
    '<p><strong>' + escapeHtml(te ? "ఎప్పుడు: " : "When: ") + '</strong>' + escapeHtml(te ? whenTe : whenEn) + '</p>' +
    '<p><strong>' + escapeHtml(te ? "ఎంత: " : "How much: ") + '</strong>' + escapeHtml(te ? amtTe : amtEn) + '</p>' +
    '<p><strong>' + escapeHtml(te ? "తర్వాత తనిఖీ: " : "Next check: ") + '</strong>' + escapeHtml(te ? nextTe : nextEn) + '</p>' +
    '</div>';

  // Feedback from the farmer: calibrates later readings for this soil
  const fbSel = soilFeedbackChoice;
  html += '<div class="feedback-box">' +
    '<div class="fb-title">' + escapeHtml(te ? "ఈ పొడితనం రీడింగ్ మీ నేలకు సరిగ్గా ఉందా?" : "Is this dryness reading right for your soil?") + '</div>' +
    '<div class="fb-btns">' +
      '<button type="button" class="fb-btn' + (fbSel === "right" ? " active" : "") + '" data-fb="right">' + escapeHtml(te ? "అవును, సరైనది" : "Yes, correct") + '</button>' +
      '<button type="button" class="fb-btn' + (fbSel === "drier" ? " active" : "") + '" data-fb="drier">' + escapeHtml(te ? "నేల ఇంకా పొడిగా ఉంది" : "Soil is drier") + '</button>' +
      '<button type="button" class="fb-btn' + (fbSel === "wetter" ? " active" : "") + '" data-fb="wetter">' + escapeHtml(te ? "నేల ఇంకా తడిగా ఉంది" : "Soil is wetter") + '</button>' +
    '</div>' +
    '<p class="note">' + escapeHtml(
      fbSel === "drier" ? (te ? "ధన్యవాదాలు! రీడింగ్‌ను పొడిగా సర్దుబాటు చేశాము. తదుపరి ఫోటోలకు కూడా ఇది వర్తిస్తుంది." : "Thank you! The reading is adjusted to be drier. Later photos will use this correction.")
      : fbSel === "wetter" ? (te ? "ధన్యవాదాలు! రీడింగ్‌ను తడిగా సర్దుబాటు చేశాము. తదుపరి ఫోటోలకు కూడా ఇది వర్తిస్తుంది." : "Thank you! The reading is adjusted to be wetter. Later photos will use this correction.")
      : fbSel === "right" ? (te ? "ధన్యవాదాలు! మీ ఫీడ్‌బ్యాక్ సేవ్ అయింది." : "Thank you! Your feedback is saved.")
      : (te ? "మీ ఫీడ్‌బ్యాక్ ఆధారంగా రీడింగ్ మీ నేలకు మరింత కచ్చితంగా అవుతుంది." : "Your feedback helps the reading get more accurate for your soil.")
    ) + '</p>' +
    '</div>';

  const adjLineEn = adjEn.length ? " Weather used: " + adjEn.join(", ") + "." : "";
  const adjLineTe = adjTe.length ? " వాతావరణం: " + adjTe.join(", ") + "." : "";
  html += '<p class="note">' + escapeHtml((te
    ? "గమనిక: మట్టి రకం, వెలుతురు ఆధారంగా అంచనా కొంచెం మారవచ్చు. వేర్ల వద్ద 2 అంగుళాల లోతులో తేమను కూడా చూడండి."
    : "Note: Soil colour and lighting change photo estimates a little. Also check moisture 2 inches below the surface.") + (te ? adjLineTe : adjLineEn)) + '</p>';

  soilResult.innerHTML = html;
}

// Feedback buttons on the soil result
soilResult.addEventListener("click", function (e) {
  const btn = e.target.closest("[data-fb]");
  if (!btn || !lastSoilAnalysis || lastSoilAnalysis.geminiText) return;
  const choice = btn.getAttribute("data-fb");
  if (soilPhotoBaseOffset === null) soilPhotoBaseOffset = getSoilOffset();
  // "drier" lowers the moisture estimate, "wetter" raises it. Each extra tap moves it 10% more.
  if (choice === "right") soilOffsetSteps = 0;
  else if (choice === "drier") soilOffsetSteps = Math.max(-3, soilOffsetSteps - 1);
  else if (choice === "wetter") soilOffsetSteps = Math.min(3, soilOffsetSteps + 1);
  setSoilOffset(soilPhotoBaseOffset + soilOffsetSteps * 10);
  soilFeedbackChoice = choice;
  saveSoilFeedback({
    time: new Date().toISOString(),
    choice: choice,
    estimatedMoisture: Math.round(lastSoilAnalysis.moisture),
    crop: document.getElementById("cropSelect").value,
    soil: document.getElementById("soilSelect").value
  });
  renderSoilResult(lastSoilAnalysis);
});

soilFile.addEventListener("change", function () {
  const file = soilFile.files[0];
  if (!file) return;
  if (!file.type || !file.type.startsWith("image/")) {
    soilResult.textContent = currentLang === "te" ? "దయచేసి సరైన ఇమేజ్ ఫైల్ (JPG, PNG) ఎంచుకోండి." : "Please choose a valid image file (JPG, PNG, etc.).";
    soilPreview.classList.add("hidden");
    return;
  }
  if (soilObjectUrl) URL.revokeObjectURL(soilObjectUrl);
  soilObjectUrl = URL.createObjectURL(file);
  soilFeedbackChoice = null;
  soilOffsetSteps = 0;
  soilPhotoBaseOffset = getSoilOffset();
  soilResult.textContent = currentLang === "te" ? "మట్టి ఫోటోను పరిశీలిస్తోంది…" : "Analyzing soil moisture…";

  soilPreview.onload = async function () {
    soilPreview.classList.remove("hidden");
    const pixelStats = analyzeSoilPixels(soilPreview);
    const key = getGeminiKey();
    if (key) {
      try {
        const wText = currentWeather
          ? (currentWeather.place + ", temp " + currentWeather.temp + "C, humidity " + currentWeather.humidity + "%, rain today " + currentWeather.rainToday + "mm")
          : "weather not loaded";
        const langHint = currentLang === "te" ? "Reply in clear simple Telugu." : "Reply in clear simple English.";
        const prompt = "You are an agronomy assistant. Look at this field soil photo. Determine whether the soil NEEDS WATER NOW, WAIT & CHECK, or NO WATER NEEDED. Explain visible dryness/cracking/moisture cues, factor in local weather (" + wText + ") and selected crop (" + document.getElementById("cropSelect").value + "). Keep it concise with bullet points. " + langHint;
        const aiReply = await callGeminiInteraction(prompt, file);
        if (aiReply) {
          renderSoilResult({ geminiText: aiReply, moisture: pixelStats.moisture, avgLuma: pixelStats.avgLuma, crackScore: pixelStats.crackScore });
          return;
        }
      } catch (err) {
        // Fall back seamlessly to local pixel + weather analysis
      }
    }
    renderSoilResult(pixelStats);
  };
  soilPreview.onerror = function () {
    soilPreview.classList.add("hidden");
    soilResult.textContent = currentLang === "te" ? "ఈ ఫోటో చదవలేకపోయాము. మరొకటి ప్రయత్నించండి." : "Could not read this image. Please try another photo.";
  };
  soilPreview.src = soilObjectUrl;
});

/* ---------- 5. CROP DISEASE (LEAF + FRUIT PHOTOS) & SPREAD RISK ---------- */

const leafFile = document.getElementById("leafFile");
const fruitFile = document.getElementById("fruitFile");
const leafPreview = document.getElementById("leafPreview");
const fruitPreview = document.getElementById("fruitPreview");
const diseaseResult = document.getElementById("diseaseResult");
const modeNote = document.getElementById("modeNote");
const leafModeBadge = document.getElementById("leafModeBadge");

let tmModel = null;
let leafObjectUrl = null;
let fruitObjectUrl = null;
let lastLeafAnalysis = null;

// Which photos the farmer has added: { leaf: {file, ...}, fruit: {file, ...} }
const photoState = { leaf: null, fruit: null };

async function loadModel() {
  if (getGeminiKey()) {
    leafModeBadge.textContent = "Gemini Vision AI";
    leafModeBadge.classList.add("live");
    document.getElementById("soilModeBadge").textContent = t("soilModeGemini");
    document.getElementById("soilModeBadge").classList.add("live");
    document.getElementById("chatModeBadge").textContent = "Gemini AI";
    document.getElementById("chatModeBadge").classList.add("live");
  } else {
    leafModeBadge.textContent = t("leafBadgeLocal");
    leafModeBadge.classList.remove("live");
    document.getElementById("soilModeBadge").textContent = t("soilModeLocal");
    document.getElementById("soilModeBadge").classList.remove("live");
    document.getElementById("chatModeBadge").textContent = t("chatBadgeLocal");
    document.getElementById("chatModeBadge").classList.remove("live");
  }

  if (!DISEASE_MODEL_URL) {
    modeNote.textContent = t("modeNoteLocal");
    return;
  }
  if (typeof tmImage === "undefined") {
    modeNote.textContent = t("tmNoLib");
    return;
  }
  try {
    const baseUrl = DISEASE_MODEL_URL.endsWith("/") ? DISEASE_MODEL_URL : DISEASE_MODEL_URL + "/";
    tmModel = await tmImage.load(baseUrl + "model.json", baseUrl + "metadata.json");
    leafModeBadge.textContent = "Teachable Machine AI";
    modeNote.textContent = t("tmLoaded");
  } catch (e) {
    modeNote.textContent = t("tmFailed");
  }
}

function byProbDesc(a, b) { return b.probability - a.probability; }

// Tips shown when a leaf or fruit photo is not clear enough for an answer
const PHOTO_TIPS = [
  { en: "Hold the phone close so the leaf or fruit fills the frame.", te: "ఆకు లేదా కాయ ఫ్రేమ్ నిండా కనిపించేలా ఫోన్‌ను దగ్గరగా పట్టుకోండి." },
  { en: "Take the photo in daylight. Do not use flash.", te: "పగటి వెలుతురులో తీయండి. ఫ్లాష్ వాడకండి." },
  { en: "Avoid heavy shadow on the leaf or fruit.", te: "ఆకు లేదా కాయపై ఎక్కువ నీడ పడకుండా చూసుకోండి." }
];

// A weak top score means the photo does not show clear signs, so the app asks for a new photo
const LEAF_MIN_CONFIDENCE = 0.50;
const FRUIT_MIN_CONFIDENCE = 0.42;

// Check the light in the photo. Returns "" when the light is usable.
function lightProblem(imgEl) {
  const px = readPixels(imgEl);
  let sum = 0;
  for (let p = 0; p < px.n; p++) sum += px.luma[p];
  const avg = sum / px.n;
  if (avg < 40) return "dark";
  if (avg > 225) return "bright";
  return "";
}

// Returns "" when the result is clear enough, or the reason to ask for a new photo.
function unsureReason(preds, imgEl, minConfidence) {
  const light = lightProblem(imgEl);
  if (light) return light;
  if (!preds || !preds.length || preds[0].probability < minConfidence) return "unclear";
  return "";
}

// Features for the trained leaf model (same 46 numbers used during training).
function leafFeatures(imgEl) {
  const px = readPixels(imgEl);
  const size = px.size, data = px.data, n = px.n, luma = px.luma, hueA = px.hueA, satA = px.satA;
  const plant = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const green = g > r + 6 && g > b + 8 && luma[p] > 22;
    const yellow = r > 110 && g > 100 && hueA[p] >= 34 && hueA[p] <= 78 && satA[p] > 0.32 && g > b + 25;
    if (green || yellow) plant[p] = 1;
  }
  let br = 0, bgc = 0, bb = 0, bn = 0, borderCount = 0;
  function addBorderPixel(p) {
    borderCount++;
    if (plant[p]) return;
    const i = p * 4;
    br += data[i]; bgc += data[i + 1]; bb += data[i + 2]; bn++;
  }
  for (let x = 0; x < size; x++) { addBorderPixel(x); addBorderPixel((size - 1) * size + x); }
  for (let y = 0; y < size; y++) { addBorderPixel(y * size); addBorderPixel(y * size + size - 1); }
  let mask = null;
  if (bn >= borderCount * 0.45) {
    const mr = br / bn, mg = bgc / bn, mb = bb / bn;
    const cand = new Uint8Array(n);
    for (let p = 0; p < n; p++) {
      const i = p * 4;
      const dr = data[i] - mr, dg = data[i + 1] - mg, db = data[i + 2] - mb;
      if (plant[p] || Math.sqrt(dr * dr + dg * dg + db * db) > 52) cand[p] = 1;
    }
    const leaf = largestRegion(cand, size, 0.06);
    if (leaf) mask = erodeRim(fillHoles(leaf, size), size);
  }
  if (!mask) mask = growMask(fillHoles(plant, size), size, 3);
  let ms = maskShare(mask);
  if (ms < 0.06) { mask = centreMask(size); ms = maskShare(mask); }

  let leafPx = 0, greenPx = 0, yellowPx = 0, brownR_darkPx = 0, palePx = 0;
  let darkPx = 0, brownPx = 0, whitePx = 0, brightWhitePx = 0, olivePx = 0;
  let strictGreenPx = 0, brightGreenPx = 0, darkGreenPx = 0, yellowGreenPx = 0, otherPx = 0;
  let sumL = 0, sumL2 = 0, sumSat = 0, sumSat2 = 0, sumR = 0, sumG = 0, sumB = 0;
  const hueHist = new Float64Array(12);
  const lumaHist = new Float64Array(5);
  const damage = new Uint8Array(n);
  let hueN = 0;

  for (let p = 0; p < n; p++) {
    if (!mask[p]) continue;
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const L = luma[p], sat = satA[p], hue = hueA[p];
    leafPx++;
    sumL += L; sumL2 += L * L; sumSat += sat; sumSat2 += sat * sat;
    sumR += r; sumG += g; sumB += b;
    if (sat > 0.12) { hueHist[Math.min(11, Math.floor(hue / 30))]++; hueN++; }
    lumaHist[L < 60 ? 0 : L < 95 ? 1 : L < 135 ? 2 : L < 180 ? 3 : 4]++;

    const isGreen = g > r + 4 && g > b + 4;
    const isYellow = hue >= 34 && hue <= 78 && sat > 0.32 && L > 95 && !isGreen;
    const isDark = L < 80 && !isGreen && (sat > 0.12 || L < 42);
    const isBrown = hue >= 4 && hue <= 50 && sat > 0.16 && L >= 55 && L < 165 && !isGreen;
    const isPale = L >= 150 && sat < 0.22 && !isGreen && !isYellow;
    if (isGreen) greenPx++;
    else if (isDark || isBrown) { brownR_darkPx++; damage[p] = 1; }
    else if (isYellow) yellowPx++;
    else if (isPale) palePx++;
    else otherPx += 0.5;

    if (isDark) darkPx++;
    if (isBrown) brownPx++;
    if (L >= 150 && sat < 0.30 && !isGreen && !isYellow) whitePx++;
    if (L >= 180 && sat < 0.22) brightWhitePx++;
    if (!isGreen && hue >= 50 && hue <= 85 && sat > 0.20 && L > 90) olivePx++;
    const sGreen = g > r + 10 && g > b + 10;
    if (sGreen) { strictGreenPx++; if (L > 120) brightGreenPx++; else darkGreenPx++; }
    if (g > r + 2 && r > g * 0.78 && g > b + 5 && L > 90) yellowGreenPx++;
  }
  const total = Math.max(1, leafPx);
  const avgL = sumL / total, varL = Math.max(0, sumL2 / total - avgL * avgL);
  const avgS = sumSat / total, varS = Math.max(0, sumSat2 / total - avgS * avgS);
  const avgR = sumR / total, avgG = sumG / total, avgB = sumB / total;

  // texture: edge energy and colour spread
  let edge = 0, edgeN = 0, spread = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = y * size + x;
      if (!mask[p]) continue;
      const i = p * 4;
      spread += (Math.abs(data[i] - avgR) + Math.abs(data[i + 1] - avgG) + Math.abs(data[i + 2] - avgB)) / 3;
      if (x < size - 1 && mask[p + 1]) { edge += Math.abs(luma[p + 1] - luma[p]); edgeN++; }
      if (y < size - 1 && mask[p + size]) { edge += Math.abs(luma[p + size] - luma[p]); edgeN++; }
    }
  }
  edge = edgeN ? edge / edgeN / 255 : 0;
  spread = spread / total / 255;

  // brown / dark share in the central part of the leaf
  let cTotal = 0, cDamage = 0;
  const lo = Math.floor(size * 0.3), hi = Math.ceil(size * 0.7);
  for (let y = lo; y < hi; y++) for (let x = lo; x < hi; x++) {
    const p = y * size + x;
    if (!mask[p]) continue;
    cTotal++;
    const i = p * 4;
    const isGreen = data[i + 1] > data[i] + 4 && data[i + 1] > data[i + 2] + 4;
    if (damage[p] || (luma[p] < 62 && !isGreen)) cDamage++;
  }

  // connected damage spots (brown / dark patches)
  const comps = [];
  const seen = new Uint8Array(n);
  for (let p0 = 0; p0 < n; p0++) {
    if (!damage[p0] || seen[p0]) continue;
    const stack = [p0]; seen[p0] = 1; let cnt = 0;
    while (stack.length) {
      const p = stack.pop(); cnt++;
      const x = p % size, y = (p - x) / size;
      if (x > 0 && damage[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack.push(p - 1); }
      if (x < size - 1 && damage[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack.push(p + 1); }
      if (y > 0 && damage[p - size] && !seen[p - size]) { seen[p - size] = 1; stack.push(p - size); }
      if (y < size - 1 && damage[p + size] && !seen[p + size]) { seen[p + size] = 1; stack.push(p + size); }
    }
    comps.push(cnt / total);
  }
  comps.sort(function (a, b) { return b - a; });
  const spots = comps.filter(function (c) { return c >= 0.002; });
  const spotCount = Math.min(1, spots.length / 15);
  const largest = spots.length ? spots[0] : 0;
  const top3 = Math.min(1, (comps[0] || 0) + (comps[1] || 0) + (comps[2] || 0));

  const f = [
    ms, avgL / 255, Math.sqrt(varL) / 255, avgS, Math.sqrt(varS),
    greenPx / total, yellowPx / total, brownR_darkPx / total, palePx / total,
    darkPx / total, brownPx / total, whitePx / total, brightWhitePx / total, olivePx / total,
    strictGreenPx / total, brightGreenPx / total, darkGreenPx / total, yellowGreenPx / total,
    avgR / 255, avgG / 255, avgB / 255,
    edge, spread, edge * spread
  ];
  for (let h = 0; h < 12; h++) f.push(hueN ? hueHist[h] / hueN : 0);
  for (let h = 0; h < 5; h++) f.push(lumaHist[h] / total);
  f.push(largest, spotCount, top3, cTotal ? cDamage / cTotal : 0, otherPx / total);
  return f;
}

// Small trained leaf classifier (46 inputs -> 32 hidden -> 5 classes). Weights are in leaf-model.js.
function leafModelProbs(imgEl) {
  const M = window.AGRISHIELD_LEAF_MODEL;
  if (!M || !M.W1 || !M.classes) return null;
  const f = leafFeatures(imgEl);
  const x = f.map(function (v, i) { return (v - M.mean[i]) / M.std[i]; });
  const h = new Array(M.H).fill(0);
  for (let j = 0; j < M.H; j++) {
    let s = M.b1[j];
    for (let i = 0; i < x.length; i++) s += x[i] * M.W1[i][j];
    h[j] = s > 0 ? s : 0;
  }
  const z = [];
  for (let c = 0; c < M.classes.length; c++) {
    let s = M.b2[c];
    for (let j = 0; j < M.H; j++) s += h[j] * M.W2[j][c];
    z.push(s);
  }
  const mx = Math.max.apply(null, z);
  const e = z.map(function (v) { return Math.exp(v - mx); });
  const sum = e.reduce(function (a, b) { return a + b; }, 0) || 1;
  return M.classes.map(function (name, c) { return { className: name, probability: e[c] / sum }; });
}

// Half trained model, half photo rules. Model and rules must agree to give a confident answer.
const LEAF_MODEL_BLEND = 0.5;
function analyzeLeafPixels(imgEl) {
  const rules = analyzeLeafRules(imgEl);
  const model = leafModelProbs(imgEl);
  if (!model) return rules;
  const ruleMap = {};
  rules.forEach(function (p) { ruleMap[p.className] = p.probability; });
  const out = model.map(function (p) {
    return { className: p.className, probability: LEAF_MODEL_BLEND * p.probability + (1 - LEAF_MODEL_BLEND) * (ruleMap[p.className] || 0) };
  });
  const sum = out.reduce(function (a, b) { return a + b.probability; }, 0) || 1;
  out.forEach(function (p) { p.probability = p.probability / sum; });
  return out;
}

function analyzeLeafRules(imgEl) {
  const px = readPixels(imgEl);
  const size = px.size, data = px.data, n = px.n, luma = px.luma, hueA = px.hueA, satA = px.satA;

  // Plant-coloured pixels: greens, and yellow leaves (stress / mildew)
  const plant = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const green = g > r + 6 && g > b + 8 && luma[p] > 22;
    const yellow = r > 110 && g > 100 && hueA[p] >= 34 && hueA[p] <= 78 && satA[p] > 0.32 && g > b + 25;
    if (green || yellow) plant[p] = 1;
  }

  // ---- Step 1: find the leaf area ----
  // Real photos show a leaf on a fairly even background (soil, table, floor).
  // Learn the background colour from the border pixels and keep the largest object that is
  // either plant-coloured or clearly different from the background (spots, holes, rot).
  let br = 0, bgc = 0, bb = 0, bn = 0, borderCount = 0;
  function addBorderPixel(p) {
    borderCount++;
    if (plant[p]) return;
    const i = p * 4;
    br += data[i]; bgc += data[i + 1]; bb += data[i + 2]; bn++;
  }
  for (let x = 0; x < size; x++) { addBorderPixel(x); addBorderPixel((size - 1) * size + x); }
  for (let y = 0; y < size; y++) { addBorderPixel(y * size); addBorderPixel(y * size + size - 1); }

  let mask = null;
  if (bn >= borderCount * 0.45) {
    const mr = br / bn, mg = bgc / bn, mb = bb / bn;
    const cand = new Uint8Array(n);
    for (let p = 0; p < n; p++) {
      const i = p * 4;
      const dr = data[i] - mr, dg = data[i + 1] - mg, db = data[i + 2] - mb;
      const farFromBg = Math.sqrt(dr * dr + dg * dg + db * db) > 52;
      if (plant[p] || farFromBg) cand[p] = 1;
    }
    const leaf = largestRegion(cand, size, 0.06);
    if (leaf) mask = erodeRim(fillHoles(leaf, size), size);
  }

  // Fallback: busy photo (leaf on other plants). Fill everything surrounded by plant-coloured
  // pixels, then grow 3 pixels so damage on the leaf edge is included.
  if (!mask) mask = growMask(fillHoles(plant, size), size, 3);

  // No usable leaf area found: use the centre of the photo
  if (maskShare(mask) < 0.06) mask = centreMask(size);

  // ---- Step 2: measure healthy and damaged pixels inside the leaf ----
  let greenPx = 0, yellowPx = 0, brownDarkPx = 0, paleMildewPx = 0, leafPx = 0;

  for (let p = 0; p < n; p++) {
    if (!mask[p]) continue;
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const L = luma[p];
    const sat = satA[p];
    const hue = hueA[p];

    const isGreen = g > r + 4 && g > b + 4;
    const isYellow = hue >= 34 && hue <= 78 && sat > 0.32 && L > 95 && !isGreen;
    // Dark rot or shadow: gray shadows on the ground are neutral, so they are not counted as damage
    const isDark = L < 80 && !isGreen && (sat > 0.12 || L < 42);
    const isBrown = hue >= 4 && hue <= 50 && sat > 0.16 && L >= 55 && L < 165 && !isGreen;
    const isPale = L >= 150 && sat < 0.22 && !isGreen && !isYellow;

    leafPx++;
    if (isGreen) greenPx++;
    else if (isDark || isBrown) brownDarkPx++;
    else if (isYellow) yellowPx++;
    else if (isPale) paleMildewPx++;
    else greenPx += 0.5; // in-between leaf pixels (shadows, light veins)
  }

  const total = Math.max(1, leafPx);
  const greenR = greenPx / total;
  const yellowR = yellowPx / total;
  const brownR = brownDarkPx / total;
  const paleR = paleMildewPx / total;
  const humidBoost = currentWeather && currentWeather.humidity > 75 ? 0.12 : 0;

  // Disease pressure from the damaged share of the leaf
  const pressure = brownR * 3.4 + yellowR * 2.2 + paleR * 2.8;

  const scores = {
    "Healthy": Math.max(0.03, (greenR - pressure * 0.9) * 1.15 + 0.02),
    "Early Blight / Leaf Spot": Math.max(0.05, brownR * 4.0 + yellowR * 1.2),
    "Late Blight / Fungal Rot": Math.max(0.04, brownR * 1.6 + paleR * 2.8 + humidBoost),
    "Powdery / Downy Mildew": Math.max(0.04, paleR * 3.0 + humidBoost * 0.5),
    "Nutrient Stress / Yellowing": Math.max(0.04, yellowR * 3.0 + brownR * 0.15)
  };
  return toProbabilities(scores);
}

// Features for the trained fruit model (same 46 numbers used during training).
function fruitFeatures(imgEl) {
  const px = readPixels(imgEl);
  const size = px.size, data = px.data, n = px.n, luma = px.luma, hueA = px.hueA, satA = px.satA;

  // Find the fruit area like analyzeFruitRules. If the fruit is green or pale (not warm-coloured),
  // fall back to the largest object that differs from the border background.
  const seed = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    const L = luma[p], hue = hueA[p], sat = satA[p];
    const warm = hue >= 348 || hue <= 95;
    const brightFruit = sat > 0.30 && L > 95 && warm;
    const deepRed = hue < 14 && sat > 0.55 && L > 65;
    if (brightFruit || deepRed) seed[p] = 1;
  }
  let mask = null;
  const fruit = largestRegion(seed, size, 0.03);
  if (fruit) mask = erodeRim(fillHoles(growMask(fruit, size, 2), size), size);
  if (!mask || maskShare(mask) < 0.03) {
    let br = 0, bgc = 0, bb = 0, bn = 0, borderCount = 0;
    function addBorderPixel(p) {
      borderCount++;
      if (seed[p]) return;
      const i = p * 4;
      br += data[i]; bgc += data[i + 1]; bb += data[i + 2]; bn++;
    }
    for (let x = 0; x < size; x++) { addBorderPixel(x); addBorderPixel((size - 1) * size + x); }
    for (let y = 0; y < size; y++) { addBorderPixel(y * size); addBorderPixel(y * size + size - 1); }
    if (bn >= borderCount * 0.45) {
      const mr = br / bn, mg = bgc / bn, mb = bb / bn;
      const cand = new Uint8Array(n);
      for (let p = 0; p < n; p++) {
        const i = p * 4;
        const dr = data[i] - mr, dg = data[i + 1] - mg, db = data[i + 2] - mb;
        if (seed[p] || Math.sqrt(dr * dr + dg * dg + db * db) > 52) cand[p] = 1;
      }
      const obj = largestRegion(cand, size, 0.04);
      if (obj) mask = erodeRim(fillHoles(obj, size), size);
    }
  }
  if (!mask || maskShare(mask) < 0.03) mask = centreMask(size);
  const ms = maskShare(mask);

  let total = 0;
  let healthyPx = 0, rotPx = 0, lesionPx = 0, mouldPx = 0, holePx = 0;
  let yellowPx = 0, greenPx = 0, redPx = 0, orangePx = 0;
  let deepDarkPx = 0, brownPx = 0, palePx = 0, brightPx = 0, otherPx = 0;
  let sumL = 0, sumL2 = 0, sumSat = 0, sumSat2 = 0, sumR = 0, sumG = 0, sumB = 0;
  const hueHist = new Float64Array(12);
  const lumaHist = new Float64Array(5);
  const damage = new Uint8Array(n);
  let hueN = 0;

  for (let p = 0; p < n; p++) {
    if (!mask[p]) continue;
    const i = p * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const L = luma[p], sat = satA[p], hue = hueA[p];
    const x = p % size, y = (p - x) / size;
    total++;
    sumL += L; sumL2 += L * L; sumSat += sat; sumSat2 += sat * sat;
    sumR += r; sumG += g; sumB += b;
    if (sat > 0.12) { hueHist[Math.min(11, Math.floor(hue / 30))]++; hueN++; }
    lumaHist[L < 60 ? 0 : L < 95 ? 1 : L < 135 ? 2 : L < 180 ? 3 : 4]++;

    const isGreen = g > r + 4 && g > b + 4;
    const isYellow = hue >= 34 && hue <= 78 && sat > 0.32 && L > 95 && !isGreen;
    const isRed = (hue < 14 || hue >= 345) && sat > 0.40 && L > 45;
    const isOrange = hue >= 14 && hue < 38 && sat > 0.35 && L > 70 && !isGreen;
    const isDark = L < 62 && (sat < 0.55 || L < 40);
    const isLesion = hue >= 12 && hue <= 42 && sat > 0.16 && sat < 0.72 && L >= 55 && L < 150;

    if (isGreen) greenPx++;
    if (isYellow) yellowPx++;
    if (isRed) redPx++;
    if (isOrange) orangePx++;
    if (L < 45) deepDarkPx++;
    if (hue >= 8 && hue <= 48 && sat > 0.18 && L >= 40 && L < 170) brownPx++;
    if (L > 150 && sat < 0.35) palePx++;
    if (L > 150 && sat > 0.28) brightPx++;

    // Rule-style classes (mutually exclusive, like the fruit rules).
    if (isDark) {
      rotPx++; damage[p] = 1;
      if (x > 0 && x < size - 1 && y > 0 && y < size - 1) {
        const nb = (luma[p - 1] + luma[p + 1] + luma[p - size] + luma[p + size]) / 4;
        if (nb - L > 70) holePx++;
      }
    } else if (isLesion) {
      lesionPx++; damage[p] = 1;
    } else if (sat < 0.20 && L > 150) {
      mouldPx++;
    } else if (sat > 0.28) {
      healthyPx++;
    } else {
      otherPx += 0.5;
    }
  }
  const t = Math.max(1, total);
  const avgL = sumL / t, varL = Math.max(0, sumL2 / t - avgL * avgL);
  const avgS = sumSat / t, varS = Math.max(0, sumSat2 / t - avgS * avgS);
  const avgR = sumR / t, avgG = sumG / t, avgB = sumB / t;

  // texture: edge energy and colour spread
  let edge = 0, edgeN = 0, spread = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = y * size + x;
      if (!mask[p]) continue;
      const i = p * 4;
      spread += (Math.abs(data[i] - avgR) + Math.abs(data[i + 1] - avgG) + Math.abs(data[i + 2] - avgB)) / 3;
      if (x < size - 1 && mask[p + 1]) { edge += Math.abs(luma[p + 1] - luma[p]); edgeN++; }
      if (y < size - 1 && mask[p + size]) { edge += Math.abs(luma[p + size] - luma[p]); edgeN++; }
    }
  }
  edge = edgeN ? edge / edgeN / 255 : 0;
  spread = spread / t / 255;

  // damaged share in the central part of the fruit
  let cTotal = 0, cDamage = 0;
  const lo = Math.floor(size * 0.3), hi = Math.ceil(size * 0.7);
  for (let y = lo; y < hi; y++) for (let x = lo; x < hi; x++) {
    const p = y * size + x;
    if (!mask[p]) continue;
    cTotal++;
    if (damage[p]) cDamage++;
  }

  // connected dark / brown patches
  const comps = [];
  const seen = new Uint8Array(n);
  for (let p0 = 0; p0 < n; p0++) {
    if (!damage[p0] || seen[p0]) continue;
    const stack = [p0]; seen[p0] = 1; let cnt = 0;
    while (stack.length) {
      const p = stack.pop(); cnt++;
      const x = p % size, y = (p - x) / size;
      if (x > 0 && damage[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack.push(p - 1); }
      if (x < size - 1 && damage[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack.push(p + 1); }
      if (y > 0 && damage[p - size] && !seen[p - size]) { seen[p - size] = 1; stack.push(p - size); }
      if (y < size - 1 && damage[p + size] && !seen[p + size]) { seen[p + size] = 1; stack.push(p + size); }
    }
    comps.push(cnt / t);
  }
  comps.sort(function (a, b) { return b - a; });
  const spots = comps.filter(function (c) { return c >= 0.002; });
  const spotCount = Math.min(1, spots.length / 15);
  const largest = spots.length ? spots[0] : 0;
  const top3 = Math.min(1, (comps[0] || 0) + (comps[1] || 0) + (comps[2] || 0));

  const f = [
    ms, avgL / 255, Math.sqrt(varL) / 255, avgS, Math.sqrt(varS),
    healthyPx / t, rotPx / t, lesionPx / t, mouldPx / t,
    holePx / t, yellowPx / t, greenPx / t, redPx / t, orangePx / t,
    deepDarkPx / t, brownPx / t, palePx / t, brightPx / t,
    avgR / 255, avgG / 255, avgB / 255,
    edge, spread, edge * spread
  ];
  for (let h = 0; h < 12; h++) f.push(hueN ? hueHist[h] / hueN : 0);
  for (let h = 0; h < 5; h++) f.push(lumaHist[h] / t);
  f.push(largest, spotCount, top3, cTotal ? cDamage / cTotal : 0, otherPx / t);
  return f;
}

// Small trained fruit classifier (46 inputs -> 32 hidden -> 5 classes). Weights are in fruit-model.js.
function fruitModelProbs(imgEl) {
  const M = window.AGRISHIELD_FRUIT_MODEL;
  if (!M || !M.W1 || !M.classes) return null;
  const f = fruitFeatures(imgEl);
  const x = f.map(function (v, i) { return (v - M.mean[i]) / M.std[i]; });
  const h = new Array(M.H).fill(0);
  for (let j = 0; j < M.H; j++) {
    let s = M.b1[j];
    for (let i = 0; i < x.length; i++) s += x[i] * M.W1[i][j];
    h[j] = s > 0 ? s : 0;
  }
  const z = [];
  for (let c = 0; c < M.classes.length; c++) {
    let s = M.b2[c];
    for (let j = 0; j < M.H; j++) s += h[j] * M.W2[j][c];
    z.push(s);
  }
  const mx = Math.max.apply(null, z);
  const e = z.map(function (v) { return Math.exp(v - mx); });
  const sum = e.reduce(function (a, b) { return a + b; }, 0) || 1;
  return M.classes.map(function (name, c) { return { className: name, probability: e[c] / sum }; });
}

// Half trained model, half photo rules. Model and rules must agree to give a confident answer.
const FRUIT_MODEL_BLEND = 0.5;
function analyzeFruitPixels(imgEl) {
  const rules = analyzeFruitRules(imgEl);
  const model = fruitModelProbs(imgEl);
  if (!model) return rules;
  const ruleMap = {};
  rules.forEach(function (p) { ruleMap[p.className] = p.probability; });
  const out = model.map(function (p) {
    return { className: p.className, probability: FRUIT_MODEL_BLEND * p.probability + (1 - FRUIT_MODEL_BLEND) * (ruleMap[p.className] || 0) };
  });
  const sum = out.reduce(function (a, b) { return a + b.probability; }, 0) || 1;
  out.forEach(function (p) { p.probability = p.probability / sum; });
  return out;
}

function analyzeFruitRules(imgEl) {
  const px = readPixels(imgEl);
  const size = px.size, data = px.data, n = px.n, luma = px.luma, hueA = px.hueA, satA = px.satA;

  // Fruit-coloured pixels: bright red, orange, yellow and yellow-green.
  // Green leaves, gray / white background and dark wood are left out.
  const seed = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    const L = luma[p], hue = hueA[p], sat = satA[p];
    const warm = hue >= 348 || hue <= 95;
    const brightFruit = sat > 0.30 && L > 95 && warm;
    const deepRed = hue < 14 && sat > 0.55 && L > 65;
    if (brightFruit || deepRed) seed[p] = 1;
  }

  // Largest connected fruit-coloured object = the fruit.
  // Fill holes (rot / mould patches inside the fruit) and grow 2 pixels so edge damage counts.
  let mask = null;
  const fruit = largestRegion(seed, size, 0.03);
  if (fruit) mask = erodeRim(fillHoles(growMask(fruit, size, 2), size), size);
  if (!mask || maskShare(mask) < 0.03) mask = centreMask(size);

  // Share of yellow pixels among the fruit-coloured pixels (ripe banana / mango cue)
  let yellowSeed = 0, seedTotal = 0;
  for (let p = 0; p < n; p++) {
    if (!seed[p]) continue;
    seedTotal++;
    if (hueA[p] >= 38 && hueA[p] <= 78) yellowSeed++;
  }
  const yellowFruit = seedTotal > 0 ? yellowSeed / seedTotal : 0;

  let healthyPx = 0, rotPx = 0, lesionPx = 0, mouldPx = 0, holePx = 0, total = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = y * size + x;
      if (!mask[p]) continue;
      const i = p * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const L = luma[p], sat = satA[p], hue = hueA[p];
      total++;

      if (L < 62 && (sat < 0.55 || L < 40)) {
        // Black / dark brown rot. Bright red ripe fruit is NOT treated as rot.
        rotPx++;
        if (x > 0 && x < size - 1 && y > 0 && y < size - 1) {
          const nb = (luma[p - 1] + luma[p + 1] + luma[p - size] + luma[p + size]) / 4;
          if (nb - L > 70) holePx++;
        }
      } else if (hue >= 12 && hue <= 42 && sat > 0.16 && sat < 0.72 && L >= 55 && L < 150) {
        // Brown / tan scabby or rotten patch. Ripe red fruit has a hue near 0–10 and
        // ripe yellow / orange fruit is brighter or more saturated, so they are not counted.
        lesionPx++;
      } else if (sat < 0.20 && L > 150) {
        mouldPx++;
      } else if (sat > 0.28) {
        healthyPx++;
      }
    }
  }

  const t = Math.max(1, total);
  const healthyR = healthyPx / t;
  const rotR = rotPx / t;
  const lesionR = lesionPx / t;
  const mouldR = mouldPx / t;
  const holeR = holePx / t;
  const humidBoost = currentWeather && currentWeather.humidity > 75 ? 0.1 : 0;

  const pressure = lesionR * 5.5 + rotR * 3.5 + mouldR * 2.4 + holeR * 5.0;
  const healthyDominant = healthyR > 0.72;

  // Brown patches: a few small brown spots on otherwise good fruit = bacterial spot / canker.
  // Large brown or tan areas = fruit rot.
  const spotScores = lesionR * 6.0 * Math.max(0, 1 - lesionR / 0.25);
  const rotScores = (lesionR * 1.8 + rotR * 2.8 + mouldR * 1.0 + humidBoost) * (healthyDominant ? 0.65 : 1);
  // Ripe yellow fruit (banana, mango) often has small dark marks that are not disease
  const overRipe = mouldR * 2.2 + (healthyDominant ? (lesionR + rotR) * 1.6 : 0) +
    (yellowFruit > 0.55 && healthyR > 0.72 ? (lesionR + rotR) * 3.0 : 0);

  const scores = {
    "Healthy Fruit": Math.max(0.03, (healthyR - pressure * 1.6) * 1.1 + 0.02),
    "Fruit Rot / Anthracnose": Math.max(0.04, rotScores),
    "Bacterial Spot / Canker": Math.max(0.04, spotScores + rotR * 0.25),
    "Fruit Fly / Worm Damage": Math.max(0.04, holeR * 3.2 + rotR * 0.45 + lesionR * 0.15),
    "Sunburn / Over-Ripe": Math.max(0.04, overRipe)
  };
  return toProbabilities(scores);
}

function handlePhotoPick(kind, input, preview) {
  const file = input.files[0];
  if (!file) return;
  if (!file.type || !file.type.startsWith("image/")) {
    diseaseResult.textContent = currentLang === "te" ? "దయచేసి సరైన ఫోటో (JPG, PNG) ఎంచుకోండి." : "Please choose a valid image file (JPG, PNG, etc.).";
    preview.classList.add("hidden");
    return;
  }
  if (kind === "leaf") {
    if (leafObjectUrl) URL.revokeObjectURL(leafObjectUrl);
    leafObjectUrl = URL.createObjectURL(file);
  } else {
    if (fruitObjectUrl) URL.revokeObjectURL(fruitObjectUrl);
    fruitObjectUrl = URL.createObjectURL(file);
  }
  photoState[kind] = { file: file };
  diseaseResult.textContent = currentLang === "te" ? "ఫోటోను పరిశీలిస్తోంది…" : "Analyzing photo for disease and spread…";

  preview.onload = function () {
    preview.classList.remove("hidden");
    if (photoState[kind]) photoState[kind].file = file;
    runDiagnosis();
  };
  preview.onerror = function () {
    preview.classList.add("hidden");
    photoState[kind] = null;
    diseaseResult.textContent = currentLang === "te" ? "ఈ ఫోటో చదవలేకపోయాము. మరొకటి ప్రయత్నించండి." : "Could not read this image. Please try another photo.";
  };
  preview.src = kind === "leaf" ? leafObjectUrl : fruitObjectUrl;
}

leafFile.addEventListener("change", function () { handlePhotoPick("leaf", leafFile, leafPreview); });
fruitFile.addEventListener("change", function () { handlePhotoPick("fruit", fruitFile, fruitPreview); });

async function runDiagnosis() {
  const files = [];
  if (photoState.leaf) files.push({ kind: "leaf", file: photoState.leaf.file });
  if (photoState.fruit) files.push({ kind: "fruit", file: photoState.fruit.file });
  if (!files.length) return;

  const key = getGeminiKey();
  if (key) {
    try {
      const crop = document.getElementById("cropSelect").value;
      const wText = currentWeather
        ? (currentWeather.place + ", humidity " + currentWeather.humidity + "%, temp " + currentWeather.temp + "C, rain today " + currentWeather.rainToday + "mm, rain tomorrow " + currentWeather.rainTomorrow + "mm, wind " + currentWeather.wind + " km/h")
        : "India";
      const langHint = currentLang === "te" ? "Write your entire answer in clear, farmer-friendly Telugu." : "Write your answer in clear, farmer-friendly English.";
      const what = files.map(function (f) { return f.kind === "leaf" ? "a crop leaf photo" : "a crop fruit photo"; }).join(" and ");
      const prompt = "You are an expert plant pathologist helping a farmer in Andhra Pradesh. The farmer sent " + what + " (selected crop: " + crop + ", weather: " + wText + "). " +
        "1) Identify the most likely disease or pest on each photo and give a confidence percentage. " +
        "2) Explain how this disease SPREADS and how fast it can reach the rest of the crop. Give a spread risk (Low / Medium / High) and roughly how many days it can take. " +
        "3) Give a clear step-by-step action plan to STOP THE DISEASE FROM SPREADING AND KILLING THE WHOLE CROP (remove infected parts, watering change, organic/fungicide guidance, RBK/agri-officer escalation). " + langHint;
      const aiText = await callGeminiInteraction(prompt, files.map(function (f) { return f.file; }));
      if (aiText) {
        lastLeafAnalysis = { gemini: true, geminiText: aiText, leafPreds: null, fruitPreds: null, source: "gemini" };
        renderDisease();
        return;
      }
    } catch (err) {
      // Fall back cleanly to on-device analysis
    }
  }

  let leafPreds = null;
  let fruitPreds = null;
  let source = "pixel";
  if (photoState.leaf) {
    if (tmModel) {
      leafPreds = await tmModel.predict(leafPreview);
      source = "tm";
    } else {
      leafPreds = analyzeLeafPixels(leafPreview);
    }
    leafPreds.sort(byProbDesc);
    if (source !== "tm") leafPreds.unsure = unsureReason(leafPreds, leafPreview, LEAF_MIN_CONFIDENCE);
  }
  if (photoState.fruit) {
    fruitPreds = analyzeFruitPixels(fruitPreview);
    fruitPreds.sort(byProbDesc);
    fruitPreds.unsure = unsureReason(fruitPreds, fruitPreview, FRUIT_MIN_CONFIDENCE);
  }
  lastLeafAnalysis = { gemini: false, leafPreds: leafPreds, fruitPreds: fruitPreds, source: source };
  renderDisease();
}

// Spread risk: how likely and how fast the disease can move to the rest of the crop
function computeSpreadRisk(diag) {
  const w = currentWeather;
  let risk = 0;
  let infectedPhotos = 0;
  let topSeverity = 0;
  const badItems = [];
  // Photos with no clear signs are left out of the risk and marked as uncertain
  const uncertain = !!((diag.leafPreds && diag.leafPreds.unsure) || (diag.fruitPreds && diag.fruitPreds.unsure));

  if (diag.leafPreds && diag.leafPreds.length && !diag.leafPreds.unsure) {
    const top = diag.leafPreds[0];
    const kb = DISEASE_KB[top.className];
    if (kb && kb.bad) {
      infectedPhotos++;
      const sev = kb.severity === "high" ? 2 : kb.severity === "medium" ? 1 : 0;
      topSeverity = Math.max(topSeverity, sev);
      risk += (sev === 2 ? 34 : sev === 1 ? 22 : 8) + top.probability * 16;
      badItems.push({ kind: "leaf", nameEn: top.className, nameTe: kb.nameTe, kb: kb, prob: top.probability });
    }
  }
  if (diag.fruitPreds && diag.fruitPreds.length && !diag.fruitPreds.unsure) {
    const top = diag.fruitPreds[0];
    const fkb = FRUIT_KB[top.className];
    if (fkb && fkb.bad) {
      infectedPhotos++;
      const sev = fkb.severity === "high" ? 2 : fkb.severity === "medium" ? 1 : 0;
      topSeverity = Math.max(topSeverity, sev);
      risk += (sev === 2 ? 30 : sev === 1 ? 20 : 8) + top.probability * 16;
      badItems.push({ kind: "fruit", nameEn: top.className, nameTe: fkb.nameTe, kb: fkb, prob: top.probability });
    }
  }

  if (!infectedPhotos) {
    return { risk: Math.min(20, 4 + (w && w.humidity >= 80 ? 10 : 0)), level: "low", infectedPhotos: 0, badItems: badItems, severity: "low", uncertain: uncertain };
  }

  if (infectedPhotos > 1) risk += 10;
  if (w) {
    if (w.humidity >= 80) risk += 16;
    else if (w.humidity >= 65) risk += 8;
    if (w.rainNow > 0 || w.rainToday >= 2) risk += 10;
    if (w.rainChance >= 60) risk += 6;
    if (w.rainTomorrow >= 5) risk += 6;
    if (w.wind >= 15) risk += 5;
    if (w.temp >= 20 && w.temp <= 32) risk += 4;
  }
  risk = Math.round(Math.max(0, Math.min(100, risk)));
  const level = risk >= 70 ? "veryhigh" : risk >= 45 ? "high" : risk >= 25 ? "medium" : "low";
  return {
    risk: risk,
    level: level,
    infectedPhotos: infectedPhotos,
    badItems: badItems,
    severity: topSeverity === 2 ? "high" : topSeverity === 1 ? "medium" : "low",
    uncertain: uncertain
  };
}

function renderDiagnosisCard(kind, preds, kbMap, te) {
  const top = preds[0];
  const kb = kbMap[top.className] || Object.values(kbMap)[0];
  const pct = Math.max(0, Math.min(100, Math.round(top.probability * 100)));
  const title = te ? (kb.nameTe || top.className) : top.className;
  const summary = te ? kb.summaryTe : kb.summaryEn;
  const kindLabel = kind === "leaf"
    ? (te ? "ఆకు ఫోటో" : "Leaf photo")
    : (te ? "కాయ ఫోటో" : "Fruit photo");

  let html = '<div class="diag-card">';
  html += '<div class="diag-kind">' + kindLabel + '</div>';

  function addBars(list) {
    list.forEach(function (p) {
      const v = Math.max(0, Math.min(100, Math.round(p.probability * 100)));
      const info = kbMap[p.className];
      const pName = (te && info) ? info.nameTe : p.className;
      html += '<div class="pred-row"><span>' + escapeHtml(pName) + '</span><span>' + v + '%</span></div>' +
        '<div class="bar"><div style="width:' + v + '%"></div></div>';
    });
  }

  // Weak signs: say "Not Sure" and ask for a new photo instead of naming a disease
  if (preds.unsure) {
    const why = preds.unsure === "dark"
      ? (te ? "ఫోటో చాలా చీకటిగా ఉంది." : "The photo is too dark.")
      : preds.unsure === "bright"
        ? (te ? "ఫోటో చాలా ప్రకాశవంతంగా ఉంది." : "The photo is too bright.")
        : (te ? "రోగ సంకేతాలు ఈ ఫోటోలో స్పష్టంగా కనిపించలేదు." : "The disease marks are not clear enough in this photo.");
    html += '<div class="top-result wait">' + escapeHtml(te ? "ఖచ్చితంగా తెలియలేదు — మరొక ఫోటో తీయండి" : "Not Sure — Take Another Photo") + '</div>';
    html += '<p>' + escapeHtml(why) + ' ' + escapeHtml(te ? "ఈ చిట్కాలు సహాయపడతాయి:" : "These tips help:") + '</p><ul>' +
      PHOTO_TIPS.map(function (s) { return '<li>' + escapeHtml(te ? s.te : s.en) + '</li>'; }).join('') + '</ul>';
    html += '<p class="note">' + escapeHtml(te ? "కనిపించిన బలహీన సంకేతాలు (నిర్ధారణ కాదు):" : "Weak signs seen (not a confirmed answer):") + '</p>';
    addBars(preds.slice(0, 3));
    html += "</div>";
    return html;
  }

  html += '<div class="top-result ' + (kb.bad ? "bad" : "good") + '">' +
    escapeHtml(title) + " (" + pct + "%)</div>";
  html += "<p>" + escapeHtml(summary) + "</p>";
  addBars(preds.slice(0, 3));
  html += "</div>";
  return html;
}

function renderSpreadBox(spread, te) {
  const labels = {
    veryhigh: { en: "Very High", te: "చాలా ఎక్కువ", daysEn: "1–2 days", daysTe: "1–2 రోజులు" },
    high: { en: "High", te: "ఎక్కువ", daysEn: "2–4 days", daysTe: "2–4 రోజులు" },
    medium: { en: "Moderate", te: "మధ్యస్థం", daysEn: "5–7 days", daysTe: "5–7 రోజులు" },
    low: { en: "Low", te: "తక్కువ", daysEn: "slow — not spreading fast", daysTe: "నెమ్మదిగా — వేగంగా వ్యాపించడం లేదు" }
  };
  const lb = labels[spread.level];
  const w = currentWeather;

  let html = '<div class="spread-box ' + spread.level + '">';
  html += '<div class="spread-head"><h3>' + escapeHtml(te ? "రోగ వ్యాప్తి ప్రమాదం" : "Disease Spread Risk") + '</h3>' +
    '<span class="spread-level">' + escapeHtml((te ? lb.te : lb.en) + " · " + spread.risk + "%") + '</span></div>';
  html += '<div class="spread-bar"><div style="width:' + spread.risk + '%"></div></div>';

  if (!spread.badItems.length) {
    html += '<p>' + escapeHtml(te
      ? (spread.uncertain
        ? "ఫోటోలో సంకేతాలు సరిగ్గా కనిపించలేదు. వ్యాప్తి ప్రమాదాన్ని అంచనా వేయలేము. స్పష్టమైన ఫోటోతో మళ్లీ ప్రయత్నించండి."
        : "ఈ ఫోటోల్లో వ్యాపించే రోగం కనిపించలేదు. ప్రమాదం తక్కువ. ప్రతి 3–4 రోజులకు మొక్కలను తనిఖీ చేస్తూ ఉండండి.")
      : (spread.uncertain
        ? "The photo does not show clear signs, so the spread risk cannot be judged. Try again with a clearer photo."
        : "No spreading disease is seen in these photos. Risk is low. Keep checking your plants every 3–4 days.")) + '</p>';
  } else {
    html += '<p><strong>' + escapeHtml(te ? "ఎలా వ్యాపిస్తుంది:" : "How it spreads:") + '</strong></p><ul>';
    spread.badItems.forEach(function (item) {
      const info = SPREAD_INFO[item.nameEn] || { en: item.kb.spreadEn, te: item.kb.spreadTe };
      const how = info ? (te ? info.te : info.en) : "";
      html += '<li><strong>' + escapeHtml(te ? item.nameTe : item.nameEn) + ':</strong> ' + escapeHtml(how) + '</li>';
    });
    html += '</ul>';
    html += '<p><strong>' + escapeHtml(te ? "ఎంత వేగంగా పక్క మొక్కలకు చేరుతుంది: " : "How fast it can reach nearby plants: ") + '</strong>' +
      escapeHtml(te ? lb.daysTe : lb.daysEn) + '. ' +
      escapeHtml(spread.level === "veryhigh" || spread.level === "high"
        ? (te ? "ఈరోజే చర్య తీసుకోండి!" : "Act today!")
        : (te ? "ఈ వారంలోనే చర్యలు మొదలుపెట్టండి." : "Start the action steps this week.")) + '</p>';
  }

  if (w) {
    const weatherHelps = w.humidity >= 75 || w.rainNow > 0 || w.rainToday >= 2 || w.rainChance >= 60;
    const wtxt = te
      ? (weatherHelps
        ? "వాతావరణ హెచ్చరిక: తేమ " + w.humidity + "%, వర్షం అవకాశం " + w.rainChance + "% — ఈ వాతావరణం వ్యాప్తిని వేగవంతం చేస్తుంది."
        : "వాతావరణం: తేమ " + w.humidity + "%, వర్షం అవకాశం " + w.rainChance + "% — వ్యాప్తి వేగం సాధారణంగా ఉంటుంది.")
      : (weatherHelps
        ? "Weather alert: humidity " + w.humidity + "%, rain chance " + w.rainChance + "% — this weather speeds up spread."
        : "Weather: humidity " + w.humidity + "%, rain chance " + w.rainChance + "% — spread speed is normal.");
    html += '<p class="note"' + (weatherHelps && spread.badItems.length ? ' style="color:#c62828;font-weight:700;"' : '') + '>' + escapeHtml(wtxt) + '</p>';
  }
  html += '</div>';
  return html;
}

function renderDisease() {
  const d = lastLeafAnalysis;
  if (!d) return;
  const te = currentLang === "te";

  if (d.gemini && d.geminiText) {
    diseaseResult.innerHTML =
      '<div class="demo-badge">Gemini Vision AI</div>' +
      '<div class="prevention-box urgent"><h3>' + escapeHtml(te ? "వ్యాధి నిర్ధారణ, వ్యాప్తి & పంట రక్షణ ప్రణాళిక" : "Diagnosis, Spread & Crop-Saving Plan") + '</h3>' +
      '<div style="white-space: pre-line;">' + escapeHtml(d.geminiText) + '</div></div>';
    return;
  }

  const hasLeaf = !!(d.leafPreds && d.leafPreds.length);
  const hasFruit = !!(d.fruitPreds && d.fruitPreds.length);
  if (!hasLeaf && !hasFruit) return;

  const badgeText = d.source === "tm"
    ? "Teachable Machine AI"
    : (te ? "ఆన్-డివైస్ ఫోటో విశ్లేషణ" : "On-Device Photo Analysis");

  let html = '<div class="demo-badge">' + escapeHtml(badgeText) + '</div>';

  if (hasLeaf) html += renderDiagnosisCard("leaf", d.leafPreds, DISEASE_KB, te);
  if (hasFruit) html += renderDiagnosisCard("fruit", d.fruitPreds, FRUIT_KB, te);
  if (hasLeaf && hasFruit) {
    html += '<p class="note">' + escapeHtml(te ? "ఆకు మరియు కాయ ఫోటోలను కలిపి చూశాము." : "Leaf and fruit photos were checked together.") + '</p>';
  }

  const spread = computeSpreadRisk(d);
  html += renderSpreadBox(spread, te);

  // Step-by-step plan to stop the spread, from the worst problems found
  if (spread.badItems.length) {
    spread.badItems.forEach(function (item, idx) {
      const steps = te ? item.kb.stepsTe : item.kb.stepsEn;
      const urgent = idx === 0 && spread.severity === "high";
      html += '<div class="prevention-box' + (urgent ? " urgent" : "") + '">' +
        '<h3>' + escapeHtml(te
          ? ((idx === 0 ? "వ్యాప్తిని ఆపి మొత్తం పంటను కాపాడుకోండి: " : "ఇది కూడా చేయండి: ") + (item.nameTe || item.nameEn))
          : ((idx === 0 ? "Stop the spread & save the whole crop: " : "Also do this: ") + item.nameEn)) + '</h3>' +
        '<ul>' + steps.map(function (s) { return "<li>" + escapeHtml(s) + "</li>"; }).join("") + '</ul>' +
        '</div>';
    });
  } else if (spread.uncertain) {
    html += '<div class="prevention-box">' +
      '<h3>' + escapeHtml(te ? "మంచి ఫోటో ఎలా తీయాలి" : "How to Take a Good Photo") + '</h3>' +
      '<ul>' + PHOTO_TIPS.map(function (s) { return '<li>' + escapeHtml(te ? s.te : s.en) + '</li>'; }).join('') + '</ul>' +
      '</div>';
  } else {
    const kb = DISEASE_KB["Healthy"];
    const steps = te ? kb.stepsTe : kb.stepsEn;
    html += '<div class="prevention-box">' +
      '<h3>' + escapeHtml(te ? "ఆరోగ్యకరమైన పంటను అలాగే ఉంచండి:" : "Keep Your Crop Healthy:") + '</h3>' +
      '<ul>' + steps.map(function (s) { return "<li>" + escapeHtml(s) + "</li>"; }).join("") + '</ul>' +
      '</div>';
  }

  html += "<p class='note'>" + escapeHtml(te
    ? "గమనిక: ఫోటో పరీక్ష వేగవంతమైన ప్రాథమిక సూచన మాత్రమే. పురుగుమందులు పిచికారీ చేసే ముందు మీ సమీప RBK / వ్యవసాయ అధికారితో నిర్ధారించండి."
    : "Note: Photo scan is a fast first guide. Confirm dosage with your local agri officer / RBK before chemical spraying.") + "</p>";

  diseaseResult.innerHTML = html;
}

/* ---------- 6. AI FARMING & MARKET CHATBOT ---------- */

const chatLog = document.getElementById("chatLog");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

function addMsg(text, who) {
  const div = document.createElement("div");
  div.className = "msg " + who;
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function findMarketReply(q) {
  const lower = q.toLowerCase();
  const matchedCrop = PRICES.filter(function (r) {
    const cWords = r.crop.toLowerCase().replace(/[()]/g, "").split(/\s+/);
    return cWords.some(function (w) { return w.length >= 3 && lower.includes(w); });
  });
  const matchedCity = PRICES.filter(function (r) {
    return lower.includes(r.market.toLowerCase().split(" ")[0]);
  });

  let rows = [];
  if (matchedCrop.length && matchedCity.length) {
    rows = matchedCrop.filter(function (r) {
      return lower.includes(r.market.toLowerCase().split(" ")[0]);
    });
    if (!rows.length) rows = matchedCrop;
  } else if (matchedCrop.length) {
    rows = matchedCrop;
  } else if (matchedCity.length) {
    rows = matchedCity;
  } else {
    rows = PRICES.filter(function (r) { return r.market.toLowerCase().includes("vijayawada"); });
  }

  const topRows = rows.slice(0, 4);
  if (!topRows.length) return null;

  const lines = topRows.map(function (r) {
    const tr = r.trend === "up" ? (currentLang === "te" ? "పెరుగుతోంది" : "Rising") : (currentLang === "te" ? "తగ్గుతోంది" : "Falling");
    return "• " + r.crop + " (" + r.market + "): ₹" + r.price.toLocaleString("en-IN") + "/quintal [" + tr + "]";
  });
  const header = currentLang === "te"
    ? (priceSourceLive ? "లైవ్ Agmarknet ధరలు:" : "ప్రస్తుత మార్కెట్ ధరలు:")
    : (priceSourceLive ? "Live Agmarknet prices:" : "Current market rates:");
  return header + "\n" + lines.join("\n");
}

function botReplyLocal(q) {
  q = q.toLowerCase().trim();
  const selectedCrop = document.getElementById("cropSelect").value;
  const selectedSoil = document.getElementById("soilSelect").value;
  const cropMatch = q.match(/\b(rice|paddy|chilli|mirchi|tomato|cotton|groundnut|maize|sugarcane|wheat)\b/);
  const soilMatch = q.match(/\b(sandy|loam|clay|black|red)\b/);

  let targetCrop = selectedCrop;
  if (cropMatch) {
    const c = cropMatch[1];
    targetCrop = c === "paddy" ? "rice" : c === "mirchi" ? "chilli" : c;
  }
  const targetSoil = soilMatch ? soilMatch[1] : selectedSoil;
  const a = getAdviceFor(targetCrop, targetSoil);
  const w = currentWeather;

  if (/^(hello|hi|hey|namaste)\b/.test(q) || (/\b(hello|hi|hey|namaste)\b/.test(q) && q.length < 22)) {
    return t("welcomeBot");
  }
  if (/(thank|thanks|\bok\b|great|helpful|ధన్యవాదాలు)/.test(q)) {
    return currentLang === "te"
      ? "ధన్యవాదాలు! మీ పంటకు శుభం కలుగుగాక. ఇంకేమైనా సందేహాలు ఉంటే అడగండి."
      : "You're welcome! Happy farming. Ask anytime if you need more help.";
  }
  if (/(help|what can you do|options|commands|సహాయం)/.test(q)) {
    return currentLang === "te"
      ? "నన్ను ఇవి అడగవచ్చు:\n• ఈరోజు నీరు పెట్టాలా?\n• విజయవాడలో టమాటా/వరి ధర ఎంత?\n• ఆకు రోగం పంటంతా వ్యాపించకుండా ఎలా ఆపాలి?\n• నా మట్టికి నీరు అవసరమా?\n• రేపు వర్షం పడుతుందా?"
      : "You can ask me:\n• Should I water today?\n• Tomato or rice price in Vijayawada?\n• How to stop leaf disease from spreading?\n• Does my soil need water?\n• Will it rain tomorrow?\n• How much water does rice/chilli need?";
  }
  // Market price questions
  if (/(price|rate|sell|market|mandi|vijayawada|guntur|kurnool|ధర|మార్కెట్|విజయవాడ)/.test(q) && !/(weather|rain|temp|వాతావరణం|వర్షం)/.test(q)) {
    return findMarketReply(q) || (currentLang === "te" ? "మార్కెట్ ధరల పట్టికను క్రింద చూడండి." : "Check the Market Prices table below for Vijayawada and other mandis.");
  }
  // Leaf disease & spread prevention questions
  if (/(disease|leaf|spot|blight|pest|fungus|spread|kill|stop|ఆకు|రోగం|తెగులు|వ్యాపి)/.test(q)) {
    return currentLang === "te"
      ? "ఆకు రోగం మొత్తం పంటకు వ్యాపించకుండా చేయవలసినవి:\n1. రోగం సోకిన ఆకులను వెంటనే తుంచి పొలం బయట నాశనం చేయండి.\n2. ఆకులపై నీరు చిమ్మకుండా వేరు వద్ద మాత్రమే నీరు పెట్టండి.\n3. వేప నూనె లేదా RBK వ్యవసాయ అధికారి సూచించిన మందు పిచికారీ చేయండి.\nపైనున్న 'ఆకు రోగం' విభాగంలో ఫోటో అప్‌లోడ్ చేస్తే పూర్తి ప్లాన్ ఇస్తాము!"
      : "To stop leaf disease from killing your whole crop:\n1. Pluck and destroy infected leaves away from the field immediately.\n2. Stop overhead watering so spores don't splash to healthy plants.\n3. Spray neem oil or consult your local RBK/agri officer for targeted fungicide.\nUpload a leaf photo in the Leaf Disease section above for an exact crop-saving plan!";
  }
  // Soil photo water check questions
  if (/(my soil|does.*soil|soil need|మట్టి|నేల)/.test(q) && !/(how much|quantity|mm\b)/.test(q)) {
    if (lastSoilAnalysis && !lastSoilAnalysis.geminiText) {
      return currentLang === "te"
        ? "మీ చివరి మట్టి ఫోటోలో సుమారు " + lastSoilAnalysis.moisture + "% తేమ గుర్తించబడింది. పూర్తి వివరాలను పైన మట్టి పరీక్ష కార్డులో చూడండి."
        : "Your last soil photo showed ~" + lastSoilAnalysis.moisture + "% estimated moisture. Check the Soil Water Check card above for the full verdict, or upload a fresh soil photo!";
    }
    return currentLang === "te"
      ? "పైనున్న 'మట్టి ఫోటో నీటి పరీక్ష' విభాగంలో మట్టి ఫోటో అప్‌లోడ్ చేయండి. ఇసుక నేల త్వరగా ఆరుతుంది (1.2×), నల్లరేగడి/బంకమట్టి తేమను ఎక్కువసేపు నిల్వ ఉంచుతాయి (0.85×)."
      : "Upload a close-up soil photo in the Soil Photo Water Check section above! Sandy soil drains fast (1.2× water), while clay/black soil holds water longer (0.82–0.85×).";
  }
  // Water quantity
  if (/(how much|quantity|litre|liter|amount|\bmm\b|need|ఎంత నీరు)/.test(q)) {
    if (!a) {
      return currentLang === "te"
        ? targetCrop + " పంటకు సగటున రోజుకు " + CROP_WATER[targetCrop] + " mm నీరు అవసరం. వాతావరణం లోడ్ చేస్తే ఖచ్చితమైన లెక్క ఇస్తాను."
        : "On average, " + targetCrop + " needs about " + CROP_WATER[targetCrop] + " mm/day. Load weather above for today's exact calculation.";
    }
    return currentLang === "te"
      ? a.crop + " (" + a.soil + " నేల) కోసం నేడు సుమారు " + a.need + " mm నీరు అవసరం. వర్షం తర్వాత " + a.net.toFixed(1) + " mm ఇవ్వండి."
      : "For " + a.crop + " on " + a.soil + " soil, the crop needs about " + a.need + " mm today (base " + CROP_WATER[a.crop] + " mm/day). After expected rain, give about " + a.net.toFixed(1) + " mm (1 mm = 1 L/sq.m).";
  }
  if (/(best time|when|morning|evening|sunset|సమయం|ఎప్పుడు)/.test(q)) {
    return a ? a.timing : (currentLang === "te" ? "ఉదయం లేదా సూర్యాస్తమయం తర్వాత నీరు పెట్టడం ఉత్తమం." : "Early morning or after sunset is best to reduce evaporation.");
  }
  if (/(save|waste|drip|mulch|reduce|ఆదా)/.test(q)) {
    return currentLang === "te"
      ? "నీటిని ఆదా చేసే మార్గాలు:\n• డ్రిప్ లేదా స్ప్రింక్లర్ వాడండి\n• మల్చింగ్ ద్వారా తేమ కాపాడండి\n• ఉదయం లేదా సాయంత్రం మాత్రమే నీరు పెట్టండి\n• వర్షం సూచన ఉన్నప్పుడు నీరు ఆపండి"
      : "Ways to save water:\n• Use drip or sprinkler irrigation instead of flooding\n• Apply crop mulch to retain soil moisture\n• Water early morning or evening\n• Skip irrigation before rain";
  }
  if (/(tomorrow|forecast|రేపు)/.test(q)) {
    if (!w) return t("needWeatherAdvice");
    return currentLang === "te"
      ? w.place + " లో రేపు వర్షపాతం అంచనా: " + w.rainTomorrow + " mm."
      : "Tomorrow's rain forecast for " + w.place + ": " + w.rainTomorrow + " mm expected.";
  }
  if (/(weather|temp|temperature|rain|humid|wind|వాతావరణం|వర్షం|ఎండ)/.test(q) && !/(should i water|irrigat|నీరు పెట్టాలా)/.test(q)) {
    if (!w) return t("needWeatherAdvice");
    return currentLang === "te"
      ? w.place + ": " + w.temp + "°C (గరిష్ఠం " + w.maxTemp + "°C), తేమ " + w.humidity + "%, వర్షం అవకాశం " + w.rainChance + "% (" + w.rainToday + " mm నేడు)."
      : w.place + ": " + w.temp + "°C (max " + w.maxTemp + "°C), humidity " + w.humidity + "%, wind " + w.wind + " km/h, rain chance " + w.rainChance + "% (" + w.rainToday + " mm today).";
  }
  if (/(today|now|should i water|water|irrigat|నీరు|ఈరోజు)/.test(q)) {
    if (!a) return t("needWeatherAdvice");
    return a.text + " " + a.timing;
  }
  return currentLang === "te"
    ? "నేను వాతావరణం, మట్టి నీటి అవసరం, ఆకు రోగ నివారణ, మరియు విజయవాడ మార్కెట్ ధరల గురించి సహాయం చేయగలను."
    : "I can help with: Andhra Pradesh weather, irrigation timing & quantity, soil water checks, leaf disease prevention, and Vijayawada market prices.";
}

async function handleChatQuery(q) {
  addMsg(q, "user");
  const key = getGeminiKey();
  if (key) {
    try {
      const wCtx = currentWeather ? (currentWeather.place + " " + currentWeather.temp + "C, humidity " + currentWeather.humidity + "%, rain today " + currentWeather.rainToday + "mm, tomorrow " + currentWeather.rainTomorrow + "mm") : "no weather";
      const vjaRates = PRICES.filter(function (p) { return p.market === "Vijayawada"; }).map(function (p) { return p.crop + ": ₹" + p.price; }).join(", ");
      const langHint = currentLang === "te" ? "Reply in simple, natural Telugu." : "Reply in clear simple English.";
      const prompt = "You are AgriShield AI, a helpful farming assistant for Andhra Pradesh farmers. Context — Weather: " + wCtx + "; Selected crop: " + document.getElementById("cropSelect").value + "; Selected soil: " + document.getElementById("soilSelect").value + "; Vijayawada prices (₹/quintal): " + vjaRates + ". Farmer asks: " + q + ". " + langHint;
      const aiReply = await callGeminiInteraction(prompt, null);
      if (aiReply) {
        addMsg(aiReply, "bot");
        return;
      }
    } catch (err) {
      // Fall back cleanly to local smart assistant
    }
  }
  setTimeout(function () { addMsg(botReplyLocal(q), "bot"); }, 200);
}

chatForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const q = chatInput.value.trim();
  if (!q) return;
  chatInput.value = "";
  handleChatQuery(q);
});

document.querySelectorAll(".chat-chip").forEach(function (c) {
  c.addEventListener("click", function () {
    handleChatQuery(c.textContent);
  });
});

/* ---------- 7. MARKET PRICES (VIJAYAWADA & OTHER MANDIS) ---------- */

const priceBody = document.getElementById("priceBody");
const priceSearch = document.getElementById("priceSearch");
const sortBtn = document.getElementById("sortBtn");
const refreshPricesBtn = document.getElementById("refreshPricesBtn");
const priceSourceBadge = document.getElementById("priceSourceBadge");
const priceNote = document.getElementById("priceNote");
const vijayawadaSpotlight = document.getElementById("vijayawadaSpotlight");

let sortDesc = true;
let activeRegion = "all";

function renderSpotlight() {
  const vjaRows = PRICES.filter(function (r) {
    return r.market.toLowerCase().includes("vijayawada");
  }).slice(0, 4);

  if (!vjaRows.length) {
    vijayawadaSpotlight.innerHTML = "";
    return;
  }
  vijayawadaSpotlight.innerHTML = vjaRows.map(function (r) {
    return '<div class="spot-card">' +
      '<div class="spot-city">' + escapeHtml(r.market) + '</div>' +
      '<div class="spot-crop">' + escapeHtml(r.crop) + '</div>' +
      '<div class="spot-price">₹' + r.price.toLocaleString("en-IN") + '/q</div>' +
      '</div>';
  }).join("");
}

function renderPrices() {
  renderSpotlight();
  priceSourceBadge.textContent = priceSourceLive ? t("priceBadgeLive") : t("priceBadgeRef");
  const q = priceSearch.value.trim().toLowerCase();
  const rows = PRICES.filter(function (r) {
    const matchesSearch = !q ||
      r.crop.toLowerCase().includes(q) ||
      r.market.toLowerCase().includes(q) ||
      (r.state && r.state.toLowerCase().includes(q));
    if (!matchesSearch) return false;
    if (activeRegion === "ap") return r.state === "Andhra Pradesh";
    if (activeRegion === "vijayawada") return r.market.toLowerCase().includes("vijayawada");
    return true;
  });

  rows.sort(function (a, b) { return sortDesc ? b.price - a.price : a.price - b.price; });

  priceBody.innerHTML = rows.map(function (r) {
    const marketLabel = r.state ? (r.market + " (" + r.state + ")") : r.market;
    const trendClass = r.trend === "up" ? "up" : r.trend === "down" ? "down" : r.trend === "flat" ? "flat" : "new";
    const trendText = r.trend === "up" ? t("rising") : r.trend === "down" ? t("falling") : r.trend === "flat" ? t("steady") : t("newTrend");
    return "<tr><td>" + escapeHtml(r.crop) + "</td><td>" + escapeHtml(marketLabel) + "</td><td>₹" +
      r.price.toLocaleString("en-IN") + '</td><td class="' + trendClass + '">' +
      escapeHtml(trendText) + "</td></tr>";
  }).join("") || '<tr><td colspan="4">' + escapeHtml(t("noPriceMatch")) + "</td></tr>";

  sortBtn.textContent = sortDesc ? t("sortDesc") : t("sortAsc");
}

// Saved prices from the last sync, used to judge today's trend. The first sync of a day sets the baseline.
function getPriceSnapshot() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_PRICE_SNAP) || "null");
    if (s && s.map && typeof s.map === "object") {
      const today = new Date().toISOString().slice(0, 10);
      if (s.date === today && s.baseline && typeof s.baseline === "object") return s.baseline;
      return s.map;
    }
  } catch (e) { /* bad saved data */ }
  return null;
}
function savePriceSnapshot(baseline) {
  const today = new Date().toISOString().slice(0, 10);
  const map = {};
  PRICES.forEach(function (r) { if (r.price > 0) map[r.crop + "|" + r.market] = r.price; });
  try { localStorage.setItem(STORAGE_PRICE_SNAP, JSON.stringify({ date: today, baseline: baseline || map, map: map })); } catch (e) { /* storage full */ }
}

async function syncLiveMandiPrices() {
  const key = getAgmarkKey();
  if (!key) {
    priceSourceLive = false;
    PRICES = DEFAULT_PRICES.slice();
    priceSourceBadge.textContent = t("priceBadgeRef");
    priceSourceBadge.classList.remove("live");
    priceNote.textContent = t("priceNoteDefault");
    renderPrices();
    return;
  }

  refreshPricesBtn.disabled = true;
  try {
    const url = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=" +
      encodeURIComponent(key) + "&format=json&limit=40&filters%5Bstate%5D=Andhra%20Pradesh";
    const res = await fetch(url);
    if (!res.ok) throw new Error("Agmarknet API failed");
    const json = await res.json();
    if (!json.records || !json.records.length) throw new Error("No records");

    const baseline = getPriceSnapshot();
    const liveRows = json.records.map(function (rec) {
      const modal = Number(rec.modal_price) || 0;
      const crop = rec.commodity || "Crop";
      const market = rec.market || rec.district || "Andhra Pradesh";
      const oldPrice = baseline ? baseline[crop + "|" + market] : undefined;
      // Trend needs an older saved rate. With no saved rate yet, say "New" instead of a fake direction.
      const trend = typeof oldPrice !== "number" || !isFinite(oldPrice) ? "new"
        : modal > oldPrice ? "up" : modal < oldPrice ? "down" : "flat";
      return {
        crop: crop,
        market: market,
        state: rec.state || "Andhra Pradesh",
        price: modal,
        trend: trend
      };
    }).filter(function (r) { return r.price > 0; });

    if (liveRows.length) {
      PRICES = liveRows.concat(DEFAULT_PRICES.filter(function (d) { return d.state !== "Andhra Pradesh"; }));
      priceSourceLive = true;
      priceSourceBadge.textContent = t("priceBadgeLive");
      priceSourceBadge.classList.add("live");
      const loc = currentLang === "te" ? "te-IN" : "en-IN";
      const when = new Date().toLocaleString(loc, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      priceNote.textContent = t("priceNoteLive").replace("{time}", when);
      savePriceSnapshot(baseline);
    }
  } catch (e) {
    priceSourceLive = false;
    priceSourceBadge.textContent = t("priceBadgeRef");
    priceSourceBadge.classList.remove("live");
    priceNote.textContent = t("priceNoteFailed");
  } finally {
    refreshPricesBtn.disabled = false;
    renderPrices();
  }
}

priceSearch.addEventListener("input", renderPrices);
sortBtn.addEventListener("click", function () {
  sortDesc = !sortDesc;
  renderPrices();
});
refreshPricesBtn.addEventListener("click", syncLiveMandiPrices);

document.querySelectorAll(".region-chip").forEach(function (btn) {
  btn.addEventListener("click", function () {
    document.querySelectorAll(".region-chip").forEach(function (b) { b.classList.remove("active"); });
    btn.classList.add("active");
    activeRegion = btn.dataset.region;
    renderPrices();
  });
});

/* ---------- 8. BILINGUAL I18N & SETTINGS ---------- */

function applyLanguage(lang) {
  currentLang = lang === "te" ? "te" : "en";
  localStorage.setItem(STORAGE_LANG, currentLang);
  document.documentElement.lang = currentLang;

  document.getElementById("langEnBtn").classList.toggle("active", currentLang === "en");
  document.getElementById("langTeBtn").classList.toggle("active", currentLang === "te");

  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    const key = el.getAttribute("data-i18n");
    if (I18N[currentLang][key]) el.textContent = I18N[currentLang][key];
  });

  document.getElementById("cityInput").placeholder = t("cityPlaceholder");
  document.getElementById("chatInput").placeholder = t("chatPlaceholder");
  document.getElementById("priceSearch").placeholder = t("pricePlaceholder");
  document.getElementById("cityInput").setAttribute("aria-label", t("ariaCity"));
  document.getElementById("chatInput").setAttribute("aria-label", t("ariaChat"));
  document.getElementById("priceSearch").setAttribute("aria-label", t("ariaPrices"));

  // Translate crop & soil dropdown options while preserving selected values
  const cropMap = currentLang === "te" ? CROP_LABELS_TE : CROP_LABELS_EN;
  Array.from(document.getElementById("cropSelect").options).forEach(function (opt) {
    if (cropMap[opt.value]) opt.textContent = cropMap[opt.value];
  });
  const soilMap = currentLang === "te" ? SOIL_LABELS_TE : SOIL_LABELS_EN;
  Array.from(document.getElementById("soilSelect").options).forEach(function (opt) {
    if (soilMap[opt.value]) opt.textContent = soilMap[opt.value];
  });

  // Translate chat chips
  document.querySelectorAll(".chat-chip").forEach(function (chip) {
    const key = chip.getAttribute("data-chip");
    if (I18N[currentLang].chips[key]) chip.textContent = I18N[currentLang].chips[key];
  });

  if (currentWeather) renderWeather();
  renderAdvice();
  renderPrices();
  if (lastSoilAnalysis) renderSoilResult(lastSoilAnalysis);
  if (lastLeafAnalysis) renderDisease();
  loadModel();
}

document.getElementById("langEnBtn").addEventListener("click", function () {
  applyLanguage("en");
  addMsg(t("welcomeBot"), "bot");
});
document.getElementById("langTeBtn").addEventListener("click", function () {
  applyLanguage("te");
  addMsg(t("welcomeBot"), "bot");
});

// Settings drawer
const settingsPanel = document.getElementById("settingsPanel");
const geminiKeyInput = document.getElementById("geminiKeyInput");
const agmarkKeyInput = document.getElementById("agmarkKeyInput");
const settingsStatus = document.getElementById("settingsStatus");

geminiKeyInput.value = getGeminiKey();
agmarkKeyInput.value = getAgmarkKey();

document.getElementById("settingsBtn").addEventListener("click", function () {
  settingsPanel.classList.toggle("hidden");
});
document.getElementById("closeSettingsBtn").addEventListener("click", function () {
  settingsPanel.classList.add("hidden");
});
document.getElementById("saveKeysBtn").addEventListener("click", function () {
  localStorage.setItem(STORAGE_GEMINI_KEY, geminiKeyInput.value.trim());
  localStorage.setItem(STORAGE_AGMARK_KEY, agmarkKeyInput.value.trim());
  settingsStatus.textContent = currentLang === "te" ? "కీలు సేవ్ అయ్యాయి!" : "Keys saved in your browser!";
  loadModel();
  syncLiveMandiPrices();
});
document.getElementById("clearKeysBtn").addEventListener("click", function () {
  localStorage.removeItem(STORAGE_GEMINI_KEY);
  localStorage.removeItem(STORAGE_AGMARK_KEY);
  geminiKeyInput.value = "";
  agmarkKeyInput.value = "";
  settingsStatus.textContent = currentLang === "te" ? "కీలు తొలగించబడ్డాయి." : "Keys cleared.";
  loadModel();
  syncLiveMandiPrices();
});

/* ---------- 9. INIT ---------- */

cityBtn.addEventListener("click", function () {
  fetchWeatherByCity(document.getElementById("cityInput").value.trim());
});
document.getElementById("cityInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") fetchWeatherByCity(e.target.value.trim());
});
document.querySelectorAll(".ap-chip").forEach(function (chip) {
  chip.addEventListener("click", function () {
    const city = chip.dataset.city;
    document.getElementById("cityInput").value = city;
    fetchWeatherByCity(city);
  });
});
gpsBtn.addEventListener("click", function () {
  if (!navigator.geolocation) { weatherBox.textContent = t("gpsUnsupported"); return; }
  setWeatherLoading(true);
  weatherBox.textContent = t("findingLocation");
  navigator.geolocation.getCurrentPosition(
    function (pos) { fetchWeather(pos.coords.latitude, pos.coords.longitude, t("yourLocation")); },
    function (err) {
      setWeatherLoading(false);
      weatherBox.textContent = err && err.code === 1 ? t("gpsDenied") : t("gpsFailed");
    },
    { timeout: 10000 }
  );
});
document.getElementById("cropSelect").addEventListener("change", function () {
  renderAdvice();
  if (lastSoilAnalysis) renderSoilResult(lastSoilAnalysis);
});
document.getElementById("soilSelect").addEventListener("change", function () {
  renderAdvice();
  if (lastSoilAnalysis) renderSoilResult(lastSoilAnalysis);
});

applyLanguage(currentLang);
addMsg(t("welcomeBot"), "bot");
syncLiveMandiPrices();
fetchWeatherByCity(document.getElementById("cityInput").value.trim());
