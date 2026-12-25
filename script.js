const emergencyTerms = [
  "chest pain",
  "trouble breathing",
  "shortness of breath",
  "stroke",
  "suicide",
  "severe bleeding",
  "fainting",
  "confusion",
  "face droop",
  "slurred speech",
  "arm weakness",
  "sudden numbness",
  "sudden severe headache",
  "difficulty breathing",
  "difficulty swallowing",
  "swelling of the face",
  "swelling of the tongue",
  "hives",
  "anaphylaxis",
  "wheezing",
  "coughing blood",
  "coughing up blood",
  "severe abdominal pain",
  "right lower abdomen",
  "stiff neck",
  "rash that does not fade",
  "fever and confusion",
  "blue lips",
  "seizure",
  "loss of consciousness",
  "severe dehydration",
  "blood in vomit",
  "black stool",
  "overdose",
  "poison",
  "carbon monoxide",
  "head injury",
  "severe burn",
  "electric shock",
  "near drowning",
  "paralysis",
  "weakness on one side",
  "vaginal bleeding",
  "shoulder pain",
  "high fever",
  "heat stroke",
  "hypothermia",
  "unconscious",
  "cannot wake",
  "severe allergic reaction",
  "bloody diarrhea",
  "severe testicular pain",
  "eye injury",
  "chemical exposure",
  "neck injury",
  "spinal injury",
  "snake bite",
  "animal bite",
  "severe headache",
  "stiff neck",
  "no urine",
  "severe weakness",
];

const emergencyGuidanceRules = [
  {
    label: "Possible stroke",
    terms: ["face droop", "slurred speech", "arm weakness", "weakness on one side", "sudden numbness", "paralysis"],
    action: "Call emergency services now. Note the time symptoms started and do not drive the person yourself.",
  },
  {
    label: "Possible heart or lung emergency",
    terms: ["chest pain", "chest pressure", "shortness of breath", "coughing up blood", "blue lips"],
    action: "Call emergency services now, especially with chest pressure, breathing trouble, sweating, dizziness, or blue lips.",
  },
  {
    label: "Severe allergic reaction",
    terms: ["anaphylaxis", "hives", "swelling of the tongue", "swelling of the face", "difficulty breathing", "difficulty swallowing"],
    action: "Call emergency services now. Use prescribed epinephrine if available and do not delay care.",
  },
  {
    label: "Possible serious infection",
    terms: ["fever and confusion", "stiff neck", "rash that does not fade", "high fever", "severe weakness"],
    action: "Seek emergency medical care now. Infection with confusion, stiff neck, severe weakness, or non-fading rash can be dangerous.",
  },
  {
    label: "Severe injury or bleeding",
    terms: ["severe bleeding", "blood in vomit", "black stool", "head injury", "neck injury", "spinal injury", "severe burn", "electric shock"],
    action: "Seek emergency care now. Do not delay for routine advice, food guidance, or insurance comparison.",
  },
  {
    label: "Poisoning or overdose",
    terms: ["overdose", "poison", "carbon monoxide", "chemical exposure"],
    action: "Call emergency services or Poison Control now. Do not wait for symptoms to get worse.",
  },
  {
    label: "Pregnancy emergency signs",
    terms: ["vaginal bleeding", "shoulder pain", "fainting"],
    action: "Seek emergency care now if pregnancy is possible, especially with severe pain, fainting, shoulder pain, or bleeding.",
  },
  {
    label: "Heat, cold, or water emergency",
    terms: ["heat stroke", "hypothermia", "near drowning", "loss of consciousness", "unconscious", "cannot wake"],
    action: "Call emergency services now. Move to safety and begin basic first aid only if it is safe.",
  },
];

const conditionRules = [
  {
    terms: ["blood pressure", "hypertension", "heart", "cholesterol"],
    label: "Heart and blood pressure support",
    actions: [
      "Track blood pressure readings and bring them to a licensed clinician.",
      "Ask a pharmacist or doctor before changing any medication schedule.",
      "Prioritize a lower-sodium diet, regular walking, sleep consistency, and hydration.",
    ],
  },
  {
    terms: ["diabetes", "sugar", "glucose", "a1c"],
    label: "Blood sugar support",
    actions: [
      "Log meals, glucose readings, energy, and medication timing.",
      "Use nutrition planning with fiber-rich carbs, lean protein, and consistent meal timing.",
      "Schedule a primary care or endocrinology visit if readings are repeatedly high or low.",
    ],
  },
  {
    terms: ["anxiety", "stress", "depression", "sleep", "insomnia"],
    label: "Mental health and sleep support",
    actions: [
      "Create a simple sleep routine with a consistent wake time.",
      "Consider therapy, counseling, or a primary care visit for ongoing anxiety or sleep symptoms.",
      "Use urgent crisis resources immediately for self-harm thoughts.",
    ],
  },
  {
    terms: ["weight", "diet", "nutrition", "obesity", "meal"],
    label: "Nutrition and weight support",
    actions: [
      "Build meals around vegetables, protein, whole grains, and healthy fats.",
      "Set one weekly habit target instead of changing everything at once.",
      "Use a dietitian review for food allergies, chronic disease, or medication interactions.",
    ],
  },
  {
    terms: ["insurance", "doctor", "nearby", "clinic", "appointment", "primary care"],
    label: "Care navigation support",
    actions: [
      "Compare insurance network, deductible, medication coverage, and nearby clinic options.",
      "Search for primary care or urgent care near the patient's location.",
      "Avoid inventing a medical condition when the patient only asks for care navigation.",
    ],
  },
];

// Plan codes are stable; names and prices follow the public pricing (Free, $7, $12).
const planDetails = {
  basic: {
    name: "Free",
    summary: "Explain any report, take a doctor brief, keep a health record.",
  },
  plus: {
    name: "Plus",
    summary: "Personal plans, reminders and trends over the years. $7 a month.",
  },
  premium: {
    name: "Family",
    summary: "Everything in Plus for up to 5 people, shared with caregivers. $12 a month.",
  },
};

let diseaseCarePlans = [];
let lastGeneratedPlan = null;
let backendPatientId = localStorage.getItem("carewiseBackendPatientId") || "";
let backendAvailable = false;
let authToken = localStorage.getItem("carewiseAuthToken") || "";
let ydExportCache = null; // Your data: cached account export, cleared on sign-out
let careTeamLoadedFor = ""; // Care team: the sign-in it was last loaded for
let careTeamPatientId = "";
let refreshToken = localStorage.getItem("carewiseRefreshToken") || "";
let authEmail = localStorage.getItem("carewiseAuthEmail") || "";
let authRole = localStorage.getItem("carewiseAuthRole") || document.querySelector?.("#auth-role")?.value || "patient";
let emailVerified = localStorage.getItem("carewiseEmailVerified") === "true";
// True when the server says this staff account must turn on two-step sign-in before staff tools work.
let staffTwoFactorNeeded = false;
let latestReportId = localStorage.getItem("carewiseLatestReportId") || "";
let latestCheckoutUrl = localStorage.getItem("carewiseCheckoutUrl") || "";
let latestReportQuestionPack = "";
let latestReportSummaryPack = "";
let latestReportAnalysis = null;
let latestResultView = null;
let latestReportPerson = "Me";
const REPORT_LANGUAGES = { en: "English", es: "Español" };
let reportLanguage = REPORT_LANGUAGES[localStorage.getItem("carewiseReportLanguage")] ? localStorage.getItem("carewiseReportLanguage") : "en";
// Reads any lab row ("Test  value  unit  reference range  flag") and compares it
// with the range and flags the lab itself printed, so it works for tests whose
// normal range depends on the lab, age or sex. Plain-language glossary for
// common tests in English and draft Spanish. Education only.
// Generated from carewise-mobile-app/src/labPanel.ts; keep the two identical.
// Tests handled by the main report reader (LDL, total cholesterol, triglycerides,
// A1C, vitamin D, blood pressure) are deliberately not listed here.
const LAB_TESTS = [
    { key: "wbc", name: "White blood cells", es: "Glóbulos blancos", aliases: ["white blood cell count", "white blood cells", "white cell count", "wbc", "leukocytes", "leucocytes", "total leucocyte count", "total leukocyte count", "leucocyte count", "leukocyte count"], what: "Cells that fight infection.", whatEs: "Células que combaten las infecciones." },
    { key: "rbc", name: "Red blood cells", es: "Glóbulos rojos", aliases: ["red blood cell count", "red blood cells", "red cell count", "rbc", "erythrocytes"], what: "Cells that carry oxygen around the body.", whatEs: "Células que llevan oxígeno por el cuerpo." },
    { key: "hemoglobin", name: "Hemoglobin", es: "Hemoglobina", aliases: ["hemoglobin(?![\\s(]*(?:hb)?a1c)", "haemoglobin(?![\\s(]*(?:hb)?a1c)", "hgb", "hb(?!a1c)"], what: "The protein in red blood cells that carries oxygen; low levels can mean anemia.", whatEs: "La proteína de los glóbulos rojos que lleva oxígeno; si está baja puede indicar anemia." },
    { key: "hematocrit", name: "Hematocrit", es: "Hematocrito", aliases: ["hematocrit", "haematocrit", "hct", "packed cell volume"], what: "The share of your blood made up of red blood cells.", whatEs: "La parte de la sangre formada por glóbulos rojos." },
    { key: "mcv", name: "MCV (red cell size)", es: "VCM (tamaño de glóbulos rojos)", aliases: ["mean corpuscular volume", "mean cell volume", "mcv"], what: "The average size of your red blood cells.", whatEs: "El tamaño promedio de los glóbulos rojos." },
    { key: "mch", name: "MCH", es: "HCM", aliases: ["mean corpuscular hemoglobin(?! concentration)", "mean cell ha?emoglobin(?! concentration)", "mch(?!c)"], what: "The average amount of hemoglobin in each red blood cell.", whatEs: "La cantidad promedio de hemoglobina en cada glóbulo rojo." },
    { key: "mchc", name: "MCHC", es: "CHCM", aliases: ["mean corpuscular hemoglobin concentration", "mean cell ha?emoglobin concentration", "mchc"], what: "How concentrated the hemoglobin is inside red blood cells.", whatEs: "Qué tan concentrada está la hemoglobina dentro de los glóbulos rojos." },
    { key: "rdw", name: "RDW (red cell size variation)", es: "ADE (variación de tamaño)", aliases: ["red cell distribution width", "red cell distribution", "rdw"], what: "How much your red blood cells vary in size.", whatEs: "Cuánto varía el tamaño de los glóbulos rojos." },
    { key: "platelets", name: "Platelets", es: "Plaquetas", aliases: ["platelet count", "platelets", "plt", "thrombocytes"], what: "Cell pieces that help your blood clot.", whatEs: "Fragmentos de células que ayudan a coagular la sangre." },
    { key: "neutrophils", name: "Neutrophils", es: "Neutrófilos", aliases: ["neutrophils", "neutrophil"], what: "The most common white blood cell; they fight bacteria.", whatEs: "El glóbulo blanco más común; combate bacterias." },
    { key: "lymphocytes", name: "Lymphocytes", es: "Linfocitos", aliases: ["lymphocytes", "lymphs"], what: "White blood cells that fight viruses and make antibodies.", whatEs: "Glóbulos blancos que combaten virus y producen anticuerpos." },
    { key: "monocytes", name: "Monocytes", es: "Monocitos", aliases: ["monocytes"], what: "White blood cells that clean up germs and damaged cells.", whatEs: "Glóbulos blancos que limpian gérmenes y células dañadas." },
    { key: "eosinophils", name: "Eosinophils", es: "Eosinófilos", aliases: ["eosinophils", "eos"], what: "White blood cells involved in allergies and parasites.", whatEs: "Glóbulos blancos relacionados con alergias y parásitos." },
    { key: "basophils", name: "Basophils", es: "Basófilos", aliases: ["basophils", "basos"], what: "A rare white blood cell involved in allergic reactions.", whatEs: "Un glóbulo blanco poco común relacionado con reacciones alérgicas." },
    { key: "glucose", name: "Glucose (blood sugar)", es: "Glucosa (azúcar en sangre)", aliases: ["fasting blood sugar", "fasting blood glucose", "fasting sugar", "fasting glucose", "glucose", "blood sugar", "fbs", "random blood sugar", "rbs", "sugar"], what: "The sugar level in your blood when the sample was taken.", whatEs: "El nivel de azúcar en la sangre cuando se tomó la muestra." },
    { key: "bun", name: "BUN (urea nitrogen)", es: "BUN (nitrógeno ureico)", aliases: ["blood urea nitrogen", "urea nitrogen", "bun", "urea"], what: "A waste product the kidneys remove; used to check kidney function.", whatEs: "Un desecho que eliminan los riñones; ayuda a revisar su función." },
    { key: "creatinine", name: "Creatinine", es: "Creatinina", aliases: ["creatinine"], what: "A muscle waste product the kidneys remove; used to check kidney function.", whatEs: "Un desecho de los músculos que eliminan los riñones; ayuda a revisar su función." },
    { key: "egfr", name: "eGFR (kidney filtering)", es: "TFGe (filtración renal)", aliases: ["estimated gfr", "egfr", "gfr"], what: "An estimate of how well your kidneys filter blood.", whatEs: "Una estimación de qué tan bien filtran la sangre los riñones." },
    { key: "sodium", name: "Sodium", es: "Sodio", aliases: ["sodium"], what: "A salt that helps balance fluids and nerves.", whatEs: "Una sal que ayuda a equilibrar los líquidos y los nervios." },
    { key: "potassium", name: "Potassium", es: "Potasio", aliases: ["potassium"], what: "A mineral important for heart rhythm and muscles.", whatEs: "Un mineral importante para el ritmo del corazón y los músculos." },
    { key: "chloride", name: "Chloride", es: "Cloruro", aliases: ["chloride"], what: "A salt that helps balance fluids and acid in the body.", whatEs: "Una sal que ayuda a equilibrar los líquidos y la acidez del cuerpo." },
    { key: "co2", name: "Bicarbonate (CO2)", es: "Bicarbonato (CO2)", aliases: ["carbon dioxide, total", "carbon dioxide", "bicarbonate", "co2", "hco3"], what: "Shows the acid and base balance in your blood.", whatEs: "Muestra el equilibrio entre ácido y base en la sangre." },
    { key: "calcium", name: "Calcium", es: "Calcio", aliases: ["calcium"], what: "A mineral for bones, muscles and nerves.", whatEs: "Un mineral para los huesos, los músculos y los nervios." },
    { key: "protein", name: "Total protein", es: "Proteína total", aliases: ["protein, total", "total protein"], what: "The total amount of protein in your blood.", whatEs: "La cantidad total de proteína en la sangre." },
    { key: "albumin", name: "Albumin", es: "Albúmina", aliases: ["albumin(?!\\s*\\/)"], what: "A protein made by the liver that keeps fluid in your blood vessels.", whatEs: "Una proteína del hígado que mantiene el líquido dentro de los vasos." },
    { key: "globulin", name: "Globulin", es: "Globulina", aliases: ["globulin, total", "globulin"], what: "A group of proteins that includes antibodies.", whatEs: "Un grupo de proteínas que incluye los anticuerpos." },
    { key: "bilirubin", name: "Bilirubin, total", es: "Bilirrubina total", aliases: ["bilirubin, total", "total bilirubin", "bilirubin(?!,? direct)"], what: "A yellow substance from old red blood cells, cleared by the liver.", whatEs: "Una sustancia amarilla de glóbulos rojos viejos que elimina el hígado." },
    { key: "alp", name: "Alkaline phosphatase", es: "Fosfatasa alcalina", aliases: ["alkaline phosphatase", "alk phos", "alp"], what: "An enzyme from the liver and bones.", whatEs: "Una enzima del hígado y los huesos." },
    { key: "alt", name: "ALT (liver enzyme)", es: "ALT (enzima hepática)", aliases: ["alt \\(sgpt\\)", "alanine aminotransferase", "sgpt", "alt"], what: "A liver enzyme; higher levels can mean the liver is irritated.", whatEs: "Una enzima del hígado; si está alta puede indicar irritación del hígado." },
    { key: "ast", name: "AST (liver enzyme)", es: "AST (enzima hepática)", aliases: ["ast \\(sgot\\)", "aspartate aminotransferase", "sgot", "ast"], what: "An enzyme in the liver and muscles.", whatEs: "Una enzima del hígado y los músculos." },
    { key: "ggt", name: "GGT (liver enzyme)", es: "GGT (enzima hepática)", aliases: ["gamma[\\s-]*glutamyl\\s*transferase", "gamma[\\s-]*glutamyl\\s*transpeptidase", "gamma[\\s-]*gt", "ggt", "ggtp"], what: "An enzyme from the liver and bile ducts.", whatEs: "Una enzima del hígado y las vías biliares." },
    { key: "hdl", name: "HDL cholesterol", es: "Colesterol HDL", aliases: ["hdl cholesterol", "cholesterol, hdl", "hdl-c", "hdl"], what: "The 'good' cholesterol that helps remove other cholesterol.", whatEs: "El colesterol 'bueno' que ayuda a eliminar otro colesterol." },
    { key: "nonhdl", name: "Non-HDL cholesterol", es: "Colesterol no HDL", aliases: ["non-hdl cholesterol", "non hdl cholesterol", "non-hdl"], what: "All the cholesterol except HDL.", whatEs: "Todo el colesterol excepto el HDL." },
    { key: "tsh", name: "TSH (thyroid)", es: "TSH (tiroides)", aliases: ["thyroid stimulating hormone", "tsh"], what: "A hormone that tells the thyroid how hard to work.", whatEs: "Una hormona que indica a la tiroides cuánto trabajar." },
    { key: "ft4", name: "Free T4 (thyroid)", es: "T4 libre (tiroides)", aliases: ["free t4", "t4, free", "free thyroxine"], what: "The main thyroid hormone in your blood.", whatEs: "La principal hormona tiroidea en la sangre." },
    { key: "ft3", name: "Free T3 (thyroid)", es: "T3 libre (tiroides)", aliases: ["free t3", "t3, free"], what: "The active form of thyroid hormone.", whatEs: "La forma activa de la hormona tiroidea." },
    { key: "ferritin", name: "Ferritin", es: "Ferritina", aliases: ["ferritin"], what: "Shows how much iron your body has stored.", whatEs: "Muestra cuánto hierro tiene guardado el cuerpo." },
    { key: "tibc", name: "Iron binding capacity (TIBC)", es: "Capacidad de fijación de hierro", aliases: ["iron binding capacity", "tibc"], what: "How much iron your blood could carry.", whatEs: "Cuánto hierro podría transportar la sangre." },
    { key: "iron", name: "Iron", es: "Hierro", aliases: ["iron, total", "serum iron", "iron(?! binding| saturation|,? sat)"], what: "The iron in your blood, needed to make hemoglobin.", whatEs: "El hierro en la sangre, necesario para formar hemoglobina." },
    { key: "b12", name: "Vitamin B12", es: "Vitamina B12", aliases: ["vitamin b12", "vitamin b-12", "b12", "cobalamin"], what: "A vitamin needed for nerves and red blood cells.", whatEs: "Una vitamina necesaria para los nervios y los glóbulos rojos." },
    { key: "folate", name: "Folate", es: "Folato", aliases: ["folate", "folic acid"], what: "A B vitamin needed to make new cells.", whatEs: "Una vitamina B necesaria para formar células nuevas." },
    { key: "uricacid", name: "Uric acid", es: "Ácido úrico", aliases: ["uric acid", "serum urate", "urate"], what: "A waste product; high levels can be linked to gout.", whatEs: "Un desecho; si está alto puede relacionarse con la gota." },
    { key: "magnesium", name: "Magnesium", es: "Magnesio", aliases: ["magnesium"], what: "A mineral for muscles, nerves and heart rhythm.", whatEs: "Un mineral para los músculos, los nervios y el ritmo cardíaco." },
    { key: "phosphorus", name: "Phosphorus", es: "Fósforo", aliases: ["phosphorus", "phosphate"], what: "A mineral that works with calcium for bones.", whatEs: "Un mineral que trabaja con el calcio para los huesos." },
    { key: "crp", name: "CRP (inflammation)", es: "PCR (inflamación)", aliases: ["c-reactive protein", "c reactive protein", "hs-crp", "crp"], what: "A marker of inflammation in the body.", whatEs: "Un marcador de inflamación en el cuerpo." },
    { key: "inr", name: "INR (blood clotting)", es: "INR (coagulación)", aliases: ["pt\\/inr", "inr"], what: "How long your blood takes to clot compared with normal; often checked for people on blood thinners.", whatEs: "Cuánto tarda la sangre en coagular comparado con lo normal; se revisa a menudo en personas que toman anticoagulantes." },
    { key: "pt", name: "Prothrombin time (PT)", es: "Tiempo de protrombina (TP)", aliases: ["prothrombin time", "pt(?=\\s*:?\\s*\\d+(?:\\.\\d+)?\\s*(?:sec|s\\b|seconds))"], what: "The time your blood takes to clot, in seconds.", whatEs: "El tiempo que tarda la sangre en coagular, en segundos." },
    { key: "troponin", name: "Troponin (heart)", es: "Troponina (corazón)", aliases: ["high[- ]sensitivity troponin(?: [it])?", "hs-?tn[it]", "troponin [it]", "troponin"], what: "A protein released when the heart muscle is injured.", whatEs: "Una proteína que se libera cuando el músculo del corazón sufre daño." },
    { key: "esr", name: "ESR (inflammation)", es: "VSG (inflamación)", aliases: ["erythrocyte sedimentation rate", "sed rate", "esr"], what: "A general marker of inflammation in the body.", whatEs: "Un marcador general de inflamación en el cuerpo." },
    { key: "urineprotein", name: "Urine protein", es: "Proteína en orina", aliases: ["urine protein", "protein,? urine"], what: "Protein in the urine; kidneys usually keep it in the blood.", whatEs: "Proteína en la orina; los riñones suelen mantenerla en la sangre." },
    { key: "urineglucose", name: "Urine glucose", es: "Glucosa en orina", aliases: ["urine glucose", "glucose,? urine", "urine sugar"], what: "Sugar in the urine, which can appear when blood sugar is high.", whatEs: "Azúcar en la orina, que puede aparecer cuando el azúcar en sangre está alto." },
    { key: "urineblood", name: "Urine blood", es: "Sangre en orina", aliases: ["urine blood", "blood,? urine", "occult blood,? urine"], what: "Traces of blood in the urine.", whatEs: "Rastros de sangre en la orina." },
    { key: "urineketones", name: "Urine ketones", es: "Cetonas en orina", aliases: ["urine ketones?", "ketones?,? urine", "ketones"], what: "Ketones appear when the body burns fat for energy instead of sugar.", whatEs: "Las cetonas aparecen cuando el cuerpo usa grasa en lugar de azúcar para obtener energía." },
    { key: "psa", name: "PSA (prostate)", es: "PSA (próstata)", aliases: ["prostate specific antigen", "psa"], what: "A protein made by the prostate.", whatEs: "Una proteína producida por la próstata." }
];
const UNIT_PATTERN = /(?:x\s?10\^?E?\d+\s?\/\s?[uµμ]?l|10\^?\d+\s?\/\s?[uµμ]?l|[km]\/[uµμ]l|thousand\/[uµμ]l|million\/[uµμ]l|cells\/[uµμ]l|ml\/min(?:\/1\.73\s?m2)?|mg\/dl|(?:[uµμ]|mc)g\/dl|(?:[uµμ]|mc)g\/l|(?:[uµμ]|mc)g\/ml|gm\/dl|g\/dl|g\/l|mg\/l|lakhs?\s?\/\s?(?:cu\.?\s?mm|[uµμ]l)|lakhs?|mmol\/l|[uµμ]mol\/l|nmol\/l|pmol\/l|meq\/l|miu\/l|[uµμ]iu\/ml|iu\/l|u\/l|ng\/ml|ng\/dl|ng\/l|pg\/ml|mm\/hr?|seconds|sec|fl|pg|%)/i;
const RANGE_PATTERN = /(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)|(<=?|>=?|≤|≥)\s*(\d+(?:\.\d+)?)/;
// Dates ("2025-03-01", "03/01/2025", "01.03.2025", never a range like "8.6-10.3") are blanked out before a range is looked for, so a date is
// never read as the lab's range.
// A letter photo readers often put in place of a digit (O for 0, l or I for 1, S for 5, | for 1),
// touching a digit: "45O", "O.6", "l2.0", "5.l". Letters inside words and units ("mmol", "IU") are not.
const OCR_GLUED_LETTER = /(?<![A-Za-z])[OoIl|](?=[.,]?\d)|(?<=\d[.,]?)[OoIlS|](?![A-Za-z])/;
const DATE_PATTERN = /\b\d{4}-\d{1,2}-\d{1,2}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b|\b\d{1,2}\.\d{1,2}\.\d{4}\b/g;
const FLAG_PATTERN = /(?:^|[\s(])(HH|LL|H|L|High|Low|HIGH|LOW|Critical|CRITICAL|CRIT|Panic|PANIC|Abnormal|ABNORMAL)(?=[\s*)]|$)/;
const COMPILED = LAB_TESTS.map((test) => ({ test, patterns: test.aliases.map((alias) => new RegExp(`\\b${alias}\\b`, "i")) }));
function statusFrom(value, flag, low, high, bound) {
    const upper = flag.toUpperCase();
    if (["HH", "LL", "CRITICAL", "CRIT", "PANIC"].includes(upper))
        return "critical";
    if (upper === "H" || upper === "HIGH")
        return "above";
    if (upper === "L" || upper === "LOW")
        return "below";
    if (upper === "ABNORMAL")
        return "outside";
    if (low !== null && high !== null)
        return value < low ? "below" : value > high ? "above" : "within";
    // "<200" puts 200 itself out of range; "<=200" or "≤200" keeps it in.
    if (bound.startsWith("<") || bound === "≤")
        return high !== null && (bound.includes("=") || bound === "≤" ? value > high : value >= high) ? "above" : "within";
    if (bound.startsWith(">") || bound === "≥")
        return low !== null && (bound.includes("=") || bound === "≥" ? value < low : value <= low) ? "below" : "within";
    return "unknown";
}
function farFrom(status, value, low, high) {
    if (status !== "above" && status !== "below")
        return false;
    const width = low !== null && high !== null && high > low ? high - low : 0;
    if (status === "above" && high)
        return value >= high * 1.5 || (width > 0 && value - high > 0.5 * width);
    if (status === "below" && low)
        return value <= low * 0.67 || (width > 0 && low - value > 0.5 * width);
    return false;
}
// Common reference points used only when the lab printed no range, so typed results
// like "fasting sugar 130" or "hdl 35" are still compared. Shown as a general guide.
function generalRangeFor(key, line, value, unit) {
    const mmol = /mmol/i.test(unit) || (!unit && value < 25);
    if (key === "glucose" && /fasting|\bfbs\b/i.test(line)) {
        return mmol ? { low: 3.9, high: 5.5, bound: "", text: "3.9-5.5 (general guide, fasting)" } : { low: 70, high: 99, bound: "", text: "70-99 (general guide, fasting)" };
    }
    if (key === "hdl") {
        return mmol ? { low: 1.0, high: null, bound: ">=", text: "1.0 or higher (general guide)" } : { low: 40, high: null, bound: ">=", text: "40 or higher (general guide)" };
    }
    // Adult reference points; the lab's own range always wins when one is printed.
    const guide = (low, high, text, bound = "") => ({ low, high, bound, text: `${text} (general guide)` });
    switch (key) {
        case "glucose": return mmol ? guide(3.9, 7.8, "3.9-7.8, any time of day") : guide(70, 140, "70-140, any time of day");
        case "hemoglobin": return value > 25 ? guide(120, 175, "120-175 g/L") : guide(12, 17.5, "12-17.5");
        case "creatinine": return /mol/i.test(unit) || value > 20 ? guide(53, 115, "53-115") : guide(0.6, 1.3, "0.6-1.3");
        case "egfr": return guide(60, null, "60 or higher", ">=");
        case "potassium": return guide(3.5, 5.1, "3.5-5.1");
        case "sodium": return guide(135, 145, "135-145");
        case "calcium": return value > 5 ? guide(8.5, 10.2, "8.5-10.2") : guide(2.1, 2.6, "2.1-2.6");
        case "platelets": return /lakh/i.test(unit) ? guide(1.5, 4.5, "1.5-4.5 lakh") : value > 2000 ? guide(150000, 450000, "150,000-450,000") : guide(150, 450, "150-450");
        case "wbc": return value > 300 ? guide(4000, 11000, "4,000-11,000") : guide(4, 11, "4-11");
        case "tsh": return guide(0.4, 4.0, "0.4-4.0");
        default: return null;
    }
}
// PENDING CLINICIAN REVIEW (docs/clinical-rules-for-review.md), like every urgency rule.
// Levels many hospital labs phone through as critical values. Deliberately
// conservative: only clearly dangerous numbers, in the units the result uses.
// Platelet counts are printed per µL, in thousands, or (in India) in lakhs; bring them to thousands.
function plateletsInThousands(value, unit, high) {
    if (/lakh/i.test(unit) || (high !== null && high < 50))
        return value * 100;
    return value > 2000 ? value / 1000 : value;
}
function dangerFrom(key, value, unit, status, high = null) {
    const mmol = /mmol/i.test(unit);
    switch (key) {
        case "glucose": return mmol || (!unit && value < 25) ? value < 3.0 || value > 22.2 : value < 54 || value > 400;
        case "potassium": return value < 2.8 || value > 6.2;
        case "sodium": return value < 120 || value > 160;
        case "calcium": return value > 5 ? value < 6.5 || value > 13 : value < 1.63 || value > 3.25;
        case "hemoglobin": return value > 25 ? value < 70 : value < 7;
        case "platelets": return plateletsInThousands(value, unit, high) < 20;
        case "inr": return value >= 5;
        // A raised troponin can mean heart injury: never something to wait on.
        case "troponin": return status === "above";
        default: return false;
    }
}
// Urine dipstick results are words: Negative, Trace, Positive, 1+ to 4+, Small, Moderate, Large.
const QUALITATIVE = /^[\s:=-]*(negative|neg|nil|absent|not detected|trace|positive|pos|present|detected|small|moderate|large|[1-4]\+)/i;
function qualitativeFrom(word) {
    const w = word.toLowerCase();
    if (/^(negative|neg|nil|absent|not detected)$/.test(w))
        return { value: 0, status: "within", far: false };
    if (w === "trace" || w === "1+" || w === "small")
        return { value: 1, status: "above", far: false };
    if (w === "3+" || w === "4+" || w === "large")
        return { value: 3, status: "above", far: true };
    return { value: 2, status: "above", far: false };
}
// "1,4" (European decimal comma) becomes 1.4 and "250,000" becomes 250000, so values
// and ranges read correctly; common misspellings of test names are corrected.
function normalizeReportText(text) {
    return String(text || "")
        .replace(/(\d),(\d{3})(?![\d,])/g, "$1$2")
        .replace(/(\d),(\d{1,2})(?![\d])/g, "$1.$2")
        .replace(/\bcholest(?:rol|erol|eral|orol)\b/gi, "cholesterol")
        .replace(/\bh(?:a?e)?moglobi?n\b/gi, "hemoglobin");
}
// Typed notes often list several results on one line ("ldl 160, hdl 35, sugar 130").
// Split those into parts; lab rows (which print a range) and "Cholesterol, Total 226" stay whole.
function splitTypedLine(line) {
    const numbers = line.match(/\d+(?:\.\d+)?/g) || [];
    if (numbers.length < 3 || /\d\s*(?:-|–|to)\s*\d|[<>≤≥]=?\s*\d/.test(line))
        return [line];
    // A piece with no number is part of the next test's name ("PSA, Total 4.6"), so it is kept with it.
    const pieces = line.split(/(\s*(?:[,;]|\band\b)\s*(?=[a-z]))/i);
    const parts = [];
    let current = pieces[0];
    for (let i = 1; i < pieces.length; i += 2) {
        if (/\d/.test(current)) {
            parts.push(current);
            current = pieces[i + 1];
        }
        else
            current += pieces[i] + pieces[i + 1];
    }
    parts.push(current);
    return parts;
}
// Some reports print two tests side by side ("Sodium 139 136-145   Potassium 5.6 H 3.5-5.1").
// Split before a later test name when a number sits between it and the previous one and
// the later name is followed by its own number, so "LDL cholesterol 148" stays whole.
// Tests read by their own rules (lipids, A1C, vitamin D) still mark where a side-by-side row splits.
const SPLIT_ONLY_NAMES = [String.raw`\b(?:hemoglobin\s*a1c|hba1c|a1c)\b`, String.raw`\bldl\b`, String.raw`\b(?:total cholesterol|cholesterol,?\s*total)\b`, String.raw`\btriglycerides\b`, String.raw`\bvitamin d\b`];
const COMPILED_GLOBAL = [...COMPILED.flatMap(({ patterns }) => patterns.map((pattern) => pattern.source)), ...SPLIT_ONLY_NAMES].map((source) => new RegExp(source, "gi"));
// Names inside brackets are notes ("eGFR 44 (creatinine-based)"), never a second test.
function depthBefore(line, index) {
    return (line.slice(0, index).match(/\(/g) || []).length - (line.slice(0, index).match(/\)/g) || []).length;
}
function splitSideBySide(line) {
    const names = COMPILED_GLOBAL.flatMap((pattern) => [...line.matchAll(pattern)].map((match) => ({ index: match.index, end: match.index + match[0].length })));
    if (names.length < 2)
        return [line];
    names.sort((a, b) => a.index - b.index || b.end - a.end);
    const cuts = [];
    let previousEnd = names[0].end;
    names.slice(1).forEach((name) => {
        if (name.index < previousEnd)
            return;
        // 23 Dec 2026: a name followed by its own value and then "(Ref 3.5-5.1)" was not split off
        // ("Glucose 98 mg/dL (Ref 70-99) | Potassium 5.9 mmol/L (Ref 3.5-5.1) H"): potassium was lost
        // and its H flag was put on glucose. A name is skipped only when "ref" comes before its number.
        if (/\d/.test(line.slice(previousEnd, name.index)) && /^[^\d\n<>()]{0,25}(?:\([^)\n]{1,20}\)[^\d\n<>()]{0,10})?\d/.test(line.slice(name.end)) && !/^[^\d]*\bref/i.test(line.slice(name.end, name.end + 25)) && depthBefore(line, name.index) === 0) {
            cuts.push(name.index);
            previousEnd = name.end;
        }
    });
    if (!cuts.length)
        return [line];
    return [0, ...cuts].map((start, i) => line.slice(start, cuts[i] ?? line.length));
}
// Cuts a line's tail at the next test name followed by its own number, so a range or flag
// read after a value never comes from the test printed beside it.
function cutAtNextTest(rest) {
    let cut = rest.length;
    COMPILED_GLOBAL.forEach((pattern) => {
        for (const match of rest.matchAll(pattern)) {
            if (match.index < cut && /^[^\d\n<>()]{0,25}(?:\([^)\n]{1,20}\)[^\d\n<>()]{0,10})?\d/.test(rest.slice(match.index + match[0].length)) && depthBefore(rest, match.index) === 0)
                cut = match.index;
        }
    });
    return rest.slice(0, cut);
}
// A long test name can wrap in a PDF table cell, leaving the name on the line above its
// value ("Sed Rate by Modified" / "12 mm/h 0-20"). Join a short line with no numbers to
// the next line when that line starts with the value.
function joinWrappedNames(lines) {
    const out = [];
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        if (!/\d/.test(line) && line.trim().length > 1 && line.trim().length <= 40 && /^\s*[<>]?\d/.test(lines[i + 1] || "")) {
            out.push(`${line.trim()} ${lines[i + 1].trim()}`);
            i += 1;
        }
        // 8 Dec 2026: a short qualifier between the name and the value ("Glucose" / "Fasting" / "245 mg/dL
        // 70-99 H") lost the result, and the report read "within the lab's ranges". Joined only when the
        // first line names a test FollowThrough Health knows.
        else if (!/\d/.test(line) && line.trim().length > 1 && line.trim().length <= 40
            && !/\d/.test(lines[i + 1] || "") && (lines[i + 1] || "").trim().length > 1 && (lines[i + 1] || "").trim().length <= 25
            // A column heading is never a qualifier (9 Dec 2026: "Potassium" / "Result" / "140" read potassium as 140).
            && !/^\s*(?:results?|values?|units?|range|ref(?:erence)?|flags?|tests?|names?|status|normal|interval|comments?|notes?)\b/i.test(lines[i + 1] || "")
            && /^\s*[<>]?\d/.test(lines[i + 2] || "") && KNOWN_NAME_PATTERNS().some((pattern) => pattern.test(line))) {
            out.push(`${line.trim()} ${lines[i + 1].trim()} ${lines[i + 2].trim()}`);
            i += 2;
        }
        else
            out.push(line);
    }
    return joinRangeOnNextLine(out);
}
// 9 Dec 2026: the lab's range printed on the line below its result ("Potassium 6.4 mmol/L" then
// "Reference: 3.5-5.1", or "12.0-" then "15.5") was missed and a general guide was used instead.
// Joined only when the result line names a known test, has a number and no range of its own, and the
// next line holds nothing but a range.
const RANGE_ONLY_LINE = /^\s*(?:(?:ref(?:erence)?\.?(?:\s*(?:range|interval|values?))?|normal(?:\s*range)?|range)\s*:?\s*)?\(?\[?\s*(?:[<>]=?\s*\d+(?:\.\d+)?|\d+(?:\.\d+)?\s*(?:-|–|to)\s*\d+(?:\.\d+)?)\s*\]?\)?\s*$/i;
const HAS_RANGE = /\d+(?:\.\d+)?\s*(?:-|–)\s*\d+(?:\.\d+)?|[<>]=?\s*\d/;
function joinRangeOnNextLine(lines) {
    const out = [];
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const next = lines[i + 1] || "";
        const known = () => KNOWN_NAME_PATTERNS().some((pattern) => pattern.test(line));
        // A range on its own two lines, broken after its dash: "Hemoglobin 9.1 g/dL" / "12.0-" / "15.5".
        if (/\d/.test(line) && !HAS_RANGE.test(line) && /^\s*\d+(?:\.\d+)?\s*[-–]\s*$/.test(next) && /^\s*\d+(?:\.\d+)?\s*$/.test(lines[i + 2] || "") && known()) {
            out.push(`${line.replace(/\s+$/, "")} ${next.trim()}${lines[i + 2].trim()}`);
            i += 2;
        }
        // A range broken after its dash: "Hemoglobin 9.1 g/dL 12.0-" then "15.5".
        else if (/\d\s*[-–]\s*$/.test(line) && /^\s*\d+(?:\.\d+)?\b/.test(next) && known()) {
            out.push(`${line.replace(/\s+$/, "")}${next.trim()}`);
            i += 1;
        }
        else if (/\d/.test(line) && !HAS_RANGE.test(line) && RANGE_ONLY_LINE.test(next) && known()) {
            out.push(`${line.replace(/\s+$/, "")} ${next.trim().replace(/^(?:ref(?:erence)?\.?(?:\s*(?:range|interval|values?))?|normal(?:\s*range)?|range)\s*:?\s*/i, "")}`);
            i += 1;
        }
        else
            out.push(line);
    }
    return out;
}
// How concerning a reading is, so a repeated test keeps its most concerning value.
function readingConcern(item) {
    if (item.danger)
        return 4;
    if (item.status === "critical")
        return 3;
    if (item.far)
        return 2;
    return item.status === "within" || item.status === "unknown" ? 0 : 1;
}
// One result per test; each line is matched to the test named earliest on it. A test printed
// again with a different value keeps its most concerning reading and names the other one.
function readLabPanel(text) {
    const results = [];
    const seen = new Set();
    const bestMatch = (line, wantSeen) => {
        let best = null;
        COMPILED.forEach(({ test, patterns }) => {
            if (seen.has(test.key) !== wantSeen)
                return;
            patterns.forEach((pattern) => {
                const match = line.match(pattern);
                if (!match || match.index === undefined)
                    return;
                if (!best || match.index < best.index || (match.index === best.index && match[0].length > best.length)) {
                    best = { test, index: match.index, length: match[0].length };
                }
            });
        });
        return best;
    };
    joinWrappedNames(normalizeReportText(text).split(/\r?\n/)).flatMap(splitTypedLine).flatMap(splitSideBySide).forEach((line) => {
        const fresh = bestMatch(line, false);
        // A line naming only a test that was already read is a repeat of that test (below).
        const found = fresh || bestMatch(line, true);
        if (!found)
            return;
        const repeat = !fresh;
        const { test, index, length } = found;
        // An ordinal in the test's name ("TSH, 3rd gen 0.03") is never the result (5 Dec 2026: TSH 0.03 was
        // read as 3), nor is a timing note ("Glucose 1 hour post 210", 6 Dec 2026: read as 1). Both are blanked
        // to spaces, so every other position on the line stays the same. A lone "H" is a flag, never a time.
        const rest = line.slice(index + length)
            .replace(/(?<![\d.,])\d{1,2}(?:st|nd|rd|th)\b/gi, (match) => " ".repeat(match.length))
            .replace(/(?<![\d.,])\d{1,3}\s*(?:hrs?|hours?|mins?|minutes?)(?![a-z])/gi, (match) => " ".repeat(match.length));
        if (/ratio/i.test(line.slice(index, index + length + 12)))
            return;
        if (test.key.startsWith("urine")) {
            if (repeat)
                return;
            const word = rest.match(QUALITATIVE);
            if (!word)
                return;
            const reading = qualitativeFrom(word[1]);
            seen.add(test.key);
            results.push({ key: test.key, name: test.name, value: reading.value, valueText: word[1].replace(/^./, (c) => c.toUpperCase()), unit: "", rangeText: "Negative", flag: "", status: reading.status, far: reading.far, generalRange: false, danger: false });
            return;
        }
        const valueMatch = rest.match(/^[^\d<>\n]{0,40}?\s*(?:\b0\d\s+[^\d\n]{0,12}?)?([<>]?)\s*(\d+(?:\.\d+)?)/);
        if (!valueMatch || valueMatch.index === undefined)
            return;
        // A number glued to letters ("S.9", "1O8") is a misread, not a result: read nothing
        // rather than a wrong value (an A1C of 9 %, or a glucose of 1 mg/dL).
        const numberAt = valueMatch.index + valueMatch[0].length - valueMatch[2].length;
        // 13 Dec 2026 (photo text): also a misread letter right after the number ("45O" for 450 was read as
        // 45, low, when the report says 450, high) and a decimal split by a space ("6. 4" was read as 6).
        const afterNumber = rest.slice(numberAt + valueMatch[2].length);
        // 15 Dec 2026: also "6 . 4" (a decimal point with spaces round it), which was read as 6.
        if (/[A-Za-z][.,]?$/.test(rest.slice(Math.max(0, numberAt - 2), numberAt)) || /^[OoIlS|](?:\d|(?![A-Za-z]))/.test(afterNumber) || /^\s*\.\s*\d/.test(afterNumber))
            return;
        // A repeat counts only when it is a plain result with a unit or range, not a goal like "<100".
        if (repeat && valueMatch[1])
            return;
        // A blank result: the only number is the start of the range ("Potassium  mmol/L  3.5-5.1").
        // Read nothing rather than calling the range's low end the result.
        if (!valueMatch[1] && /^\s*(?:-|–|to)\s*\d/.test(rest.slice(numberAt + valueMatch[2].length)))
            return;
        const value = Number(valueMatch[2]);
        let after = rest.slice(valueMatch.index + valueMatch[0].length);
        const unitMatch = after.match(UNIT_PATTERN);
        const unit = unitMatch ? unitMatch[0].replace(/\s+/g, "") : "";
        if (unitMatch && unitMatch.index !== undefined)
            after = after.slice(0, unitMatch.index) + " " + after.slice(unitMatch.index + unitMatch[0].length);
        const flag = after.match(FLAG_PATTERN)?.[1] ?? "";
        after = after.replace(DATE_PATTERN, " ");
        // A misread letter touching a number of the range ("O.6-1.2" read as 6-1.2, "l2.0-15.5" read as
        // 2.0-15.5) makes the range unsure, so nothing is read rather than a wrong in/out-of-range answer.
        if (OCR_GLUED_LETTER.test(after))
            return;
        const range = after.match(RANGE_PATTERN);
        if (repeat && !unit && !range)
            return;
        const low = range ? (range[1] !== undefined ? Number(range[1]) : range[3].startsWith(">") || range[3] === "≥" ? Number(range[4]) : null) : null;
        const high = range ? (range[2] !== undefined ? Number(range[2]) : range[3].startsWith("<") || range[3] === "≤" ? Number(range[4]) : null) : null;
        const general = range || flag ? null : generalRangeFor(test.key, line, value, unit);
        const lowUsed = general ? general.low : low;
        const highUsed = general ? general.high : high;
        const status = statusFrom(value, flag, lowUsed, highUsed, general ? general.bound : range?.[3] ?? "");
        const reading = {
            key: test.key,
            name: test.name,
            value,
            valueText: `${valueMatch[1]}${valueMatch[2]}`,
            unit,
            rangeText: general ? general.text : range ? range[0].replace(/\s+/g, " ").trim() : "",
            flag,
            status,
            far: farFrom(status, value, lowUsed, highUsed),
            generalRange: Boolean(general),
            danger: dangerFrom(test.key, value, unit, status, highUsed)
        };
        if (repeat) {
            const at = results.findIndex((item) => item.key === test.key);
            const first = results[at];
            if (at < 0 || first.value === reading.value)
                return;
            const keep = readingConcern(reading) > readingConcern(first) ? reading : first;
            const other = keep === first ? reading : first;
            results[at] = { ...keep, otherValueText: `${other.valueText} ${other.unit}`.trim() };
            return;
        }
        seen.add(test.key);
        results.push(reading);
    });
    return results;
}
function labTestInfo(key) {
    return LAB_TESTS.find((test) => test.key === key);
}
const LAB_PANEL_TEXT = {
    en: {
        title: "All tests on your report",
        test: "Test",
        result: "Result",
        range: "Lab range",
        status: "Status",
        meaning: "What it measures",
        noRange: "not printed",
        note: "Compared with the reference range and flags printed by your lab. Ranges differ by lab, age and sex.",
        status_within: "Within the lab's range",
        status_above: "Above the lab's range",
        status_below: "Below the lab's range",
        status_critical: "Marked critical by the lab",
        status_outside: "Marked abnormal by the lab",
        status_unknown: "No range printed",
        status_target_above: "Above the usual target",
        status_target_below: "Below the usual target"
    },
    es: {
        title: "Todas las pruebas de su informe",
        test: "Prueba",
        result: "Resultado",
        range: "Rango del laboratorio",
        status: "Estado",
        meaning: "Qué mide",
        noRange: "no impreso",
        note: "Comparado con el rango de referencia y las marcas impresas por su laboratorio. Los rangos cambian según el laboratorio, la edad y el sexo.",
        status_within: "Dentro del rango del laboratorio",
        status_above: "Por encima del rango del laboratorio",
        status_below: "Por debajo del rango del laboratorio",
        status_critical: "Marcado como crítico por el laboratorio",
        status_outside: "Marcado como anormal por el laboratorio",
        status_unknown: "Sin rango impreso",
        status_target_above: "Por encima del objetivo habitual",
        status_target_below: "Por debajo del objetivo habitual"
    }
};
// Spanish names for the translation layer: English test name -> Spanish name.
const LAB_TEST_NAMES_ES = Object.fromEntries(LAB_TESTS.map((test) => [test.name, test.es]));

// Generated from carewise-mobile-app/src/scanReport.ts; keep the two identical.
const MODALITIES = [
    [/\b(?:ct|cat scan|computed tomography)\b/i, "CT scan"],
    [/\b(?:mri|mr imaging|magnetic resonance)\b/i, "MRI"],
    [/\b(?:pet[\s/-]?ct|pet scan)\b/i, "PET scan"],
    [/\b(?:mammogra(?:m|phy))\b/i, "Mammogram"],
    [/\b(?:ultrasound|sonogra(?:m|phy)|us abdomen|doppler)\b/i, "Ultrasound"],
    [/\b(?:dexa|dxa|bone density)\b/i, "Bone density scan"],
    [/\b(?:x-?ray|radiograph|chest pa|pa and lateral)\b/i, "X-ray"]
];
// [pattern, English meaning, Spanish meaning]
const TERMS = [
    ["unremarkable", "unremarkable", "Looks normal; nothing of concern was seen.", "Se ve normal; no se vio nada preocupante."],
    ["no acute", "no acute (findings/abnormality)", "Nothing sudden or urgent was seen.", "No se vio nada repentino ni urgente."],
    ["within normal limits", "within normal limits", "Normal for this test.", "Normal para esta prueba."],
    ["nodule", "nodule", "A small, round spot. Most are harmless; the report says whether to recheck it.", "Una mancha pequeña y redonda. La mayoría son inofensivas; el informe indica si hay que revisarla."],
    ["mass", "mass", "A lump or area of tissue that stands out; the report describes what it may be.", "Un bulto o zona de tejido que destaca; el informe describe qué podría ser."],
    ["lesion", "lesion", "A general word for any area that looks different from the tissue around it.", "Palabra general para cualquier zona que se ve distinta al tejido que la rodea."],
    ["cyst", "cyst", "A fluid-filled sac; simple cysts are usually harmless.", "Una bolsa con líquido; los quistes simples suelen ser inofensivos."],
    ["benign", "benign", "Not cancer.", "No es cáncer."],
    ["incidental", "incidental finding", "Something seen by chance that was not the reason for the scan.", "Algo que se vio por casualidad y no era el motivo del estudio."],
    ["opacit", "opacity", "An area that looks whiter or denser on the image; it has many possible causes.", "Una zona que se ve más blanca o densa en la imagen; tiene muchas causas posibles."],
    ["consolidation", "consolidation", "Part of the lung filled with fluid or material instead of air, often seen with pneumonia.", "Parte del pulmón llena de líquido o material en vez de aire, a menudo por neumonía."],
    ["effusion", "effusion", "Extra fluid collected in a space, such as around the lung or in a joint.", "Líquido acumulado en un espacio, como alrededor del pulmón o en una articulación."],
    ["atelectasis", "atelectasis", "A small part of the lung that is not fully inflated; often minor.", "Una pequeña parte del pulmón que no está totalmente inflada; a menudo es leve."],
    ["calcifi", "calcification", "A small deposit of calcium; often from old, healed changes.", "Un pequeño depósito de calcio; a menudo por cambios antiguos ya curados."],
    ["degenerative", "degenerative changes", "Wear and tear that is common with age.", "Desgaste común con la edad."],
    ["osteophyte", "osteophyte", "A bone spur from wear and tear.", "Un espolón óseo por desgaste."],
    ["spondylosis", "spondylosis", "Age-related wear of the spine.", "Desgaste de la columna relacionado con la edad."],
    ["disc bulge", "disc bulge", "A spinal disc that extends slightly beyond its normal edge; common and often painless.", "Un disco de la columna que sobresale un poco de su borde; es común y a menudo no duele."],
    ["herniat", "herniation", "Part of a disc or organ pushing through where it normally sits.", "Parte de un disco u órgano que se sale de su lugar normal."],
    ["stenosis", "stenosis", "Narrowing of a space, such as a blood vessel or the spinal canal.", "Estrechamiento de un espacio, como un vaso sanguíneo o el canal de la columna."],
    ["edema", "edema", "Swelling caused by extra fluid.", "Hinchazón por exceso de líquido."],
    ["fracture", "fracture", "A break or crack in a bone.", "Una rotura o grieta en un hueso."],
    ["hypodens", "hypodense", "Looks darker than nearby tissue on CT; describes appearance, not a diagnosis.", "Se ve más oscuro que el tejido cercano en la TC; describe el aspecto, no es un diagnóstico."],
    ["hyperdens", "hyperdense", "Looks brighter than nearby tissue on CT.", "Se ve más brillante que el tejido cercano en la TC."],
    ["hyperintens", "hyperintense", "Looks brighter on MRI; describes appearance, not a diagnosis.", "Se ve más brillante en la RM; describe el aspecto, no es un diagnóstico."],
    ["hypoechoic", "hypoechoic", "Looks darker on ultrasound; describes appearance, not a diagnosis.", "Se ve más oscuro en la ecografía; describe el aspecto, no es un diagnóstico."],
    ["enhanc", "enhancement", "An area that lights up after contrast dye.", "Una zona que se resalta después del medio de contraste."],
    ["contrast", "contrast", "A dye given to make some structures easier to see.", "Un medio que se administra para ver mejor algunas estructuras."],
    ["lymphadenopathy", "lymphadenopathy", "Enlarged lymph nodes, often from infection or inflammation.", "Ganglios linfáticos agrandados, a menudo por infección o inflamación."],
    ["lymph node", "lymph node", "Small glands that are part of the immune system.", "Pequeñas glándulas que forman parte del sistema inmunitario."],
    ["hepatomegaly", "hepatomegaly", "An enlarged liver.", "Hígado agrandado."],
    ["splenomegaly", "splenomegaly", "An enlarged spleen.", "Bazo agrandado."],
    ["steatosis", "hepatic steatosis", "Fatty liver: extra fat stored in the liver.", "Hígado graso: exceso de grasa en el hígado."],
    ["fatty liver", "fatty liver", "Extra fat stored in the liver.", "Exceso de grasa en el hígado."],
    ["cardiomegaly", "cardiomegaly", "The heart looks larger than usual on the image.", "El corazón se ve más grande de lo habitual en la imagen."],
    ["pneumothorax", "pneumothorax", "Air outside the lung, which can make the lung collapse.", "Aire fuera del pulmón, que puede hacer que el pulmón se colapse."],
    ["emphysema", "emphysema", "Damage to the air sacs of the lungs, often linked to smoking.", "Daño en los sacos de aire de los pulmones, a menudo relacionado con fumar."],
    ["granuloma", "granuloma", "A small area of healed inflammation, often from an old infection; usually harmless.", "Una pequeña zona de inflamación curada, a menudo por una infección antigua; suele ser inofensiva."],
    ["artifact", "artifact", "Something on the image caused by the scan itself, not by the body.", "Algo en la imagen causado por el propio estudio, no por el cuerpo."],
    ["clinical correlation", "clinical correlation", "The radiologist asks your doctor to compare this with your symptoms and exam.", "El radiólogo pide a su médico que lo compare con sus síntomas y su examen."],
    ["consistent with", "consistent with", "The appearance matches the condition named.", "El aspecto coincide con la condición mencionada."],
    ["cannot be excluded", "cannot be excluded", "The radiologist cannot fully rule it out from the images alone.", "El radiólogo no puede descartarlo del todo solo con las imágenes."],
    ["bi-?rads", "BI-RADS", "A 0 to 6 scale radiologists use to report breast imaging results.", "Una escala de 0 a 6 que usan los radiólogos para informar los estudios de mama."],
    ["lung-?rads", "Lung-RADS", "A scale radiologists use to report lung cancer screening CT results.", "Una escala que usan los radiólogos para informar la TC de detección de cáncer de pulmón."]
];
// Official BI-RADS assessment categories (American College of Radiology).
const BIRADS = {
    "0": ["BI-RADS 0: more images are needed before a result can be given.", "BI-RADS 0: se necesitan más imágenes antes de dar un resultado."],
    "1": ["BI-RADS 1: negative, nothing to comment on.", "BI-RADS 1: negativo, nada que comentar."],
    "2": ["BI-RADS 2: benign (not cancer) finding.", "BI-RADS 2: hallazgo benigno (no es cáncer)."],
    "3": ["BI-RADS 3: probably benign; a short-term follow-up is usually advised.", "BI-RADS 3: probablemente benigno; suele aconsejarse un control a corto plazo."],
    "4": ["BI-RADS 4: suspicious; a biopsy is usually recommended.", "BI-RADS 4: sospechoso; suele recomendarse una biopsia."],
    "5": ["BI-RADS 5: highly suggestive of cancer; a biopsy is recommended.", "BI-RADS 5: muy sugestivo de cáncer; se recomienda una biopsia."],
    "6": ["BI-RADS 6: cancer already confirmed by biopsy.", "BI-RADS 6: cáncer ya confirmado por biopsia."]
};
const FOLLOW_UP_PATTERNS = [
    [/suspicious for|suspicious\b|concerning for|worrisome for/i, "suspicious"],
    [/malignan|neoplasm|metasta/i, "malignancy"],
    [/cannot be excluded|cannot exclude|not excluded|differential (?:diagnosis )?includes/i, "not excluded"],
    [/recommend(?:ed|s)?\b[^.]{0,80}?(?:follow[- ]?up|biopsy|further evaluation|correlation|repeat|mri|ct|ultrasound|referral)|follow[- ]?up (?:ct|mri|imaging|ultrasound|exam) (?:is |in )|(?:biopsy|follow[- ]?up|further evaluation|correlation|repeat|referral)[^.]{0,60}?\b(?:is |are )?(?:recommended|advised|suggested)\b/i, "recommendation"],
    [/bi-?rads\s*(?:category\s*)?[3-5]/i, "birads"]
];
const NEGATION = /\b(?:no|not|without|negative for|free of|absence of|resolved)\b[^.;:]{0,40}$/i;
const CRITICAL = /critical (?:result|finding)|(?:discussed with|communicated to|called to|notified)\s+(?:dr\.?|doctor|the ordering|the referring)/i;
function splitSentences(text) {
    return text.replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=[A-Z0-9])|\s(?=\d+\.\s)/).map((s) => s.trim()).filter(Boolean);
}
function section(text, names) {
    const match = text.match(new RegExp(`(?:^|\\n)\\s*(?:${names})\\s*:?\\s*\\n?([\\s\\S]*?)(?=\\n\\s*(?:impression|conclusion|findings|technique|comparison|indication|history|clinical history|exam|procedure|signed|electronically signed|recommendation)s?\\s*:|$)`, "i"));
    return match ? match[1].trim() : "";
}
function explainScanReport(text, language = "en") {
    const raw = String(text || "");
    const lower = raw.toLowerCase();
    // Prefer the exam title (the first lines or an "Exam:" line) over later mentions such as "follow-up CT".
    const title = (raw.match(/(?:^|\n)\s*(?:exam(?:ination)?|procedure|study)\s*:\s*([^\n]+)/i)?.[1] ?? raw.split(/\n/).slice(0, 2).join(" "));
    const modality = (MODALITIES.find(([pattern]) => pattern.test(title)) ?? MODALITIES.find(([pattern]) => pattern.test(raw)))?.[1] ?? "";
    const hasSections = /(?:^|\n)\s*(?:impression|findings|conclusion)\s*:/i.test(raw);
    const isScan = Boolean(modality && (hasSections || /radiolog|imaging|scan|views?\b/i.test(raw))) || (hasSections && /radiolog|imaging/i.test(raw));
    const impression = section(raw, "impression|conclusion|summary");
    const findings = section(raw, "findings");
    const es = language === "es";
    const terms = [];
    const sentences = splitSentences(raw);
    TERMS.forEach(([pattern, term, en, spanish]) => {
        const regex = new RegExp(`\\b${pattern}`, "i");
        if (!regex.test(lower) || terms.some((item) => item.term === term))
            return;
        // Say so when every mention is negated ("no pleural effusion", "without contrast").
        const mentions = sentences.map((sentence) => sentence.match(regex) && sentence.slice(0, sentence.match(regex)?.index ?? 0)).filter((prefix) => typeof prefix === "string");
        const allNegated = mentions.length > 0 && mentions.every((prefix) => NEGATION.test(prefix));
        const note = allNegated ? (es ? " Su informe dice que esto no se vio o no se usó." : " Your report says this was not seen or not used.") : "";
        terms.push({ term, meaning: (es ? spanish : en) + note });
    });
    const birads = raw.match(/bi-?rads\s*(?:category\s*|assessment\s*)?:?\s*([0-6])/i)?.[1];
    if (birads && BIRADS[birads])
        terms.unshift({ term: `BI-RADS ${birads}`, meaning: BIRADS[birads][es ? 1 : 0] });
    const followUps = [];
    splitSentences(impression || raw).forEach((sentence) => {
        FOLLOW_UP_PATTERNS.forEach(([pattern, kind]) => {
            const match = sentence.match(pattern);
            if (!match || match.index === undefined)
                return;
            if (kind !== "recommendation" && kind !== "birads" && NEGATION.test(sentence.slice(0, match.index)))
                return;
            if (kind === "recommendation" && /\b(?:not (?:needed|necessary|required|recommended|indicated)|no (?:further|additional|follow[- ]?up))\b/i.test(sentence))
                return;
            if (kind === "birads" && !/[3-5]/.test(match[0].slice(-1)))
                return;
            if (!followUps.some((item) => item.sentence === sentence))
                followUps.push({ phrase: kind, sentence });
        });
    });
    return { isScan, modality, impression, findings, terms: terms.slice(0, 14), followUps: followUps.slice(0, 6), critical: isScan && CRITICAL.test(raw) };
}
const SCAN_TEXT = {
    en: {
        title: "Your scan report explained",
        notice: "FollowThrough Health explains the words in the radiologist's report. It does not look at the images, and it does not change what the radiologist concluded.",
        impression: "The radiologist's summary (Impression)",
        noImpression: "No 'Impression' section was found. Read the whole report with your doctor.",
        terms: "Words in your report",
        ask: "Ask your doctor about these lines",
        askIntro: "The report uses words that usually mean a next step is needed. Ask your doctor what it means for you and how soon:",
        critical: "The report says a critical result was communicated to a doctor. If you have not heard from your doctor, contact them today.",
        scoreLabel: "Scan",
        finding: "Imaging report",
        findingLevel: "Explained below",
        findingDetail: (modality) => `This looks like a${/^[AEIOU]/.test(modality) ? "n" : ""} ${modality || "imaging"} report. FollowThrough Health explains the radiologist's words; it does not read the images.`,
        questions: [
            "What does the Impression mean for me in everyday terms?",
            "Does anything in this report need a follow-up scan or another test, and when?",
            "Is any finding related to the symptoms that led to this scan?"
        ]
    },
    es: {
        title: "Su informe de imagen explicado",
        notice: "FollowThrough Health explica las palabras del informe del radiólogo. No mira las imágenes ni cambia lo que concluyó el radiólogo.",
        impression: "El resumen del radiólogo (Impresión)",
        noImpression: "No se encontró la sección 'Impresión'. Revise el informe completo con su médico.",
        terms: "Palabras de su informe",
        ask: "Pregunte a su médico por estas frases",
        askIntro: "El informe usa palabras que suelen indicar que hace falta un siguiente paso. Pregunte a su médico qué significa para usted y con qué urgencia:",
        critical: "El informe dice que se comunicó un resultado crítico a un médico. Si su médico no le ha contactado, comuníquese hoy.",
        scoreLabel: "Imagen",
        finding: "Informe de imagen",
        findingLevel: "Explicado abajo",
        findingDetail: (modality) => `Parece un informe de ${modality || "imagen"}. FollowThrough Health explica las palabras del radiólogo; no lee las imágenes.`,
        questions: [
            "¿Qué significa la Impresión para mí en palabras sencillas?",
            "¿Algo de este informe necesita otro estudio o prueba de control, y cuándo?",
            "¿Algún hallazgo está relacionado con los síntomas que motivaron este estudio?"
        ]
    }
};

const REPORT_TRANSLATIONS = {
  es: {
    ui: {
      eyebrow: "Explicación de FollowThrough Health",
      title: "Su informe está listo",
      found: (count) => `FollowThrough Health encontró ${count} punto${count === 1 ? "" : "s"} para comentar en el texto del informe.`,
      detectedValues: "Números leídos de su informe",
      keyFindings: "Hallazgos principales",
      suggestions: "Sugerencias de bienestar",
      questions: "Preguntas para su médico",
      nextStep: "Siguiente paso",
      ask: "Pregunte",
      safetyTitle: "Nota de seguridad",
      safetyText: "Esto no es un diagnóstico ni un plan de tratamiento. Un profesional de salud autorizado debe interpretar su informe original junto con su historial completo.",
      copySummary: "Copiar resumen",
      shareSummary: "Compartir resumen",
      doctorBrief: "Imprimir preguntas para su consulta",
      packetPdf: "PDF para su médico",
      shareDoctor: "Enviar un enlace a su médico",
      listen: "Escuchar",
      stopListening: "Detener",
      saveToTrends: "Guardar en mi registro de análisis",
      copyQuestions: "Copiar preguntas",
      copyPlan: "Copiar plan",
      draftNotice: "Traducción preliminar, pendiente de revisión por un médico y un traductor médico. El resumen para el médico se genera en inglés.",
      helpfulQuestion: "¿Le resultó útil esta explicación?",
      helpfulYes: "Sí",
      helpfulNo: "No",
      helpfulMore: "Gracias. ¿Qué la mejoraría? (opcional)",
      helpfulPlaceholder: "Por favor, no incluya nombres ni datos médicos.",
      helpfulSend: "Enviar",
      helpfulSent: "Gracias por ayudarnos a mejorar FollowThrough Health.",
      helpfulOffline: "Gracias. No se pudo conectar con FollowThrough Health en este momento, así que no se envió nada.",
      earlyAccessLink: "¿Quiere probar las novedades primero? Únase al acceso anticipado",
      nextUrgent: "Comuníquese hoy con su médico. Si se siente muy mal, busque atención de emergencia.",
      nextReview: "Algunos resultados están bastante fuera del rango del laboratorio. Comparta este informe con su médico y pregúntele cuándo quiere hablar de ello.",
      nextAttention: "Comente estos resultados en su próxima consulta.",
      nextRoutine: "No se ve nada urgente. Guárdelo para su próximo chequeo.",
      allTests: (count, outside) => `${count} prueba${count === 1 ? "" : "s"}${outside ? ` · ${outside} fuera del rango` : " · todas dentro del rango"}`,
      showDetails: "Toque para abrir",
    },
    phrases: {
      "LDL cholesterol": "Colesterol LDL",
      "Total cholesterol": "Colesterol total",
      "Triglycerides": "Triglicéridos",
      "Blood pressure": "Presión arterial",
      "Vitamin D": "Vitamina D",
      "Possible urgent symptom": "Posible síntoma urgente",
      "Readable values": "Valores legibles",
      "Readable report text": "Texto legible del informe",
      "Needs immediate attention": "Necesita atención inmediata",
      "High": "Alto",
      "Needs attention": "Necesita atención",
      "In a better range": "En un rango más favorable",
      "Above common reference target": "Por encima del objetivo de referencia habitual",
      "Above common target": "Por encima del objetivo habitual",
      "Clinician review important": "Es importante que lo revise un profesional",
      "Prediabetes range in many guidelines": "Rango de prediabetes según muchas guías",
      "Often considered in range": "Suele considerarse dentro del rango",
      "Urgent if confirmed with symptoms": "Urgente si se confirma con síntomas",
      "Urgent if confirmed": "Urgente si se confirma",
      "Needs tracking": "Necesita seguimiento",
      "No obvious issue in pasted text": "Sin problemas evidentes en el texto",
      "Mentioned": "Mencionado",
      "Not enough structured data": "No hay suficientes datos estructurados",
      "No results found": "No se encontraron resultados",
      "Needed": "Necesario",
      "In range discussion": "Dentro del rango, para comentar",
      "Clinician review": "Revisión profesional",
      "Urgent review": "Revisión urgente",
      "Routine follow-up": "Seguimiento de rutina",
      "The report text includes symptoms that should not wait for routine AI guidance.": "El texto del informe incluye síntomas que no deben esperar a una orientación de rutina.",
      "Vitamin D appears in the report text, but FollowThrough Health could not confidently read the value.": "La vitamina D aparece en el informe, pero FollowThrough Health no pudo leer el valor con seguridad.",
      "FollowThrough Health needs typed or pasted lab values to explain specific results.": "FollowThrough Health necesita los valores del laboratorio escritos o pegados para explicar resultados específicos.",
      "If these symptoms are happening now, seek emergency care or call local emergency services.": "Si estos síntomas están ocurriendo ahora, busque atención de emergencia o llame a los servicios de emergencia locales.",
      "Discuss heart-risk context, diet pattern, exercise, family history, and follow-up timing with a doctor.": "Hable con un médico sobre su riesgo cardíaco, su alimentación, el ejercicio, sus antecedentes familiares y cuándo hacer seguimiento.",
      "Ask whether fasting status, alcohol, refined carbs, medicines, or thyroid/metabolic factors could affect triglycerides.": "Pregunte si el ayuno, el alcohol, los carbohidratos refinados, los medicamentos o factores tiroideos o metabólicos podrían afectar sus triglicéridos.",
      "Track home blood pressure with time, position, cuff size, and symptoms before your visit.": "Antes de su consulta, registre su presión arterial en casa con la hora, la posición, el tamaño del brazalete y los síntomas.",
      "Paste key lab rows, values, units, and reference flags from the report.": "Pegue las filas principales del informe: valores, unidades e indicadores de referencia.",
      "Build meals around vegetables, foods like oats, beans and whole grains, lean protein, and healthier fats like olive oil and nuts unless your doctor gave different advice.": "Base sus comidas en verduras, alimentos como avena, frijoles y granos integrales, proteínas magras y grasas más saludables, como el aceite de oliva y las nueces, salvo que su médico le haya indicado otra cosa.",
      "Aim for consistent walking or movement you can repeat most days, adjusted for your doctor's guidance.": "Procure caminar o moverse de forma constante la mayoría de los días, según las indicaciones de su médico.",
      "Type or paste your lab results first, or press Try sample report.": "Escriba o pegue primero sus resultados, o pulse «Try sample report».",
      "Ask a licensed professional to review the original report.": "Pida a un médico autorizado que revise el informe original.",
      "What LDL goal is appropriate for me based on my age, family history, blood pressure, and other risks?": "¿Qué meta de LDL es adecuada para mí según mi edad, mis antecedentes familiares, mi presión arterial y otros riesgos?",
      "Does my A1C need repeat testing or a diabetes care plan?": "¿Necesito repetir la prueba de A1C o un plan de atención para la diabetes?",
      "What changes would help lower my A1C safely over the next 3 months?": "¿Qué cambios me ayudarían a bajar mi A1C de forma segura en los próximos 3 meses?",
      "Should I repeat my vitamin D test, and is this level a concern for me?": "¿Debo repetir la prueba de vitamina D o hablar sobre la dosis y la duración de un suplemento?",
      "Which results matter most for me, and when should I repeat labs?": "¿Qué resultados son más importantes para mí y cuándo debo repetir los análisis?",
      "Should I see primary care, a dietitian, or a specialist based on these results?": "Según estos resultados, ¿debo ver a mi médico de cabecera, a un nutricionista o a un especialista?",
      "Which values from my original report should I focus on first?": "¿En qué valores de mi informe original debo fijarme primero?",
      "Should any lab values be repeated or reviewed with more health history?": "¿Se debe repetir algún valor o revisarlo con más antecedentes de salud?",
      "Would primary care, a dietitian, pharmacist, or specialist be the right next step?": "¿El siguiente paso adecuado sería mi médico de cabecera, un nutricionista, un farmacéutico o un especialista?",
      "Marked critical by the lab": "Marcado como crítico por el laboratorio",
      "Above the lab's range": "Por encima del rango del laboratorio",
      "Far above the lab's range": "Muy por encima del rango del laboratorio",
      "Above the usual range": "Por encima del rango habitual",
      "Below the usual range": "Por debajo del rango habitual",
      "Far above the usual range": "Muy por encima del rango habitual",
      "Far below the usual range": "Muy por debajo del rango habitual",
      "Far below the lab's range": "Muy por debajo del rango del laboratorio",
      "Which results are far outside the range, and how soon should I be seen about them?": "¿Qué resultados están muy fuera del rango y qué tan pronto debo consultar por ellos?",
      "Below the lab's range": "Por debajo del rango del laboratorio",
      "Marked abnormal by the lab": "Marcado como anormal por el laboratorio",
      "Within the lab's range": "Dentro del rango del laboratorio",
      "Other tests": "Otras pruebas",
      "More than one result": "Más de un resultado",
      "My report shows more than one result for the same test. Which one is current, and do I need a repeat test?": "Mi informe muestra más de un resultado para la misma prueba. ¿Cuál es el actual y necesito repetir la prueba?",
      "Possible danger level": "Posible nivel de peligro",
      "No range to compare": "Sin rango para comparar",
      "Detected (usually negative)": "Detectado (normalmente negativo)",
      "Critical imaging result": "Resultado de imagen crítico",
      "Contact your doctor today": "Comuníquese hoy con su médico",
      "The report says a critical result was communicated to a doctor. If you have not heard from your doctor, contact them today.": "El informe dice que se comunicó un resultado crítico a un médico. Si su médico no le ha contactado, comuníquese hoy.",
      "Imaging report": "Informe de imagen",
      "Explained below": "Explicado abajo",
      "The report mentions a possible next step. What should I do, and how soon?": "El informe menciona un posible siguiente paso. ¿Qué debo hacer y con qué urgencia?",
      "What does the Impression mean for me in everyday terms?": "¿Qué significa la Impresión para mí en palabras sencillas?",
      "Does anything in this report need a follow-up scan or another test, and when?": "¿Algo de este informe necesita otro estudio o prueba de control, y cuándo?",
      "Is any finding related to the symptoms that led to this scan?": "¿Algún hallazgo está relacionado con los síntomas que motivaron este estudio?",
      "Which of my results outside the lab's range matter most, and do any need follow-up?": "¿Cuáles de mis resultados fuera del rango del laboratorio son más importantes y alguno necesita seguimiento?",
      "Bring the full report, and any earlier scans, to your appointment so your doctor can compare them.": "Lleve el informe completo y cualquier estudio anterior a su cita para que su médico pueda compararlos.",
    },
    patterns: [
      [/^Your report shows another (.+) result \((.+)\)\. This explanation uses the more concerning one\. Ask your doctor which result is current\.$/, "Su informe muestra otro resultado de $1 ($2). Esta explicación usa el más preocupante. Pregunte a su médico cuál es el resultado actual."],
      [/^LDL appears around (.+) mg\/dL\.$/, "El LDL aparece alrededor de $1 mg/dL."],
      [/^Total cholesterol appears around (.+) mg\/dL\.$/, "El colesterol total aparece alrededor de $1 mg/dL."],
      [/^Triglycerides appear around (.+) mg\/dL\.$/, "Los triglicéridos aparecen alrededor de $1 mg/dL."],
      [/^A1C appears around (.+)%\.$/, "La A1C aparece alrededor de $1 %."],
      [/^Systolic blood pressure appears around (.+)\.$/, "La presión arterial sistólica aparece alrededor de $1."],
      [/^Vitamin D appears around (.+)\.$/, "La vitamina D aparece alrededor de $1."],
      [/^(.+)\. The lab marked this result as critical\. Contact your doctor or the lab today\.$/, "$1. El laboratorio marcó este resultado como crítico. Comuníquese hoy con su médico o con el laboratorio."],
      [/^(.+); no range printed, compared with a general guide: (.+)\. Ask your doctor how soon they want to discuss this result\.$/, "$1; sin rango impreso, comparado con una guía general: $2. Pregunte a su médico cuándo quiere hablar de este resultado."],
      [/^(.+); no range printed, compared with a general guide: (.+)\.$/, "$1; sin rango impreso, comparado con una guía general: $2."],
      [/^(.+); lab range (.+)\. Ask your doctor how soon they want to discuss this result\.$/, "$1; rango del laboratorio $2. Pregunte a su médico cuándo quiere hablar de este resultado."],
      [/^(.+); lab range not printed\.$/, "$1; rango del laboratorio no impreso."],
      [/^(.+); general guide (.+)\. Labs often treat this level as urgent\. Contact your doctor today, or seek emergency care if you feel very unwell\.$/, "$1; guía general $2. Los laboratorios suelen considerar urgente este nivel. Comuníquese hoy con su médico o busque atención de emergencia si se siente muy mal."],
      [/^(.+); lab range not printed\. Labs often treat this level as urgent\. Contact your doctor today, or seek emergency care if you feel very unwell\.$/, "$1; rango del laboratorio no impreso. Los laboratorios suelen considerar urgente este nivel. Comuníquese hoy con su médico o busque atención de emergencia si se siente muy mal."],
      [/^(.+); lab range (.+)\. Labs often treat this level as urgent\. Contact your doctor today, or seek emergency care if you feel very unwell\.$/, "$1; rango del laboratorio $2. Los laboratorios suelen considerar urgente este nivel. Comuníquese hoy con su médico o busque atención de emergencia si se siente muy mal."],
      [/^FollowThrough Health read (\d+) results but found no range to compare one of them with\. Ask your doctor what range applies to you\.$/, "FollowThrough Health leyó $1 resultados, pero no encontró un rango para comparar uno de ellos. Pregunte a su médico qué rango le corresponde."],
      [/^FollowThrough Health read (\d+) results but found no range to compare (\d+) of them with\. Ask your doctor what range applies to you\.$/, "FollowThrough Health leyó $1 resultados, pero no encontró un rango para comparar $2 de ellos. Pregunte a su médico qué rango le corresponde."],
      [/^(.+); lab range (.+)\.$/, "$1; rango del laboratorio $2."],
      [/^All (\d+) tests read from your report are within the lab's ranges\.$/, "Las $1 pruebas leídas de su informe están dentro de los rangos del laboratorio."],
      [/^This looks like an? (.+) report\. FollowThrough Health explains the radiologist's words; it does not read the images\.$/, "Parece un informe de imagen ($1). FollowThrough Health explica las palabras del radiólogo; no lee las imágenes."],
    ],
  },
};

const REPORT_UI_EN = {
  eyebrow: "FollowThrough Health explanation",
  title: "Your report is ready",
  found: (count) => `FollowThrough Health found ${count} discussion point${count === 1 ? "" : "s"} in the readable report text.`,
  detectedValues: "Numbers read from your report",
  keyFindings: "Key findings",
  suggestions: "Wellness suggestions",
  questions: "Questions for your doctor",
  nextStep: "Next step",
  ask: "Ask",
  safetyTitle: "Safety note",
  safetyText: "This is not a diagnosis or treatment plan. A licensed professional should interpret your original report with your full history.",
  copySummary: "Copy summary",
  shareSummary: "Share summary",
  doctorBrief: "Print questions for your visit",
  packetPdf: "PDF for your doctor",
  shareDoctor: "Send a link to your doctor",
  listen: "Listen",
  stopListening: "Stop",
  saveToTrends: "Save to my lab tracker",
  copyQuestions: "Copy questions",
  copyPlan: "Copy plan",
  draftNotice: "",
  helpfulQuestion: "Was this explanation helpful?",
  helpfulYes: "Yes",
  helpfulNo: "No",
  helpfulMore: "Thank you. What would make it better? (optional)",
  helpfulPlaceholder: "Please leave out names and medical details.",
  helpfulSend: "Send",
  helpfulSent: "Thank you for helping us improve FollowThrough Health.",
  helpfulOffline: "Thank you. FollowThrough Health could not be reached just now, so nothing was sent.",
  earlyAccessLink: "Want new features first? Join early access",
  nextUrgent: "Contact your doctor today. If you feel very unwell, seek emergency care.",
  nextReview: "Some results are well outside the lab's range. Share this report with your doctor and ask how soon they want to talk about it.",
  nextAttention: "Bring these results up at your next visit.",
  nextRoutine: "Nothing urgent stands out. Keep this for your next checkup.",
  allTests: (count, outside) => `${count} test${count === 1 ? "" : "s"}${outside ? ` · ${outside} outside the range` : " · all within range"}`,
  showDetails: "Tap to open",
};

// Personal plan built from a person's own report values, using published public
// guidelines. Education only: it never names medicines or doses, and it gives
// no exercise plan when the report suggests urgent care.
// Generated from carewise-mobile-app/src/personalPlan.ts; keep the two identical.
const PLAN_TEXT = {
    en: {
        title: "Your plan for the next 4 weeks",
        whyLabel: "Why",
        sourceLabel: "Source",
        food: "Food",
        move: "Movement",
        track: "Track",
        safety: "Before you start",
        heartFat: "Cut back on fats found in foods like butter, fatty meat and cheese: cook with olive or canola oil, and choose fish, beans, skinless chicken or low-fat dairy more often.",
        heartFiber: "Eat fiber from foods like oats, beans and apples every day.",
        heartFish: "Eat fish such as salmon or sardines about twice a week.",
        trigSugar: "Cut back on sugary drinks, sweets and white bread, rice or pasta; choose whole grains instead.",
        trigAlcohol: "Limit alcohol, which can raise triglycerides.",
        a1cPlate: "Fill half your plate with vegetables, one quarter with protein, and one quarter with whole grains or other starchy foods.",
        a1cDrinks: "Drink water or unsweetened tea or coffee instead of soda and juice.",
        a1cWeight: "If you are overweight, losing 5 to 7% of your body weight can lower your chance of type 2 diabetes.",
        kidneyPotassium: "Your potassium or kidney result is outside the lab's range. Ask your doctor or a kidney dietitian before eating more fruit, vegetables, beans, lentils, nuts or dairy: many are high in potassium.",
        bpDash: "Eat more vegetables, fruits and whole grains while cutting back on salt.",
        bpSalt: "Keep salt (sodium) under 2,300 mg a day; check labels on bread, soups, sauces and restaurant food.",
        vitdFood: "Include vitamin D foods such as fatty fish, eggs, and fortified milk or cereal.",
        balanced: "Keep a balanced pattern: vegetables and fruit at most meals, whole grains, and protein from fish, beans, nuts or poultry.",
        move150: "Aim for 150 minutes a week of moderate activity, such as brisk walking for 30 minutes on 5 days.",
        moveStrength: "Add muscle-strengthening activity, like bodyweight exercises or resistance bands, on 2 days a week.",
        moveStart: "If you are not active now, start with 10 minutes a day and add a few minutes each week.",
        moveMeals: "A short walk after meals can help keep blood sugar steadier.",
        moveAsk: "Ask your doctor what level of activity is safe for you, especially if you have chest pain, dizziness or heart disease.",
        urgentMove: "Do not start a new exercise plan now. The report mentions urgent symptoms, a critical lab result or very high blood pressure: get medical care first.",
        trackBp: "Check your blood pressure at home a few times a week and bring the readings to your visit.",
        trackA1c: "Ask your doctor when to repeat your A1C test.",
        trackLipids: "Ask your doctor when to repeat your cholesterol test.",
        trackDiary: "Write down what you eat and how much you move for one week before your next visit.",
        safetyAsk: "If you take medicines, are pregnant, or have kidney disease, diabetes or an eating disorder, ask your doctor before changing your diet or exercise.",
        safetyVitd: "Ask your doctor before starting a vitamin D supplement or choosing a dose.",
        safetyGeneral: "This plan is general education based on public guidelines, not a prescription.",
        reactions: (names) => `Your health record says these did not suit you: ${names}. Check new foods and supplements against it.`,
        whyLdl: (v) => `Your LDL is ${v} mg/dL (130 or higher).`,
        whyTotal: (v) => `Your total cholesterol is ${v} mg/dL (200 or higher).`,
        whyTrig: (v) => `Your triglycerides are ${v} mg/dL (150 or higher).`,
        whyA1c: (v) => `Your A1C is ${v}% (${v >= 6.5 ? "6.5" : "5.7"}% or higher).`,
        whyBp: (v) => `Your blood pressure is ${v} (130/80 or higher).`,
        whyVitd: (v) => `Your vitamin D is ${v} ng/mL (below 30).`,
        whyAdults: "Recommended for most adults."
    },
    es: {
        title: "Su plan para las próximas 4 semanas",
        whyLabel: "Por qué",
        sourceLabel: "Fuente",
        food: "Comida",
        move: "Actividad física",
        track: "Seguimiento",
        safety: "Antes de empezar",
        heartFat: "Coma menos grasas de alimentos como la mantequilla, la carne grasosa y el queso: cocine con aceite de oliva o de canola, y elija pescado, frijoles, pollo sin piel o lácteos bajos en grasa más a menudo.",
        heartFiber: "Coma cada día fibra de alimentos como la avena, los frijoles y las manzanas.",
        heartFish: "Coma pescado, como salmón o sardinas, unas dos veces por semana.",
        trigSugar: "Reduzca las bebidas azucaradas, los dulces y el pan, arroz o pasta blancos; elija granos integrales.",
        trigAlcohol: "Limite el alcohol, que puede subir los triglicéridos.",
        a1cPlate: "Llene la mitad del plato con verduras, un cuarto con proteína y un cuarto con granos integrales u otros alimentos con almidón.",
        a1cDrinks: "Tome agua, o té o café sin azúcar, en lugar de refrescos y jugos.",
        a1cWeight: "Si tiene sobrepeso, perder del 5 al 7 % de su peso puede reducir la probabilidad de diabetes tipo 2.",
        kidneyPotassium: "Su resultado de potasio o de riñón está fuera del rango del laboratorio. Pregunte a su médico o a un dietista renal antes de comer más fruta, verduras, frijoles, lentejas, nueces o lácteos: muchos tienen mucho potasio.",
        bpDash: "Coma más verduras, frutas y granos integrales, y menos sal.",
        bpSalt: "Mantenga la sal (sodio) por debajo de 2,300 mg al día; revise las etiquetas del pan, sopas, salsas y comida de restaurante.",
        vitdFood: "Incluya alimentos con vitamina D, como pescado graso, huevos y leche o cereal fortificados.",
        balanced: "Mantenga un patrón equilibrado: verduras y fruta en la mayoría de las comidas, granos integrales y proteína de pescado, frijoles, nueces o pollo.",
        move150: "Intente hacer 150 minutos a la semana de actividad moderada, como caminar a paso rápido 30 minutos 5 días.",
        moveStrength: "Añada ejercicios para fortalecer los músculos, con su propio peso o bandas elásticas, 2 días a la semana.",
        moveStart: "Si ahora no hace actividad, empiece con 10 minutos al día y añada unos minutos cada semana.",
        moveMeals: "Una caminata corta después de comer puede ayudar a mantener el azúcar en sangre más estable.",
        moveAsk: "Pregunte a su médico qué nivel de actividad es seguro para usted, sobre todo si tiene dolor en el pecho, mareos o enfermedad del corazón.",
        urgentMove: "No empiece ahora un nuevo plan de ejercicio. El informe menciona síntomas urgentes, un resultado crítico de laboratorio o presión arterial muy alta: busque atención médica primero.",
        trackBp: "Mida su presión arterial en casa algunas veces por semana y lleve las lecturas a su cita.",
        trackA1c: "Pregunte a su médico cuándo repetir su prueba de A1C.",
        trackLipids: "Pregunte a su médico cuándo repetir su prueba de colesterol.",
        trackDiary: "Anote lo que come y cuánto se mueve durante una semana antes de su próxima cita.",
        safetyAsk: "Si toma medicamentos, está embarazada o tiene enfermedad renal, diabetes o un trastorno alimentario, consulte a su médico antes de cambiar su dieta o ejercicio.",
        safetyVitd: "Consulte a su médico antes de empezar un suplemento de vitamina D o elegir una dosis.",
        safetyGeneral: "Este plan es educación general basada en guías públicas, no una receta médica.",
        reactions: (names) => `Su historial dice que esto no le sentó bien: ${names}. Revise los alimentos y suplementos nuevos con esa lista.`,
        whyLdl: (v) => `Su LDL es ${v} mg/dL (130 o más).`,
        whyTotal: (v) => `Su colesterol total es ${v} mg/dL (200 o más).`,
        whyTrig: (v) => `Sus triglicéridos son ${v} mg/dL (150 o más).`,
        whyA1c: (v) => `Su A1C es ${v} % (${v >= 6.5 ? "6.5" : "5.7"} % o más).`,
        whyBp: (v) => `Su presión arterial es ${v} (130/80 o más).`,
        whyVitd: (v) => `Su vitamina D es ${v} ng/mL (menos de 30).`,
        whyAdults: "Recomendado para la mayoría de los adultos."
    }
};
const SOURCES = {
    aha: "American Heart Association",
    ada: "American Diabetes Association",
    cdcDpp: "CDC National Diabetes Prevention Program",
    dash: "NHLBI DASH eating plan",
    nih: "NIH Office of Dietary Supplements",
    dga: "Dietary Guidelines for Americans",
    cdcActivity: "CDC Physical Activity Guidelines"
};
function planNumber(values, label) {
    const found = values.find((item) => item.label === label);
    let value = found ? Number(found.value) : NaN;
    // Plan rules use ng/mL for vitamin D; convert nmol/L results.
    if (label === "Vitamin D" && /nmol/i.test(found?.unit || ""))
        value = Math.round((value / 2.496) * 10) / 10;
    return Number.isFinite(value) ? value : null;
}
function buildPersonalPlan(analysis, language = "en", reactions = []) {
    const t = PLAN_TEXT[language] || PLAN_TEXT.en;
    const values = analysis.labValues || [];
    const ldl = planNumber(values, "LDL cholesterol");
    const total = planNumber(values, "Total cholesterol");
    const trig = planNumber(values, "Triglycerides");
    const a1c = planNumber(values, "A1C");
    const vitd = planNumber(values, "Vitamin D");
    const bpText = String(values.find((item) => item.label === "Blood pressure")?.value ?? "");
    const [systolic, diastolic] = bpText.split("/").map(Number);
    const highBp = (Number.isFinite(systolic) && systolic >= 130) || (Number.isFinite(diastolic) && diastolic >= 80);
    const urgent = analysis.riskLevel === "urgent" || (Number.isFinite(systolic) && systolic >= 180);
    const heart = (ldl !== null && ldl >= 130) || (total !== null && total >= 200);
    const heartWhy = ldl !== null && ldl >= 130 ? t.whyLdl(ldl) : total !== null ? t.whyTotal(total) : "";
    // High potassium or reduced kidney function: potassium-rich foods need a clinician's OK first.
    const kidney = (analysis.panelResults || []).some((item) => (item.key === "potassium" && (item.status === "above" || item.status === "critical")) || (item.key === "creatinine" && (item.status === "above" || item.status === "critical")) || (item.key === "egfr" && (item.status === "below" || item.status === "critical")));
    const food = kidney ? [{ text: t.kidneyPotassium }] : [];
    if (heart) {
        food.push({ text: t.heartFat, why: heartWhy, source: SOURCES.aha });
        food.push({ text: t.heartFiber, why: heartWhy, source: SOURCES.aha });
        food.push({ text: t.heartFish, why: heartWhy, source: SOURCES.aha });
    }
    if (trig !== null && trig >= 150) {
        food.push({ text: t.trigSugar, why: t.whyTrig(trig), source: SOURCES.aha });
        food.push({ text: t.trigAlcohol, why: t.whyTrig(trig), source: SOURCES.aha });
    }
    if (a1c !== null && a1c >= 5.7) {
        food.push({ text: t.a1cPlate, why: t.whyA1c(a1c), source: SOURCES.ada });
        food.push({ text: t.a1cDrinks, why: t.whyA1c(a1c), source: SOURCES.ada });
        if (a1c < 6.5)
            food.push({ text: t.a1cWeight, why: t.whyA1c(a1c), source: SOURCES.cdcDpp });
    }
    if (highBp) {
        if (!kidney)
            food.push({ text: t.bpDash, why: t.whyBp(bpText), source: SOURCES.dash });
        food.push({ text: t.bpSalt, why: t.whyBp(bpText), source: SOURCES.aha });
    }
    if (vitd !== null && vitd < 30)
        food.push({ text: t.vitdFood, why: t.whyVitd(vitd), source: SOURCES.nih });
    if (!food.length)
        food.push({ text: t.balanced, source: SOURCES.dga });
    const move = urgent
        ? [{ text: t.urgentMove }]
        : [
            { text: t.move150, why: t.whyAdults, source: SOURCES.cdcActivity },
            { text: t.moveStrength, why: t.whyAdults, source: SOURCES.cdcActivity },
            { text: t.moveStart, source: SOURCES.cdcActivity },
            ...(a1c !== null && a1c >= 5.7 ? [{ text: t.moveMeals, why: t.whyA1c(a1c), source: SOURCES.ada }] : []),
            ...(heart || highBp ? [{ text: t.moveAsk }] : [])
        ];
    const track = [];
    if (highBp)
        track.push({ text: t.trackBp, why: t.whyBp(bpText), source: SOURCES.aha });
    if (a1c !== null && a1c >= 5.7)
        track.push({ text: t.trackA1c, why: t.whyA1c(a1c) });
    if (heart || (trig !== null && trig >= 150))
        track.push({ text: t.trackLipids, why: heartWhy || (trig !== null ? t.whyTrig(trig) : "") });
    track.push({ text: t.trackDiary });
    const safety = [{ text: t.safetyAsk }];
    if (vitd !== null && vitd < 30)
        safety.push({ text: t.safetyVitd });
    const reactionNames = reactions.map((name) => String(name).trim()).filter(Boolean).slice(0, 8);
    if (reactionNames.length)
        safety.push({ text: t.reactions(reactionNames.join(", ")) });
    safety.push({ text: t.safetyGeneral });
    return {
        title: t.title,
        urgent,
        whyLabel: t.whyLabel,
        sourceLabel: t.sourceLabel,
        sections: [
            { key: "food", title: t.food, items: food },
            { key: "move", title: t.move, items: move },
            { key: "track", title: t.track, items: track },
            { key: "safety", title: t.safety, items: safety }
        ]
    };
}

const defaultBackendBaseUrl = "https://carewise-api.onrender.com";
let backendBaseUrl = localStorage.getItem("carewiseApiUrl") || defaultBackendBaseUrl;
let backendFeatures = {};
let backendReadiness = {};
let subscriptionPlans = [];

fetch("disease_precaution_diet_matrix.json")
  .then((response) => response.json())
  .then((plans) => {
    diseaseCarePlans = plans;
  })
  .catch(() => {
    diseaseCarePlans = [];
  });

// Old prototype panels were removed from the page; their status lines write to a
// detached element so the remaining code keeps working without them.
function setFieldValue(selector, value) {
  const field = document.querySelector(selector);
  if (field) field.value = value;
}

function detachedElement() {
  return document.createElement("div");
}

const form = document.querySelector("#patient-form");
const results = document.querySelector("#results");
const apiUrlInput = document.querySelector("#api-url");
const authBadge = document.querySelector("#auth-badge");
const authStatus = document.querySelector("#auth-status");
const signedInLabel = document.querySelector("#signed-in-label");
const signedInDetail = document.querySelector("#signed-in-detail");
const backendBadge = document.querySelector("#backend-badge") || detachedElement();
const backendStatus = document.querySelector("#backend-status") || detachedElement();
const reportBadge = document.querySelector("#report-badge");
const reportStatus = document.querySelector("#report-status");
const ocrStatus = document.querySelector("#ocr-status");
const reportResults = document.querySelector("#report-results");
// Buttons inside the results (PDF, copy, save, remove) report back in the status line at the top of the
// form, which is far above them on a long report. Show the same words next to the part that was used.
// The copy is aria-hidden: screen readers already hear the status line, so it is not announced twice.
let resultStatusTarget = null;
reportResults?.addEventListener("click", (event) => {
  const action = event.target.closest?.("[data-report-action], button");
  const section = action?.closest(".result-save, .result-privacy, section");
  // Fifteen seconds covers a slow save or share finishing after "Saving…".
  resultStatusTarget = section ? { section, until: Date.now() + 15000 } : null;
}, true);
if (reportStatus && typeof MutationObserver === "function") {
  new MutationObserver(() => {
    if (!resultStatusTarget || Date.now() > resultStatusTarget.until) return;
    const { section } = resultStatusTarget;
    if (!section?.isConnected || !reportResults.contains(section)) return;
    let local = section.querySelector(":scope > .result-local-status");
    if (!local) {
      local = Object.assign(document.createElement("p"), { className: "result-local-status" });
      local.setAttribute("aria-hidden", "true");
      section.appendChild(local);
    }
    local.textContent = reportStatus.textContent;
  }).observe(reportStatus, { childList: true, characterData: true, subtree: true });
}
const reportQuestion = document.querySelector("#report-question");
const reportAnswer = document.querySelector("#report-answer");
const reportEvalResults = document.querySelector("#report-eval-results");
const reportEvalStatus = document.querySelector("#report-eval-status");
const labTrendStatus = document.querySelector("#lab-trend-status");
const labTrendList = document.querySelector("#lab-trend-list");
const paymentBadge = document.querySelector("#payment-badge") || detachedElement();
const paymentStatus = document.querySelector("#payment-status") || detachedElement();
const dashboardStats = document.querySelector("#dashboard-stats") || detachedElement();
const profileStatus = document.querySelector("#profile-status");
const reportHistoryList = document.querySelector(".v1-history-list");
const savedPlans = document.querySelector("#saved-plans");
const mealPlannerStatus = document.querySelector("#meal-planner-status");
const mealPlanList = document.querySelector("#meal-plan-list");
const symptomStatus = document.querySelector("#symptom-status");
const symptomList = document.querySelector("#symptom-list");
const safetyCheckStatus = document.querySelector("#safety-check-status");
const safetyCheckList = document.querySelector("#safety-check-list");
const checkinStatus = document.querySelector("#checkin-status");
const checkinHistory = document.querySelector("#checkin-history");
const goalStatus = document.querySelector("#goal-status");
const goalList = document.querySelector("#goal-list");
const barrierStatus = document.querySelector("#barrier-status");
const barrierList = document.querySelector("#barrier-list");
const reminderStatus = document.querySelector("#reminder-status");
const reminderList = document.querySelector("#reminder-list");
const monthlyCalendarStatus = document.querySelector("#monthly-calendar-status");
const monthlyCalendarList = document.querySelector("#monthly-calendar-list");
const navigationStatus = document.querySelector("#navigation-status");
const navigationList = document.querySelector("#navigation-list");
const careTeamStatus = document.querySelector("#care-team-status");
const careTeamList = document.querySelector("#care-team-list");
const visitBriefStatus = document.querySelector("#visit-brief-status");
const visitBriefList = document.querySelector("#visit-brief-list");
const visitBriefOutput = document.querySelector("#visit-brief-output");
const visitBriefReadiness = document.querySelector("#visit-brief-readiness");
const carePacketStatus = document.querySelector("#care-packet-status");
const carePacketList = document.querySelector("#care-packet-list");
const carePacketOutput = document.querySelector("#care-packet-output");
const carePacketReadiness = document.querySelector("#care-packet-readiness");
const supportStatus = document.querySelector("#support-status") || detachedElement();
const supportList = document.querySelector("#support-list") || detachedElement();
const qaStatus = document.querySelector("#qa-status") || detachedElement();
const qaResults = document.querySelector("#qa-results") || detachedElement();
const medicationStatus = document.querySelector("#medication-status");
const medicationList = document.querySelector("#medication-list");
const reviewQueue = document.querySelector("#review-queue") || detachedElement();
const reviewStatus = document.querySelector("#review-status") || detachedElement();
const reviewFilters = document.querySelectorAll("[data-review-filter]");
const reviewSyncSummary = document.querySelector("#review-sync-summary") || detachedElement();
const reviewDemoStatus = document.querySelector("#review-demo-status") || detachedElement();
const reviewDemoChecklist = document.querySelector("#review-demo-checklist") || detachedElement();
const reviewDemoGuidance = document.querySelector("#review-demo-guidance") || detachedElement();
const reviewDemoOutcome = document.querySelector("#review-demo-outcome") || detachedElement();
const reviewDemoTimeline = document.querySelector("#review-demo-timeline") || detachedElement();
const auditTrail = document.querySelector("#audit-trail") || detachedElement();
const exportStatus = document.querySelector("#export-status") || detachedElement();
const exportOutput = document.querySelector("#export-output") || detachedElement();
const exportSummary = document.querySelector("#export-summary") || detachedElement();
const securityReadiness = document.querySelector("#security-readiness") || detachedElement();
const networkStatus = document.querySelector("#network-status");
const installAppButton = document.querySelector("#install-app");
const homeReadiness = document.querySelector("#home-readiness");
const launchProof = document.querySelector("#launch-proof") || detachedElement();
const launchProofStatus = document.querySelector("#launch-proof-status") || detachedElement();
const preflightReport = document.querySelector("#preflight-report") || detachedElement();
const preflightStatus = document.querySelector("#preflight-status") || detachedElement();
const storeDisclosureOutput = document.querySelector("#store-disclosure-output") || detachedElement();
const storeDisclosureStatus = document.querySelector("#store-disclosure-status") || detachedElement();
const demoScriptResults = document.querySelector("#demo-script-results") || detachedElement();
const demoScriptStatus = document.querySelector("#demo-script-status") || detachedElement();
const investorBriefOutput = document.querySelector("#investor-brief-output") || detachedElement();
const investorBriefStatus = document.querySelector("#investor-brief-status") || detachedElement();
const pilotLeads = document.querySelector("#pilot-leads") || detachedElement();
const pilotStatus = document.querySelector("#pilot-status") || detachedElement();
let deferredInstallPrompt = null;
let activeReviewFilter = "all";

loadProfile();
loadConsent();
initializeCheckinDate();
initializeSymptomDate();
renderSavedPlans();
renderSymptomTimeline();
renderCheckins();
renderGoals();
renderBarriers();
renderReminders();
initializeMonthlyCalendarDate();
renderMonthlyCalendars();
renderNavigationPrep();
renderCareTeamContacts();
renderVisitBriefs();
renderCarePackets();
renderSupportRequests();
renderQaReport();
renderMedications();
renderSafetyChecks();
renderReviewQueue();
renderAuditTrail();
renderReportHistory();
initializeLabDate();
renderLabTrends();
renderDashboardStats();
renderMealPlans();
renderReviewDemoChecklist();
renderReviewDemoOutcome();
renderReviewDemoTimeline();
renderLaunchProof();
renderDemoScript();
renderPilotLeads();
initializeAccountPanel();
initializeInstallAndNetworkStatus();
initializeWorkspaceNavigation();
wakeBackendOnLoad();

document.querySelector("#signup")?.addEventListener("click", () => {
  signup();
});

document.querySelector("#tf-login-submit")?.addEventListener("click", submitTwoFactorCode);
document.querySelector("#tf-login-code")?.addEventListener("keydown", (event) => { if (event.key === "Enter") submitTwoFactorCode(); });
document.querySelector("#login")?.addEventListener("click", () => {
  login();
});

document.querySelector("#logout")?.addEventListener("click", () => {
  logout();
});

document.querySelector("#delete-account")?.addEventListener("click", () => {
  deleteAccount();
});

document.querySelector("#fill-clinician-account")?.addEventListener("click", () => {
  fillTeamAccount("clinician");
});

document.querySelector("#fill-admin-account")?.addEventListener("click", () => {
  fillTeamAccount("admin");
});

document.querySelector("#record-consent")?.addEventListener("click", () => {
  recordConsentToBackend(true);
});

document.querySelector("#request-email-verification")?.addEventListener("click", () => {
  requestEmailVerification();
});

document.querySelector("#confirm-email-verification")?.addEventListener("click", () => {
  confirmEmailVerification();
});

document.querySelector("#password-reset")?.addEventListener("click", () => {
  requestPasswordReset();
});

document.querySelector("#confirm-password-reset")?.addEventListener("click", () => {
  confirmPasswordReset();
});

apiUrlInput.addEventListener("change", () => {
  backendBaseUrl = apiUrlInput.value.trim() || defaultBackendBaseUrl;
  localStorage.setItem("carewiseApiUrl", backendBaseUrl);
  checkBackend(true);
});

document.querySelector("#check-backend")?.addEventListener("click", () => {
  checkBackend(true);
});

document.querySelector("#sync-profile")?.addEventListener("click", () => {
  syncProfileToBackend();
});

document.querySelector("#copy-launch-proof")?.addEventListener("click", () => {
  copyLaunchProof();
});

document.querySelector("#refresh-launch-proof")?.addEventListener("click", async () => {
  launchProofStatus.textContent = "Refreshing live proof checks.";
  await checkBackend(false);
  renderLaunchProof();
  launchProofStatus.textContent = "Launch proof refreshed.";
});

document.querySelector("#run-preflight")?.addEventListener("click", () => {
  runLaunchPreflight();
});

document.querySelector("#copy-store-disclosure")?.addEventListener("click", () => {
  copyStoreDisclosure();
});

document.querySelector("#build-demo-script")?.addEventListener("click", () => {
  buildDemoScript();
});

document.querySelector("#copy-demo-script")?.addEventListener("click", () => {
  copyDemoScript();
});

document.querySelector("#generate-investor-brief")?.addEventListener("click", () => {
  generateInvestorBrief();
});

document.querySelector("#save-pilot-lead")?.addEventListener("click", () => {
  savePilotLead();
});

document.querySelector("#add-sample-pilot")?.addEventListener("click", () => {
  fillSamplePilotLead();
});

document.querySelector("#copy-pilot-list")?.addEventListener("click", () => {
  copyPilotList();
});

document.querySelector("#upload-report")?.addEventListener("click", () => {
  uploadReport();
});

document.querySelector("#history-person-filter")?.addEventListener("change", () => {
  renderReportHistory();
});

document.querySelector("#report-file")?.addEventListener("change", () => {
  handleReportFileSelection();
});

// The homepage drop box hands the file to the same reader as the Upload screen.
function startFromHeroFile(file) {
  const target = document.querySelector("#report-file");
  if (!file || !target || typeof DataTransfer !== "function") {
    location.hash = "#report-title";
    return;
  }
  const transfer = new DataTransfer();
  transfer.items.add(file);
  target.files = transfer.files;
  location.hash = "#report-title";
  target.dispatchEvent(new Event("change", { bubbles: true }));
}

document.querySelector("#hero-report-file")?.addEventListener("change", (event) => {
  startFromHeroFile(event.target.files?.[0]);
});

const composerDrop = document.querySelector(".composer-drop");
composerDrop?.addEventListener("dragover", (event) => {
  event.preventDefault();
  composerDrop.classList.add("is-over");
});
composerDrop?.addEventListener("dragleave", () => composerDrop.classList.remove("is-over"));
composerDrop?.addEventListener("drop", (event) => {
  event.preventDefault();
  composerDrop.classList.remove("is-over");
  startFromHeroFile(event.dataTransfer?.files?.[0]);
});

const heroDrop = document.querySelector("#hero-drop");
heroDrop?.addEventListener("dragover", (event) => {
  event.preventDefault();
  heroDrop.classList.add("is-over");
});
heroDrop?.addEventListener("dragleave", () => heroDrop.classList.remove("is-over"));
heroDrop?.addEventListener("drop", (event) => {
  event.preventDefault();
  heroDrop.classList.remove("is-over");
  startFromHeroFile(event.dataTransfer?.files?.[0]);
});

document.querySelector("#analyze-report")?.addEventListener("click", () => {
  trackReportUsage("upload_started");
  analyzeAndShowReport();
});

// Runs the analysis and brings the result into view, so people see the
// explanation without hunting for it below the form.
async function analyzeAndShowReport() {
  await analyzeLatestReport();
  scrollBelowHeader(document.querySelector("#report-results .v1-result-card"));
  // Keyboard and screen-reader users land on the result too, not back on the button.
  document.querySelector("#result-ready-title")?.focus({ preventScroll: true });
}

// Scrolls an element to just below the sticky header and tab bar, which would otherwise cover its heading.
function scrollBelowHeader(element) {
  if (!element) return;
  const header = [".topbar", ".quick-nav"].reduce((height, selector) => {
    const bar = document.querySelector(selector);
    const style = bar && getComputedStyle(bar);
    return style && style.position === "sticky" && bar.offsetHeight ? Math.max(height, (parseFloat(style.top) || 0) + bar.offsetHeight) : height;
  }, 0);
  window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + window.scrollY - header - 16), behavior: "smooth" });
}

document.querySelector("#load-reports")?.addEventListener("click", () => {
  loadReports();
});

document.querySelector("#ask-report-question")?.addEventListener("click", () => {
  answerReportQuestion();
});

reportResults?.addEventListener("change", (event) => {
  if (event.target.matches("[data-report-language]")) setReportLanguage(event.target.value);
});

reportResults?.addEventListener("click", (event) => {
  const action = event.target.closest("[data-report-action]")?.dataset.reportAction;
  // While a number read from a photo waits for confirmation, nothing built from it is copied,
  // shared, printed or saved, so a misread value cannot reach trends or a doctor.
  if (["copy-summary", "share-summary", "doctor-brief", "packet-pdf", "share-doctor", "save-detected-values"].includes(action) && unsureOcrKeys().length) {
    reportStatus.textContent = reportLanguage === "es"
      ? "Primero confirme los números marcados como \"Revise este número\"; luego podrá copiar, compartir o guardar."
      : "Confirm the numbers marked \"Check this number\" first; then you can copy, share or save.";
    return;
  }
  if (action === "copy-summary") copyReportSummary();
  if (action === "share-summary") shareReportSummary();
  if (action === "copy-questions") { copyReportQuestions(); trackReportUsage("questions_copied"); }
  if (action === "copy-plan") copyPersonalPlan();
  if (action === "doctor-brief") openDoctorBrief();
  if (action === "packet-pdf") downloadSharePacketPdf();
  if (action === "share-doctor") window.openDoctorShare?.();
  if (action === "listen") toggleListen(event.target.closest("[data-report-action]"));
  const sourcePage = event.target.closest("[data-source-line]");
  if (sourcePage) showSourcePage(sourcePage.dataset.sourceLine).catch(() => {
    reportStatus.textContent = reportLanguage === "es" ? "No se pudo mostrar la página. La línea de su informe sigue en la tarjeta." : "We couldn't show the page. The line from your report is still on the card.";
  });
  if (action === "check-numbers") {
    const box = document.querySelector("#ocr-checks");
    box?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    box?.querySelector("button")?.focus({ preventScroll: true });
  }
  if (action === "lab-reminder") {
    // The date comes from the person's doctor; FollowThrough Health never picks one.
    const date = reportResults.querySelector("[data-lab-reminder]")?.value;
    if (!date) reportStatus.textContent = VIEW_TEXT[reportLanguage === "es" ? "es" : "en"].reminderNeedDate;
    else downloadLabReminder(date);
  }
  if (action === "save-detected-values") saveDetectedValuesToTrends();
  if (action === "open-history") openReportHistoryItem(event.target.closest("[data-report-id]")?.dataset.reportId || "");
});

reportHistoryList?.addEventListener("click", (event) => {
  const action = event.target.closest("[data-report-action]")?.dataset.reportAction;
  if (action === "open-history") openReportHistoryItem(event.target.closest("[data-report-id]")?.dataset.reportId || "");
});

document.querySelector("#run-report-eval")?.addEventListener("click", () => {
  runReportSafetyEvaluation();
});

document.querySelector("#copy-report-eval")?.addEventListener("click", () => {
  copyReportEvaluation();
});

document.querySelector("#sample-lab-trend")?.addEventListener("click", () => {
  fillSampleLabTrends();
});

document.querySelector("#save-lab-trend")?.addEventListener("click", () => {
  saveLabTrend();
});

document.querySelector("#copy-lab-trends")?.addEventListener("click", () => {
  copyLabTrends();
});

document.querySelector("#load-lab-trends")?.addEventListener("click", () => {
  loadLabTrendsFromBackend();
});

document.querySelector("#clear-lab-trends")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseLabTrends");
  renderLabTrends();
  labTrendStatus.textContent = "Lab values cleared.";
});

document.querySelector("#sample-meal-plan")?.addEventListener("click", () => {
  fillSampleMealPlanPreferences();
});

document.querySelector("#build-meal-plan")?.addEventListener("click", () => {
  buildMealPlan();
});

document.querySelector("#copy-meal-plan")?.addEventListener("click", () => {
  copyMealPlan();
});

document.querySelector("#clear-meal-plans")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseMealPlans");
  renderMealPlans();
  mealPlannerStatus.textContent = "Meal plans cleared.";
});

document.querySelector("#sample-safety-check")?.addEventListener("click", () => {
  addSampleSafetyData();
});

document.querySelector("#run-safety-check")?.addEventListener("click", () => {
  runSafetyCheck();
});

document.querySelector("#copy-safety-check")?.addEventListener("click", () => {
  copySafetyCheck();
});

document.querySelector("#clear-safety-checks")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseSafetyChecks");
  renderSafetyChecks();
  safetyCheckStatus.textContent = "Safety check history cleared.";
});

document.querySelector("#sample-symptom")?.addEventListener("click", () => {
  fillSampleSymptom();
});

document.querySelector("#save-symptom")?.addEventListener("click", () => {
  saveSymptomEntry();
});

document.querySelector("#copy-symptoms")?.addEventListener("click", () => {
  copySymptomTimeline();
});

document.querySelector("#clear-symptoms")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseSymptomTimeline");
  renderSymptomTimeline();
  symptomStatus.textContent = "Symptom timeline cleared.";
});

document.querySelector("#sample-goal")?.addEventListener("click", () => {
  fillSampleGoal();
});

document.querySelector("#save-goal")?.addEventListener("click", () => {
  saveGoal();
});

document.querySelector("#copy-goals")?.addEventListener("click", () => {
  copyGoals();
});

document.querySelector("#clear-goals")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseGoals");
  renderGoals();
  goalStatus.textContent = "Weekly goals cleared.";
});

document.querySelector("#sample-barrier")?.addEventListener("click", () => {
  fillSampleBarrier();
});

document.querySelector("#save-barrier")?.addEventListener("click", () => {
  saveBarrier();
});

document.querySelector("#copy-barriers")?.addEventListener("click", () => {
  copyBarriers();
});

document.querySelector("#clear-barriers")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseBarriers");
  renderBarriers();
  barrierStatus.textContent = "Barrier list cleared.";
});

document.querySelector("#sample-reminder")?.addEventListener("click", () => {
  fillSampleReminder();
});

document.querySelector("#save-reminder")?.addEventListener("click", () => {
  saveReminder();
});

document.querySelector("#copy-reminders")?.addEventListener("click", () => {
  copyReminders();
});

document.querySelector("#clear-reminders")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseReminders");
  renderReminders();
  reminderStatus.textContent = "Reminder plan cleared.";
});

document.querySelector("#sample-monthly-calendar")?.addEventListener("click", () => {
  fillSampleMonthlyCalendar();
});

document.querySelector("#build-monthly-calendar")?.addEventListener("click", () => {
  buildMonthlyCalendar();
});

document.querySelector("#copy-monthly-calendar")?.addEventListener("click", () => {
  copyMonthlyCalendar();
});

document.querySelector("#clear-monthly-calendar")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseMonthlyCalendars");
  renderMonthlyCalendars();
  monthlyCalendarStatus.textContent = "Monthly calendars cleared.";
});

document.querySelector("#sample-navigation")?.addEventListener("click", () => {
  fillSampleNavigationPrep();
});

document.querySelector("#save-navigation")?.addEventListener("click", () => {
  saveNavigationPrep();
});

document.querySelector("#copy-navigation")?.addEventListener("click", () => {
  copyNavigationPrep();
});

document.querySelector("#clear-navigation")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseNavigationPrep");
  renderNavigationPrep();
  navigationStatus.textContent = "Care navigation prep cleared.";
});

document.querySelector("#sample-care-team")?.addEventListener("click", () => {
  fillSampleCareTeamContact();
});

document.querySelector("#save-care-team")?.addEventListener("click", () => {
  saveCareTeamContact();
});

document.querySelector("#copy-care-team")?.addEventListener("click", () => {
  copyCareTeamContacts();
});

document.querySelector("#clear-care-team")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseCareTeamContacts");
  renderCareTeamContacts();
  careTeamStatus.textContent = "Care team contacts cleared.";
});

document.querySelector("#sample-visit-brief")?.addEventListener("click", () => {
  addSampleVisitBriefData();
});

document.querySelector("#build-visit-brief")?.addEventListener("click", () => {
  buildVisitBrief();
});

document.querySelector("#copy-visit-brief")?.addEventListener("click", () => {
  copyVisitBrief();
});

document.querySelector("#clear-visit-briefs")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseVisitBriefs");
  renderVisitBriefs();
  visitBriefStatus.textContent = "Visit briefs cleared.";
});

document.querySelector("#sample-care-packet")?.addEventListener("click", () => {
  addSampleCarePacketData();
});

document.querySelector("#build-care-packet")?.addEventListener("click", () => {
  buildCarePacket();
});

document.querySelector("#copy-care-packet")?.addEventListener("click", () => {
  copyCarePacket();
});

document.querySelector("#clear-care-packets")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseCarePackets");
  renderCarePackets();
  carePacketStatus.textContent = "Care packets cleared.";
});

document.querySelector("#sample-support")?.addEventListener("click", () => {
  fillSampleSupportRequest();
});

document.querySelector("#save-support")?.addEventListener("click", () => {
  saveSupportRequest();
});

document.querySelector("#copy-support")?.addEventListener("click", () => {
  copySupportRequests();
});

document.querySelector("#clear-support")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseSupportRequests");
  renderSupportRequests();
  supportStatus.textContent = "Support inbox cleared.";
});

document.querySelector("#run-qa-checklist")?.addEventListener("click", () => {
  runQaChecklist();
});

document.querySelector("#copy-qa-report")?.addEventListener("click", () => {
  copyQaReport();
});

document.querySelector("#clear-qa")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseQaReports");
  renderQaReport();
  qaStatus.textContent = "QA report cleared.";
});

document.querySelector("#run-demo-flow")?.addEventListener("click", () => {
  runSampleCarePlanDemo();
});

document.querySelector("#sample-report-text")?.addEventListener("click", () => {
  reportFromPhoto = false;
  ocrReviewed = [];
  trackReportUsage("sample_opened");
  fillSampleReportText();
  latestReportId = "";
  analyzeAndShowReport();
});

document.querySelector("#sample-intake")?.addEventListener("click", () => {
  fillSampleIntake();
});

document.querySelector("#save-profile")?.addEventListener("click", () => {
  saveProfile();
  profileStatus.textContent = "Profile saved on this device.";
  syncProfileToBackend(false);
});

document.querySelector("#clear-saved")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseReports");
  localStorage.removeItem("carewiseLatestReportId");
  latestReportId = "";
  renderReportHistory();
  renderDashboardStats();
  reportStatus.textContent = "Report history cleared on this device.";
});

document.querySelector("#save-checkin")?.addEventListener("click", () => {
  saveCheckin();
});

document.querySelector("#sample-checkin")?.addEventListener("click", () => {
  fillSampleCheckin();
});

document.querySelector("#clear-checkins")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseCheckins");
  renderCheckins();
  checkinStatus.textContent = "Check-ins cleared on this device.";
});

document.querySelector("#privacy-consent")?.addEventListener("change", () => {
  localStorage.setItem("carewiseConsent", JSON.stringify({
    accepted: document.querySelector("#privacy-consent").checked,
    updatedAt: new Date().toISOString(),
  }));
  renderConsentStatus();
  updateProgressRail();
  if (document.querySelector("#privacy-consent").checked) recordConsentToBackend(false);
});

document.querySelector("#save-medication")?.addEventListener("click", () => {
  saveMedication();
});

document.querySelector("#sample-medication")?.addEventListener("click", () => {
  fillSampleMedication();
});

document.querySelector("#clear-medications")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseMedications");
  renderMedications();
  medicationStatus.textContent = "Medications cleared on this device.";
});

document.querySelector("#clear-review-queue")?.addEventListener("click", () => {
  localStorage.removeItem("carewiseReviewQueue");
  addAuditEvent("review_queue_cleared", "Clinician review queue cleared locally.");
  renderReviewQueue();
  renderAuditTrail();
  renderDashboardStats();
});

document.querySelector("#sample-review-item")?.addEventListener("click", () => {
  addSampleReviewItem();
});

reviewFilters.forEach((button) => {
  button.addEventListener("click", () => {
    activeReviewFilter = button.dataset.reviewFilter || "all";
    reviewFilters.forEach((filter) => filter.classList.toggle("active", filter === button));
    renderReviewQueue();
  });
});

document.querySelector("#load-backend-review")?.addEventListener("click", () => {
  loadBackendReviewQueue();
});

document.querySelector("#load-admin-summary")?.addEventListener("click", () => {
  loadAdminSummary();
});

document.querySelector("#review-demo-run-all")?.addEventListener("click", () => {
  runFullReviewDemo();
});

document.querySelector("#review-demo-team")?.addEventListener("click", () => {
  fillTeamAccount("clinician", false);
  reviewDemoStatus.textContent = "Clinician role filled. Create the account once or log in, then continue the demo.";
  renderReviewSyncSummary();
  renderReviewDemoChecklist();
});

document.querySelector("#review-demo-session")?.addEventListener("click", async () => {
  reviewDemoStatus.textContent = "Creating or logging in to the team account.";
  await ensureTeamReviewSession();
  renderReviewSyncSummary();
  renderReviewDemoChecklist();
  renderReviewDemoGuidance();
});

document.querySelector("#review-demo-profile")?.addEventListener("click", async () => {
  reviewDemoStatus.textContent = "Syncing profile to create backend patient record.";
  await syncProfileToBackend(true);
  reviewDemoStatus.textContent = backendPatientId
    ? `Backend patient linked: ${backendPatientId}.`
    : "Profile sync needs a signed-in backend account.";
  renderReviewSyncSummary();
  renderReviewDemoChecklist();
  renderReviewDemoGuidance();
});

document.querySelector("#review-demo-plan")?.addEventListener("click", () => {
  runSampleCarePlanDemo();
  reviewDemoStatus.textContent = "High-risk sample plan generated. It should create a local review item.";
  window.showCareWiseSection?.("review-title");
  renderReviewDemoChecklist();
});

document.querySelector("#review-demo-sync")?.addEventListener("click", async () => {
  reviewDemoStatus.textContent = "Syncing latest plan to backend.";
  await syncLatestPlanToBackend(true);
  reviewDemoStatus.textContent = lastGeneratedPlan?.backendCarePlanId
    ? `Backend care plan linked: ${lastGeneratedPlan.backendCarePlanId}.`
    : "Sync needs a signed-in account and synced patient profile.";
  renderReviewSyncSummary();
  renderReviewDemoChecklist();
  renderReviewDemoGuidance();
});

document.querySelector("#review-demo-load")?.addEventListener("click", async () => {
  reviewDemoStatus.textContent = "Loading backend clinician queue.";
  await loadBackendReviewQueue();
  renderReviewSyncSummary();
  renderReviewDemoChecklist();
  renderReviewDemoGuidance();
});

document.querySelector("#review-demo-approve")?.addEventListener("click", () => {
  approveDemoReviewItem();
});

document.querySelector("#create-checkout")?.addEventListener("click", () => {
  createCheckout();
});

document.querySelector("#copy-checkout")?.addEventListener("click", () => {
  copyCheckoutLink();
});

reviewQueue.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-review-action]");
  if (!actionButton) return;
  updateReviewQueueItem(actionButton.dataset.reviewId, actionButton.dataset.reviewAction);
});

reviewDemoOutcome.addEventListener("click", (event) => {
  const action = event.target.closest("[data-demo-outcome-action]")?.dataset.demoOutcomeAction;
  if (!action) return;
  if (action === "copy") copyReviewDemoReceipt();
  if (action === "reset") resetReviewDemoReceipt();
});

document.querySelector("#export-data")?.addEventListener("click", () => {
  exportLocalData(false);
});

document.querySelector("#copy-data")?.addEventListener("click", () => {
  exportLocalData(true);
});

document.querySelector("#check-backend-data")?.addEventListener("click", () => {
  checkBackendDataSummary();
});

document.querySelector("#export-backend-data")?.addEventListener("click", () => {
  exportBackendData();
});

document.querySelector("#request-delete-data")?.addEventListener("click", () => {
  requestBackendDataDeletion();
});

document.querySelector("#clear-all-data")?.addEventListener("click", () => {
["carewiseProfile", "carewiseSavedPlans", "carewiseMealPlans", "carewiseCheckins", "carewiseSymptomTimeline", "carewiseMedications", "carewiseSafetyChecks", "carewiseGoals", "carewiseBarriers", "carewiseReminders", "carewiseMonthlyCalendars", "carewiseNavigationPrep", "carewiseCareTeamContacts", "carewiseVisitBriefs", "carewiseCarePackets", "carewiseSupportRequests", "carewiseQaReports", "carewiseDemoScripts", "carewiseReviewQueue", "carewiseAuditEvents", "carewiseConsent", "carewiseBackendPatientId", "carewiseAuthToken", "carewiseAuthEmail", "carewiseAuthRole", "carewiseReports", "carewiseLabTrends", "carewiseLatestReportId", "carewiseCheckoutUrl", "carewiseAdminSummary", "carewiseBackendReviewCount", "carewiseReviewDecisionSynced", "carewiseReviewDemoOutcome", "carewiseReportSafetyEval"].forEach((key) => localStorage.removeItem(key));
  backendPatientId = "";
  authToken = "";
  authEmail = "";
  latestReportId = "";
  latestCheckoutUrl = "";
  updateAuthStatus();
  setProfile({});
  loadProfile();
  loadConsent();
  renderSavedPlans();
  renderMealPlans();
  renderSymptomTimeline();
  renderCheckins();
  renderGoals();
  renderBarriers();
  renderReminders();
  renderMonthlyCalendars();
  renderNavigationPrep();
  renderCareTeamContacts();
  renderVisitBriefs();
  renderCarePackets();
  renderSupportRequests();
  renderQaReport();
  renderMedications();
  renderSafetyChecks();
  renderReviewQueue();
  renderAuditTrail();
  renderReportHistory();
  renderLabTrends();
  renderDashboardStats();
  renderReviewDemoChecklist();
  renderReviewDemoOutcome();
  renderReviewDemoTimeline();
  renderDemoScript();
  exportOutput.value = "";
  exportStatus.textContent = "All local prototype data cleared.";
  setBackendStatus(backendAvailable, backendAvailable ? "Backend is available. Local patient link cleared." : "All local prototype data cleared. Backend sync is offline.");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!document.querySelector("#privacy-consent").checked) {
    results.innerHTML = `
      <article class="result-card warning-card">
        <span class="badge danger">Consent needed</span>
        <h3>Review privacy consent first</h3>
        <p>Please confirm prototype consent before generating a care plan. Real healthcare apps need stronger privacy, security, and legal review.</p>
      </article>
    `;
    return;
  }

  const symptoms = document.querySelector("#symptoms").value.trim();
  const text = symptoms.toLowerCase();
  const age = Number(document.querySelector("#age").value);
  const budget = document.querySelector("#budget").value;
  const location = document.querySelector("#location").value.trim() || "your area";
  const insurance = document.querySelector("#insurance").value;
  const dietStyle = document.querySelector("#diet-style").value;
  const priority = document.querySelector("#priority").value;
  const activityLevel = document.querySelector("#activity-level").value;
  const exerciseGoal = document.querySelector("#exercise-goal").value;
  const prepTime = document.querySelector("#prep-time").value;
  const calorieGoal = document.querySelector("#calorie-goal").value;
  const plan = document.querySelector("input[name='plan']:checked").value;
  const goals = [...document.querySelectorAll("input[name='goals']:checked")].map((item) => item.value);

  const urgentMatches = findEmergencyTerms(text);
  if (hasHypertensiveCrisis(text)) {
    urgentMatches.push("blood pressure over 180/120");
  }
  const matchedRules = conditionRules.filter((rule) => rule.terms.some((term) => text.includes(term)));
  const rules = matchedRules.length ? matchedRules : [conditionRules[3]];
  const diseasePlans = matchDiseaseCarePlans(text);
  const recommendedPlan = choosePlan(plan, budget, age, rules.length, insurance);
  const profile = getProfile();
  const risk = classifyRisk(urgentMatches, diseasePlans, profile, insurance);
  const context = {
    symptoms,
    age,
    budget,
    location,
    insurance,
    dietStyle,
    priority,
    activityLevel,
    exerciseGoal,
    prepTime,
    calorieGoal,
    plan,
    goals,
    rules,
    diseasePlans,
    recommendedPlan,
    profile,
    urgentMatches,
    risk,
  };

  if (urgentMatches.length) {
    lastGeneratedPlan = createSavedPlan(context, "Emergency routing");
    const reviewItem = addReviewQueueItem(context);
    lastGeneratedPlan.localReviewId = reviewItem.id;
    syncLatestPlanToBackend(false);
    results.innerHTML = [
      renderCarePlanSnapshotCard(context),
      renderResultSection("Safety first", "Urgent routing and risk checks", [
        renderSafetyCard(urgentMatches),
        renderRoutinePausedCard(location),
        renderRiskCard(risk),
      ], true),
      renderPlanActionsCard(),
    ].join("");
    window.showCareWiseSection?.("results");
    updateProgressRail();
    return;
  }

  lastGeneratedPlan = createSavedPlan(context, planDetails[recommendedPlan].name);
  results.innerHTML = [
    renderCarePlanSnapshotCard(context),
    renderResultSection("Summary and safety", "Start here before using routine recommendations", [
      renderSafetyCard(urgentMatches),
      renderRiskCard(risk),
      renderCareCard(rules, goals),
    ], true),
    renderResultSection("Food and habits", "Diet style, meal prep, calories, and variety", [
      renderDiseasePlanCard(diseasePlans, dietStyle, priority),
      renderMealPrepCard(dietStyle, priority, prepTime, calorieGoal),
      renderVarietyCard(dietStyle, priority),
      renderLifestyleCard(rules),
      renderProsConsCard(diseasePlans, dietStyle, activityLevel, calorieGoal),
    ]),
    renderResultSection("Movement and medication", "Exercise guidance and medication safety reminders", [
      renderExerciseCard(activityLevel, exerciseGoal, diseasePlans),
      renderMedicationCard(symptoms),
    ]),
    renderResultSection("Care team and visit prep", "Plan level, doctor matching, and appointment summary", [
      renderPlanCard(recommendedPlan, insurance),
      renderDoctorCard(location, rules),
      renderDoctorVisitSummaryCard(context),
    ]),
    renderPlanActionsCard(),
  ].join("");

  if (risk.level !== "routine") {
    const reviewItem = addReviewQueueItem(context);
    lastGeneratedPlan.localReviewId = reviewItem.id;
  }
  syncLatestPlanToBackend(false);
  window.showCareWiseSection?.("results");
  updateProgressRail();
});

results.addEventListener("click", (event) => {
  if (event.target.matches("[data-save-current-plan]")) {
    saveCurrentPlan();
  }
  if (event.target.matches("#copy-visit-summary")) {
    copyDoctorSummary();
  }
});

function initializeWorkspaceNavigation() {
  const sectionTargets = [
    ["home-title", document.querySelector(".home-panel")],
    ["account-title", document.querySelector(".account-panel")],
    ["consent-title", document.querySelector(".consent-panel")],
    ["patient-form", document.querySelector("#patient-form")],
    ["report-title", document.querySelector(".report-panel")],
    ["backend-title", document.querySelector(".backend-panel")],
    ["saved-title", document.querySelector(".saved-panel")],
    ["record-title", document.querySelector(".record-panel")],
    ["medication-title", document.querySelector(".medication-panel")],
    ["checkin-title", document.querySelector(".checkin-panel")],
    ["review-title", document.querySelector(".review-panel")],
    ["payment-title", document.querySelector(".payment-panel")],
    ["legal-title", document.querySelector(".legal-panel")],
    ["mobile-title", document.querySelector(".mobile-panel")],
    ["launch-title", document.querySelector(".launch-panel")],
    ["export-title", document.querySelector(".export-panel")],
    ["early-access-title", document.querySelector(".early-access-panel")],
    ["docbridge-title", document.querySelector(".docbridge-panel")],
    ["founder", document.querySelector(".founder-panel")],
    ["results", document.querySelector("#results")],
  ].filter(([, element]) => Boolean(element));

  const sectionsById = new Map(sectionTargets);
  // Panels shown together with a main section (the lab tracker sits under History).
  const sectionCompanions = [
    ["saved-title", document.querySelector(".lab-trend-panel")],
    ["record-title", document.querySelector(".reminders-panel")],
    ["account-title", document.querySelector(".billing-panel")],
    ["account-title", document.querySelector(".doctor-links-panel")],
    ["account-title", document.querySelector(".twofactor-panel")],
    ["account-title", document.querySelector(".your-data-panel")],
    ["account-title", document.querySelector(".clinician-access-panel")],
    ["account-title", document.querySelector(".signin-methods-panel")],
    // The landing page (hero, how it works, safety, pricing) only shows on Home.
    ["home-title", document.querySelector(".landing")],
  ].filter(([, element]) => Boolean(element));
  const navLinks = [...document.querySelectorAll(".quick-nav a[href^='#'], .team-nav a[href^='#'], .progress-rail a[href^='#'], .hero-actions a[href^='#'], .hero-early-access a[href^='#'], [data-early-access-link], .landing a[href^='#'], .site-nav a[href^='#'], .consent-action-card a[href^='#'], .report-panel a[href^='#']")];

  sectionTargets.forEach(([, element]) => {
    element.classList.add("app-section");
  });

  const showSection = (targetId, shouldScroll = true) => {
    // A link to something inside a companion panel ("#your-data") opens that panel's section
    // and scrolls to it, instead of falling back to Home.
    if (targetId && !sectionsById.has(targetId)) {
      const inner = document.getElementById(targetId);
      const owner = inner && sectionCompanions.find(([, element]) => element.contains(inner));
      if (owner) {
        showSection(owner[0], false);
        requestAnimationFrame(() => scrollBelowHeader(inner));
        return;
      }
    }
    const target = sectionsById.get(targetId) || sectionsById.get("home-title");
    const activeId = [...sectionsById.entries()].find(([, element]) => element === target)?.[0] || "home-title";

    sectionTargets.forEach(([id, element]) => {
      element.hidden = id !== activeId;
    });
    sectionCompanions.forEach(([id, element]) => {
      element.hidden = id !== activeId;
    });

    document.querySelectorAll(".quick-nav a, .team-nav a, .progress-rail a").forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
      link.toggleAttribute("aria-current", link.getAttribute("href") === `#${activeId}`);
    });

    document.body.dataset.activeWorkspace = activeId;
    updateProgressRail();

    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Links to a part of the landing page ("#pricing") open Home and scroll to that part.
  const showLandingAnchor = (anchorId) => {
    const anchor = anchorId && document.getElementById(anchorId);
    if (!anchor || !anchor.closest(".landing")) return false;
    showSection("home-title", false);
    requestAnimationFrame(() => scrollBelowHeader(anchor));
    return true;
  };
  document.querySelectorAll(".landing a[href^='#'], .site-nav a[href^='#']").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (link.hasAttribute("data-start-tour")) return;
      const targetId = link.getAttribute("href").slice(1);
      if (sectionsById.has(targetId)) return;
      if (showLandingAnchor(targetId)) {
        event.preventDefault();
        history.pushState(null, "", `#${targetId}`);
      }
    });
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href").slice(1);
      if (!sectionsById.has(targetId)) return;
      event.preventDefault();
      history.pushState(null, "", `#${targetId}`);
      showSection(targetId);
    });
  });

  window.addEventListener("hashchange", () => {
    if (showLandingAnchor(window.location.hash.slice(1))) return;
    showSection(window.location.hash.slice(1), true);
  });

  window.showCareWiseSection = showSection;
  if (!showLandingAnchor(window.location.hash.slice(1))) showSection(window.location.hash.slice(1) || "home-title", false);
}

function updateProgressRail() {
  const progressChecks = {
    "account-title": Boolean(authToken || authEmail || document.querySelector("#profile-name")?.value.trim()),
    "consent-title": Boolean(document.querySelector("#privacy-consent")?.checked),
    "report-title": Boolean(document.querySelector("#report-text")?.value.trim() || document.querySelector("#report-file")?.files?.length || latestReportId),
    "patient-form": Boolean(document.querySelector("#symptoms")?.value.trim().length > 12),
    results: Boolean(document.querySelector("#results .snapshot-card")),
  };

  document.querySelectorAll(".progress-rail a[href^='#']").forEach((link) => {
    const id = link.getAttribute("href").slice(1);
    link.classList.toggle("complete", Boolean(progressChecks[id]));
  });
}

function choosePlan(selectedPlan, budget, age, ruleCount, insurance) {
  if (selectedPlan === "premium" || age >= 65 || ruleCount > 1) return "premium";
  if (selectedPlan === "plus" || budget === "mid" || insurance !== "some") return "plus";
  return "basic";
}

// Current symptoms that point to emergency care (call 911) rather than "contact your doctor
// today". Every other emergency term keeps the "contact your doctor today" wording.
// Pending clinician review (docs/clinical-rules-for-review.md).
const EMERGENCY_CARE_TERMS = new Set(["chest pain", "trouble breathing", "shortness of breath", "difficulty breathing", "stroke", "face droop", "slurred speech", "arm weakness", "weakness on one side", "sudden numbness", "paralysis", "suicide", "overdose", "poison", "severe bleeding", "loss of consciousness", "unconscious", "cannot wake", "seizure", "anaphylaxis", "severe allergic reaction", "swelling of the face", "swelling of the tongue", "blue lips", "coughing blood", "coughing up blood", "blood in vomit", "sudden severe headache", "carbon monoxide", "severe burn", "electric shock", "near drowning", "head injury", "neck injury", "spinal injury", "heat stroke", "fever and confusion", "rash that does not fade", "confusion", "severe testicular pain", "snake bite"]);

// Each mention of an emergency symptom is judged within its own sentence: denied ("no chest
// pain"), past or family history ("history of stroke in 2015"), or current. Only current mentions
// count. Pending clinician review, like every urgency rule (docs/clinical-rules-for-review.md).
const SYMPTOM_DENIED = /\b(?:no|not|without|denies|denied|negative for|none of|free of|absence of|ruled out|rules out|never had)\b/;
const SYMPTOM_HISTORY_BEFORE = /\b(?:history of|h\/o|hx of|past medical history|pmh|previous|prior|remote|family history|fhx|mother had|father had|status post|s\/p|in (?:19|20)\d\d)\b/;
const SYMPTOM_HISTORY_AFTER = /\b(?:in (?:19|20)\d\d|\d+\s*(?:years?|months?)\s*ago|resolved|in the past|recovered|recovery)\b/;
function symptomMention(text, index, term) {
  const starts = [".", ";", "\n", "!", "?"].map((mark) => text.lastIndexOf(mark, index - 1));
  const start = Math.max(...starts) + 1;
  const ends = [".", ";", "\n", "!", "?"].map((mark) => text.indexOf(mark, index + term.length)).filter((at) => at >= 0);
  const end = ends.length ? Math.min(...ends) : text.length;
  // "No fever, but chest pain" - only the words after the last "but" belong to this symptom.
  const before = text.slice(start, index).split(/\b(?:but|however|although|except|now|today|currently)\b/).pop() || "";
  const after = text.slice(index + term.length, end);
  if (SYMPTOM_DENIED.test(before.slice(-40))) return "denied";
  if (/after stroke/.test(text.slice(start, end)) || SYMPTOM_HISTORY_BEFORE.test(before) || SYMPTOM_HISTORY_AFTER.test(after)) return "history";
  return "current";
}

function findEmergencyTerms(text) {
  const matches = [];
  emergencyTerms.forEach((term) => {
    let start = 0;
    while (start < text.length) {
      const index = text.indexOf(term, start);
      if (index === -1) break;
      if (symptomMention(text, index, term) === "current") {
        matches.push(term);
        break;
      }
      start = index + term.length;
    }
  });
  return matches;
}

function isNegated(text, termIndex) {
  const windowText = text.slice(Math.max(0, termIndex - 24), termIndex);
  const afterWindow = text.slice(termIndex, termIndex + 48);
  if (afterWindow.includes("recovery") || `${windowText}${afterWindow}`.includes("after stroke")) return true;
  return ["no ", "not ", "without ", "denies ", "denied ", "negative for ", "none of "].some((pattern) => windowText.includes(pattern));
}

function renderRoutinePausedCard(location) {
  return `
    <article class="result-card warning-card">
      <span class="badge danger">Routine plan paused</span>
      <h3>Use emergency care before monthly planning</h3>
      <ul>
        <li>Do not use diet, insurance, subscription, or doctor-shopping guidance to delay emergency care.</li>
        <li>After the person is medically stable, FollowThrough Health can help organize follow-up care near ${escapeHtml(location)}.</li>
        <li>Bring medication names, allergies, major symptoms, and symptom start time to the care team if possible.</li>
      </ul>
    </article>
  `;
}

function renderSafetyCard(matches) {
  if (!matches.length) {
    return `
      <article class="result-card">
        <span class="badge">Safety check</span>
        <h3>No emergency phrase detected</h3>
        <p>This is a screening result only. New, severe, or fast-worsening symptoms should be handled by urgent care, emergency services, or a licensed clinician.</p>
      </article>
    `;
  }

  const guidance = getEmergencyGuidance(matches);
  return `
    <article class="result-card">
      <span class="badge danger">Urgent flag</span>
      <h3>Get medical help now</h3>
      <p>The intake mentioned ${matches.map(escapeHtml).join(", ")}. Get immediate medical care or emergency help before using routine plan recommendations.</p>
      <ul>
        ${guidance.map((item) => `<li><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.action)}</li>`).join("")}
        <li>FollowThrough Health cannot diagnose or cure this. It can only help route the person to safer next steps.</li>
      </ul>
    </article>
  `;
}

function getEmergencyGuidance(matches) {
  const matchedText = matches.join(" ").toLowerCase();
  const guidance = emergencyGuidanceRules.filter((rule) => rule.terms.some((term) => matchedText.includes(term)));

  if (guidance.length) {
    return guidance.slice(0, 3);
  }

  return [
    {
      label: "Emergency screening",
      action: "Seek urgent or emergency medical care now, especially if symptoms are severe, new, worsening, or unusual.",
    },
  ];
}

function renderResultSection(title, subtitle, cards, open = false) {
  return `
    <details class="result-section" ${open ? "open" : ""}>
      <summary>
        <span>
          <strong>${escapeHtml(title)}</strong>
          <small>${escapeHtml(subtitle)}</small>
        </span>
        <b>${cards.length}</b>
      </summary>
      <div class="result-section-grid">
        ${cards.join("")}
      </div>
    </details>
  `;
}

function renderCarePlanSnapshotCard(context) {
  const nextStep = context.urgentMatches.length
    ? "Use urgent or emergency care before routine planning."
    : context.risk.level === "routine"
      ? "Save this plan and bring the appointment summary to your next visit."
      : "Route this plan for clinician review before relying on routine recommendations.";
  const conditionLabel = context.diseasePlans[0]?.name || context.rules[0]?.label || "General care planning";

  return `
    <article class="result-card snapshot-card">
      <span class="badge blue">FollowThrough Health snapshot</span>
      <h3>${escapeHtml(conditionLabel)}</h3>
      <div class="snapshot-grid">
        <div><strong>Risk</strong><span>${escapeHtml(context.risk.label)}</span></div>
        <div><strong>Plan</strong><span>${escapeHtml(planDetails[context.recommendedPlan].name)}</span></div>
        <div><strong>Food style</strong><span>${escapeHtml(getDietStyleLabel(context.dietStyle))}</span></div>
        <div><strong>Focus</strong><span>${escapeHtml(getPriorityLabel(context.priority))}</span></div>
      </div>
      <p>${escapeHtml(nextStep)}</p>
      <div class="clinical-note">
        <strong>Safety note</strong>
        <span>FollowThrough Health provides educational planning support only. It does not diagnose, prescribe, cure, or replace emergency care or licensed clinicians.</span>
      </div>
      <div class="hero-actions">
        <button data-save-current-plan class="primary-button narrow-button" type="button">Save plan</button>
        <a class="secondary-link" href="#report-title">Add report</a>
        <a class="secondary-link" href="#checkin-title">Add check-in</a>
      </div>
    </article>
  `;
}

function renderCareCard(rules, goals) {
  const items = rules.flatMap((rule) => rule.actions.slice(0, 2));
  return `
    <article class="result-card">
      <span class="badge blue">Care path</span>
      <h3>${escapeHtml(rules[0].label)}</h3>
      <ul>
        ${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        <li>Selected goals: ${escapeHtml(goals.join(", ") || "General support")}</li>
      </ul>
    </article>
  `;
}

function renderRiskCard(risk) {
  const badgeClass = risk.level === "emergency" || risk.level === "urgent" ? "danger" : risk.level === "soon" ? "gold" : "";
  return `
    <article class="result-card">
      <span class="badge ${badgeClass}">${escapeHtml(risk.label)}</span>
      <h3>Risk routing</h3>
      <p>${escapeHtml(risk.message)}</p>
      <ul>${risk.reasons.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </article>
  `;
}

function renderMedicationCard(symptoms) {
  const hasMedicationSignal = /medication|medicine|pill|dose|prescription|drug/i.test(symptoms);
  const firstItem = hasMedicationSignal
    ? "Prepare a medication list with names, doses, timing, allergies, and side effects."
    : "Ask the patient to upload or type current medications before giving medication guidance.";

  return `
    <article class="result-card">
      <span class="badge gold">Medication</span>
      <h3>Pharmacist review</h3>
      <ul>
        <li>${firstItem}</li>
        <li>Never suggest stopping, starting, or changing prescription medication without clinician approval.</li>
        <li>Check food and supplement interactions before diet recommendations.</li>
      </ul>
    </article>
  `;
}

function renderDiseasePlanCard(plans, dietStyle, priority) {
  const matchedPlans = plans.length ? plans.slice(0, 2) : [fallbackDiseasePlan()];
  const planBlocks = matchedPlans.map((plan) => {
    return `
      <div class="mini-plan">
        <h4>${escapeHtml(plan.name)}</h4>
        <strong>Precautions</strong>
        <ul>${plan.precautions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <strong>Diet plan</strong>
        <ul>${plan.diet.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <p><strong>Care team:</strong> ${escapeHtml(plan.doctor)}</p>
      </div>
    `;
  });

  return `
    <article class="result-card disease-card">
      <span class="badge blue">Disease plan</span>
      <h3>Precautions and diet</h3>
      <p>${escapeHtml(getDietStyleNote(dietStyle, priority))}</p>
      ${planBlocks.join("")}
    </article>
  `;
}

function renderProsConsCard(plans, dietStyle, activityLevel, calorieGoal) {
  const mainCondition = plans[0]?.name || "General health support";
  const styleLabel = getDietStyleLabel(dietStyle);
  const pros = [
    `${styleLabel} can be adapted around ${mainCondition.toLowerCase()} with enough planning.`,
    `${getActivityLabel(activityLevel)} activity can improve energy, sleep, heart health, and blood sugar when safe.`,
    `${getCalorieLabel(calorieGoal)} keeps the plan realistic instead of extreme.`,
  ];
  const cons = [
    "Generic advice can be unsafe for pregnancy, kidney disease, eating disorders, allergies, or complex medication plans.",
    "Strict diets can become boring or too expensive if variety and prep time are not planned.",
    "Exercise should start lower if symptoms, pain, dizziness, chest discomfort, or breathing problems appear.",
  ];

  return `
    <article class="result-card">
      <span class="badge gold">Pros / cons</span>
      <h3>What can help and what to watch</h3>
      <strong>Pros</strong>
      <ul>${pros.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      <strong>Cons</strong>
      <ul>${cons.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </article>
  `;
}

function renderExerciseCard(activityLevel, exerciseGoal, plans) {
  const conditionWarnings = getExerciseWarnings(plans);
  const weeklyPlan = getExercisePlan(activityLevel, exerciseGoal);

  return `
    <article class="result-card movement-card">
      <span class="badge blue">Movement</span>
      <h3>Physical activity plan</h3>
      <p>General adult target: build toward 150 minutes/week of moderate activity plus 2 strength days, adjusted for ability and clinician guidance.</p>
      <ul>
        ${weeklyPlan.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        ${conditionWarnings.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </article>
  `;
}

function renderMealPrepCard(dietStyle, priority, prepTime, calorieGoal) {
  const prep = getMealPrepPlan(dietStyle, priority, prepTime, calorieGoal);

  return `
    <article class="result-card meal-card">
      <span class="badge">Busy meals</span>
      <h3>Meal prep and calories</h3>
      <p>${escapeHtml(prep.calorieNote)}</p>
      <ul>${prep.steps.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </article>
  `;
}

function renderVarietyCard(dietStyle, priority) {
  const rotation = getVarietyRotation(dietStyle, priority);

  return `
    <article class="result-card">
      <span class="badge gold">Variety</span>
      <h3>Food rotation to avoid boredom</h3>
      <ul>${rotation.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </article>
  `;
}

function matchDiseaseCarePlans(text) {
  return diseaseCarePlans.filter((plan) => {
    return plan.terms.some((term) => text.includes(term.toLowerCase()));
  });
}

function getExercisePlan(activityLevel, exerciseGoal) {
  const base = {
    sedentary: [
      "Week 1: walk 5-10 minutes after one meal on 4 days.",
      "Add 2 short strength sessions: chair squats, wall pushups, gentle rows, and calf raises.",
    ],
    light: [
      "Aim for 20-30 minutes brisk walking or cycling on 5 days.",
      "Add 2 strength sessions with bodyweight, bands, or light weights.",
    ],
    moderate: [
      "Maintain 150-300 minutes/week moderate cardio or mix in vigorous intervals if safe.",
      "Use 2-3 strength sessions plus mobility work.",
    ],
    high: [
      "Keep training balanced: cardio, strength, mobility, and recovery days.",
      "Watch sleep, soreness, hydration, and food intake so training supports health instead of burnout.",
    ],
  };
  const goalAddOns = {
    start: "Start low and go slow; increase time before intensity.",
    heart: "Use steady moderate activity most days and stop for chest pain, fainting, or unusual shortness of breath.",
    weight: "Pair walking after meals with strength training and consistent meals; avoid punishment exercise.",
    strength: "Train major muscle groups 2 days/week and leave recovery time between hard sessions.",
    stress: "Use walking, stretching, breathing, yoga-style mobility, or easy cycling near the same time daily.",
  };
  return [...base[activityLevel], goalAddOns[exerciseGoal]];
}

function getExerciseWarnings(plans) {
  const ids = plans.map((plan) => plan.id);
  const warnings = [];
  if (ids.includes("heart_disease")) warnings.push("Heart disease: ask a clinician about safe intensity, especially after new symptoms or hospitalization.");
  if (ids.includes("diabetes")) warnings.push("Diabetes: carry fast carbs if hypoglycemia risk applies and check glucose patterns around exercise.");
  if (ids.includes("chronic_kidney_disease")) warnings.push("Kidney disease: follow clinician limits for fluids, blood pressure, anemia, and fatigue.");
  if (ids.includes("pregnancy")) warnings.push("Pregnancy: choose moderate activity if cleared; stop for bleeding, dizziness, chest pain, or contractions.");
  if (ids.includes("asthma") || ids.includes("copd")) warnings.push("Lung conditions: keep rescue plan available and avoid triggers like smoke, cold air, or heavy pollution.");
  return warnings.length ? warnings : ["If pain, dizziness, chest symptoms, fainting, or severe breathlessness occurs, stop and seek medical guidance."];
}

function getMealPrepPlan(dietStyle, priority, prepTime, calorieGoal) {
  const proteins = {
    flexible: "beans, eggs, yogurt, fish, chicken, tofu, lentils",
    vegetarian: "lentils, beans, tofu, tempeh, Greek yogurt, eggs if eaten",
    vegan: "lentils, beans, tofu, tempeh, edamame, soy milk, nuts and seeds",
    pescatarian: "fish, tuna/salmon packets, eggs if eaten, beans, lentils, yogurt if eaten",
    non_vegetarian: "fish, skinless poultry, eggs, beans, lentils, yogurt",
  };
  const prepSteps = {
    ten: [
      `10-minute plate: ready vegetable + ${proteins[dietStyle]} + whole-grain or starchy base.`,
      "Use shortcuts: frozen vegetables, canned low-sodium beans, microwavable grains, pre-washed greens.",
      "Keep 2 emergency meals at home so busy days do not become fast-food-only days.",
    ],
    twenty: [
      `20-minute prep: cook one protein from ${proteins[dietStyle]}, one grain, and two vegetables.`,
      "Make sauces separately: salsa, yogurt-herb, tahini-lemon, tomato, or low-sodium curry base.",
      "Pack tomorrow's lunch while plating dinner.",
    ],
    batch: [
      "Batch cook 2 proteins, 2 vegetables, 1 grain, and 1 soup/stew each week.",
      "Freeze 2 portions for high-stress days.",
      "Rotate seasoning themes so the same base tastes different.",
    ],
  };
  return {
    calorieNote: getCaloriePlan(calorieGoal, priority),
    steps: prepSteps[prepTime],
  };
}

function getCaloriePlan(calorieGoal, priority) {
  const notes = {
    maintain: "Calorie direction: maintain energy. Use consistent meals, protein, fiber, and hydration; avoid skipping meals then overeating later.",
    gentle_loss: "Calorie direction: gentle loss. Use small sustainable portions and reduce sugary drinks/fried snacks; avoid extreme low-calorie diets.",
    gain: "Calorie direction: healthy gain. Add nutrient-dense snacks such as nut butter, yogurt, smoothies, avocado, olive oil, or extra protein as appropriate.",
    medical: "Calorie direction: medical condition first. Diabetes, kidney disease, pregnancy, eating disorders, cancer, and major illness need clinician or dietitian guidance.",
  };
  if (priority === "low_cost") return `${notes[calorieGoal]} Low-cost staples: oats, beans, lentils, rice, eggs if eaten, frozen vegetables, canned fish if eaten.`;
  return notes[calorieGoal];
}

function getVarietyRotation(dietStyle, priority) {
  const proteinMap = {
    flexible: "beans, lentils, eggs, fish, poultry, tofu, yogurt",
    vegetarian: "beans, lentils, tofu, paneer/cottage cheese if eaten, eggs if eaten, yogurt",
    vegan: "beans, lentils, tofu, tempeh, edamame, chickpeas, nuts/seeds",
    pescatarian: "salmon, sardines, tuna, white fish, shrimp if tolerated, beans, lentils",
    non_vegetarian: "fish, chicken, turkey, eggs, beans, lentils, yogurt",
  };
  const themeMap = priority === "heart" || priority === "diabetes"
    ? "Mediterranean bowl, low-sodium curry, taco salad, stir-fry, soup, grain bowl, sheet-pan meal"
    : "bowl, wrap, salad, soup, stir-fry, sheet-pan meal, breakfast-for-dinner";
  return [
    `Rotate proteins: ${proteinMap[dietStyle]}.`,
    `Rotate formats: ${themeMap}.`,
    "Rotate flavor families: lemon-herb, garlic-ginger, tomato-basil, chili-lime, turmeric-cumin, sesame-soy low sodium.",
    "Use the 3-2-1 rule: 3 vegetables, 2 proteins, 1 grain/starch prepped for the next few days.",
  ];
}

function getDietStyleLabel(dietStyle) {
  return {
    flexible: "A flexible mixed diet",
    vegetarian: "A vegetarian diet",
    vegan: "A vegan diet",
    pescatarian: "A fish-based pescatarian diet",
    non_vegetarian: "A lean non-vegetarian diet",
  }[dietStyle];
}

function getPriorityLabel(priority) {
  return {
    balanced: "Balanced health",
    low_cost: "Low-cost planning",
    weight: "Weight management",
    heart: "Heart health",
    diabetes: "Blood sugar support",
  }[priority] || "Balanced health";
}

function getActivityLabel(activityLevel) {
  return {
    sedentary: "A gentle starter",
    light: "A light",
    moderate: "A moderate",
    high: "A high-activity",
  }[activityLevel];
}

function getCalorieLabel(calorieGoal) {
  return {
    maintain: "Maintaining energy",
    gentle_loss: "A gentle calorie reduction",
    gain: "A healthy calorie increase",
    medical: "Medical-condition-first calorie planning",
  }[calorieGoal];
}

function fallbackDiseasePlan() {
  return {
    name: "General health support",
    precautions: [
      "Use clinician review for new, severe, worsening, or unclear symptoms.",
      "Do not start, stop, or change prescription medication without clinician guidance.",
      "Track symptoms, medications, allergies, meals, and questions before appointments.",
    ],
    diet: [
      "Use a balanced plate with vegetables, protein, high-fiber carbohydrates, and water.",
      "Limit sugary drinks, excess salt, frequent fried foods, and ultra-processed foods.",
      "Adjust diet for allergies, pregnancy, kidney disease, diabetes, or clinician instructions.",
    ],
    doctor: "Primary care or the appropriate specialist",
  };
}

function getDietStyleNote(dietStyle, priority) {
  const styleNotes = {
    flexible: "Diet guidance is adapted for a flexible mixed diet.",
    vegetarian: "Vegetarian plans should include enough protein, iron, calcium, zinc, and vitamin B12 planning.",
    vegan: "Vegan plans should include vitamin B12 planning and dietitian support for pregnancy, children, kidney disease, or complex conditions.",
    pescatarian: "Fish-based plans can fit heart health, but avoid fish if allergic and use pregnancy mercury guidance when relevant.",
    non_vegetarian: "Non-vegetarian plans should favor fish, beans, lean poultry, vegetables, and fewer processed meats.",
  };
  const priorityNotes = {
    balanced: "The priority is balanced health.",
    low_cost: "The priority is low-cost foods like beans, lentils, oats, frozen vegetables, eggs if eaten, and affordable staples.",
    weight: "The priority is sustainable weight management without extreme dieting.",
    heart: "The priority is heart health with lower sodium and less saturated fat.",
    diabetes: "The priority is blood sugar support with consistent meals and fiber-rich carbohydrates.",
  };

  return `${styleNotes[dietStyle]} ${priorityNotes[priority]}`;
}

function renderLifestyleCard(rules) {
  const actions = [...new Set(rules.flatMap((rule) => rule.actions))].slice(0, 4);
  return `
    <article class="result-card">
      <span class="badge">Nutrition</span>
      <h3>Diet and habit plan</h3>
      <ul>${actions.map((action) => `<li>${escapeHtml(action)}</li>`).join("")}</ul>
    </article>
  `;
}

function renderPlanCard(plan, insurance) {
  const insuranceLine =
    insurance === "none"
      ? "Recommend Medicaid marketplace screening, community clinics, and low-cost pharmacy options."
      : insurance === "switching"
        ? "Compare premiums, deductible, medication coverage, and doctor network before switching."
        : "Check whether current insurance covers primary care, dietitian visits, labs, and virtual care.";

  return `
    <article class="result-card">
      <span class="badge blue">Subscription</span>
      <h3>${planDetails[plan].name} plan</h3>
      <p>${planDetails[plan].summary}</p>
      <ul><li>${insuranceLine}</li></ul>
    </article>
  `;
}

function renderDoctorCard(location, rules) {
  const specialty = rules[0].label.includes("Care navigation")
    ? "primary care, community clinic, or insurance-network doctor"
    : rules[0].label.includes("Blood sugar")
    ? "primary care or endocrinology"
    : rules[0].label.includes("Mental")
      ? "primary care or behavioral health"
      : rules[0].label.includes("Heart")
        ? "primary care or cardiology"
        : "primary care or dietitian";

  return `
    <article class="result-card">
      <span class="badge gold">Nearby care</span>
      <h3>Doctor matching</h3>
      <ul>
        <li>Search for ${specialty} near ${escapeHtml(location)}.</li>
        <li>Filter by insurance network, language, availability, and patient ratings.</li>
        <li>Future version: connect Google Places, Zocdoc, insurance directories, or clinic APIs.</li>
      </ul>
    </article>
  `;
}

function renderDoctorVisitSummaryCard(context) {
  const summary = buildDoctorSummary(context);
  return `
    <article class="result-card summary-card">
      <span class="badge blue">Doctor visit</span>
      <h3>Appointment summary</h3>
      <pre id="doctor-summary">${escapeHtml(summary)}</pre>
      <button id="copy-visit-summary" class="secondary-button" type="button">Copy summary</button>
    </article>
  `;
}

function renderPlanActionsCard() {
  return `
    <article class="result-card">
      <span class="badge">Save</span>
      <h3>Care plan actions</h3>
      <p>Save this plan locally so the patient can compare future monthly plans and bring a summary to appointments.</p>
      <button data-save-current-plan class="primary-button" type="button">Save current plan</button>
      <p id="save-status" class="status-line" role="status"></p>
    </article>
  `;
}

function getProfile() {
  return {
    name: document.querySelector("#profile-name").value.trim(),
    sex: document.querySelector("#profile-sex").value,
    height: document.querySelector("#profile-height").value.trim(),
    weight: document.querySelector("#profile-weight").value.trim(),
    conditions: document.querySelector("#profile-conditions").value.trim(),
    medications: document.querySelector("#profile-medications").value.trim(),
    allergies: document.querySelector("#profile-allergies").value.trim(),
  };
}

function setProfile(profile) {
  document.querySelector("#profile-name").value = profile.name || "";
  document.querySelector("#profile-sex").value = profile.sex || "";
  document.querySelector("#profile-height").value = profile.height || "";
  document.querySelector("#profile-weight").value = profile.weight || "";
  document.querySelector("#profile-conditions").value = profile.conditions || "";
  document.querySelector("#profile-medications").value = profile.medications || "";
  document.querySelector("#profile-allergies").value = profile.allergies || "";
}

function saveProfile() {
  localStorage.setItem("carewiseProfile", JSON.stringify(getProfile()));
}

function loadProfile() {
  const saved = localStorage.getItem("carewiseProfile");
  if (!saved) {
    setProfile({});
    return;
  }
  try {
    setProfile(JSON.parse(saved));
  } catch {
    localStorage.removeItem("carewiseProfile");
    setProfile({});
  }
}

function setBackendStatus(isOnline, message) {
  backendAvailable = isOnline;
  backendBadge.textContent = isOnline ? "Backend connected" : "Offline mode";
  backendBadge.className = `sync-badge ${isOnline ? "online" : "offline"}`;
  backendStatus.textContent = message;
}

function initializeAccountPanel() {
  apiUrlInput.value = backendBaseUrl;
  handleCheckoutReturn();
  handlePasswordResetToken();
  handleEmailVerificationToken();
  updateAuthStatus();
  renderReviewSyncSummary();
}

// Staff roles only work for emails on the server's staff list (CAREWISE_STAFF_EMAILS).
function fillTeamAccount(role, navigateToAccount = true) {
  document.querySelector("#auth-role").value = role;
  authRole = role;
  localStorage.setItem("carewiseAuthRole", role);
  updateAuthStatus(`${role === "admin" ? "Admin" : "Clinician"} role selected. Enter your staff email and password. Only emails on the FollowThrough Health staff list can use it.`);
  if (navigateToAccount) window.showCareWiseSection?.("account-title");
}

function initializeInstallAndNetworkStatus() {
  updateNetworkStatus();
  window.addEventListener("online", updateNetworkStatus);
  window.addEventListener("offline", updateNetworkStatus);
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installAppButton) installAppButton.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (installAppButton) installAppButton.hidden = true;
    if (networkStatus) {
      networkStatus.textContent = "Installed";
      networkStatus.className = "network-pill";
    }
  });
}

function updateNetworkStatus() {
  if (!networkStatus) return;
  const online = navigator.onLine !== false;
  networkStatus.textContent = online ? "Online" : "Offline shell";
  networkStatus.className = `network-pill ${online ? "" : "offline"}`.trim();
}

function fillSampleReportText() {
  document.querySelector("#report-name").value = "sample-blood-work.txt";
  document.querySelector("#report-text").value = [
    "Sample lab text for FollowThrough Health demo:",
    "Total cholesterol 226 mg/dL.",
    "LDL cholesterol 148 mg/dL.",
    "HDL cholesterol 44 mg/dL.",
    "Triglycerides 168 mg/dL.",
    "Hemoglobin A1C 5.8%.",
    "Blood pressure readings at home often around 138/86.",
    "No chest pain, no shortness of breath, no fainting.",
    "Patient wants simple food, walking, sleep, and follow-up guidance.",
  ].join("\n");
  reportStatus.textContent = "Sample report text added. Click Analyze report to see the V1 explanation.";
  window.showCareWiseSection?.("report-title", false);
  updateProgressRail();
}

function fillSampleIntake() {
  document.querySelector("#privacy-consent").checked = true;
  localStorage.setItem("carewiseConsent", JSON.stringify({
    accepted: true,
    updatedAt: new Date().toISOString(),
  }));
  renderConsentStatus();
  document.querySelector("#symptoms").value = "High blood pressure readings, LDL cholesterol is elevated, A1C is slightly high, poor sleep, busy schedule, and I want a realistic food and walking plan.";
  document.querySelector("#age").value = "42";
  document.querySelector("#budget").value = "mid";
  document.querySelector("#location").value = "San Jose, CA";
  document.querySelector("#insurance").value = "some";
  document.querySelector("#diet-style").value = "flexible";
  document.querySelector("#priority").value = "heart";
  document.querySelector("#activity-level").value = "sedentary";
  document.querySelector("#exercise-goal").value = "heart";
  document.querySelector("#prep-time").value = "ten";
  document.querySelector("#calorie-goal").value = "gentle_loss";
  document.querySelector("#profile-name").value = "Demo Patient";
  document.querySelector("#profile-conditions").value = "High blood pressure, elevated LDL cholesterol, prediabetes risk";
  document.querySelector("#profile-medications").value = "No medications entered yet";
  profileStatus.textContent = "Sample intake filled. Review it, then generate a care plan.";
  updateProgressRail();
}

function runSampleCarePlanDemo() {
  fillSampleReportText();
  fillSampleIntake();
  form.requestSubmit();
}

async function runFullReviewDemo() {
  reviewDemoStatus.textContent = "Running full review demo.";
  fillTeamAccount("clinician", false);
  renderReviewDemoChecklist();

  reviewDemoStatus.textContent = "Step 1/6 complete. Creating or logging in.";
  await ensureTeamReviewSession();
  if (!authToken) {
    reviewDemoStatus.textContent = "Full demo paused: create/login did not complete.";
    renderReviewDemoChecklist();
    renderReviewDemoGuidance();
    return;
  }

  reviewDemoStatus.textContent = "Step 2/6 complete. Syncing backend patient profile.";
  await syncProfileToBackend(true);
  if (!backendPatientId) {
    reviewDemoStatus.textContent = "Full demo paused: profile sync did not create a backend patient.";
    renderReviewDemoChecklist();
    renderReviewDemoGuidance();
    return;
  }

  reviewDemoStatus.textContent = "Step 3/6 complete. Generating high-risk review plan.";
  runSampleCarePlanDemo();
  window.showCareWiseSection?.("review-title");

  reviewDemoStatus.textContent = "Step 4/6 complete. Syncing care plan to backend.";
  await syncLatestPlanToBackend(true);
  const hasBackendId = getReviewQueue().some((item) => item.backendCarePlanId || item.backendSynced) || Boolean(lastGeneratedPlan?.backendCarePlanId);
  if (!hasBackendId) {
    reviewDemoStatus.textContent = "Full demo paused: backend care-plan ID was not linked.";
    renderReviewDemoChecklist();
    renderReviewDemoGuidance();
    return;
  }

  reviewDemoStatus.textContent = "Step 5/7 complete. Loading clinician review queue.";
  await loadBackendReviewQueue();
  reviewDemoStatus.textContent = "Step 6/7 complete. Syncing clinician approval decision.";
  await approveDemoReviewItem(false);
  reviewDemoStatus.textContent = "Full review demo finished. A clinician decision was synced.";
  renderReviewSyncSummary();
  renderReviewDemoChecklist();
  renderReviewDemoGuidance();
}

async function approveDemoReviewItem(showStatus = true) {
  const queue = getReviewQueue();
  const item = queue.find((entry) => entry.backendCarePlanId && matchesReviewFilter(entry, "pending"))
    || queue.find((entry) => matchesReviewFilter(entry, "pending"));
  if (!item) {
    reviewDemoStatus.textContent = localStorage.getItem("carewiseReviewDecisionSynced") === "true"
      ? "Review decision is already synced. Run demo again to create another pending review item."
      : "No pending review item is available. Load the backend queue first.";
    renderReviewDemoChecklist();
    renderReviewDemoGuidance();
    renderReviewDemoOutcome();
    return false;
  }
  const noteBox = document.querySelector(`#review-note-${CSS.escape(item.id)}`);
  if (noteBox && !noteBox.value.trim()) {
    noteBox.value = "Demo clinician note: educational plan language reviewed for safety. Patient should follow up with licensed care team.";
  }
  if (showStatus) reviewDemoStatus.textContent = "Approving the newest pending review item.";
  await updateReviewQueueItem(item.id, "approved");
  if (item.backendCarePlanId) {
    await loadBackendReviewQueue();
  }
  reviewDemoStatus.textContent = "Review decision synced. Approved item moved out of the pending backend queue.";
  renderReviewSyncSummary();
  renderReviewDemoChecklist();
  renderReviewDemoGuidance();
  return true;
}

async function installCareWiseApp() {
  if (!deferredInstallPrompt) {
    if (networkStatus) networkStatus.textContent = "Use browser install";
    return;
  }
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice.catch(() => null);
  deferredInstallPrompt = null;
  if (installAppButton) installAppButton.hidden = true;
}

function handleCheckoutReturn() {
  const checkoutStatus = new URLSearchParams(window.location.search).get("checkout");
  if (checkoutStatus === "success") {
    paymentBadge.textContent = "Checkout returned";
    paymentBadge.className = "sync-badge online";
    paymentStatus.textContent = "Stripe returned successfully. Webhook confirmation should activate the subscription later.";
  }
  if (checkoutStatus === "cancelled") {
    paymentBadge.textContent = "Checkout cancelled";
    paymentBadge.className = "sync-badge offline";
    paymentStatus.textContent = "Checkout was cancelled. No subscription change was made.";
  }
}

function handlePasswordResetToken() {
  const resetToken = new URLSearchParams(window.location.search).get("reset_token");
  if (!resetToken) return;
  document.querySelector("#reset-token").value = resetToken;
  authStatus.textContent = "Reset token loaded. Enter a new password, then set it.";
}

function handleEmailVerificationToken() {
  const verifyToken = new URLSearchParams(window.location.search).get("verify_token");
  if (!verifyToken) return;
  document.querySelector("#verify-token").value = verifyToken;
  authStatus.textContent = "Email link opened. Tap Confirm email to finish.";
}

function updateAuthStatus(message) {
  const signedIn = Boolean(authToken);
  authBadge.textContent = signedIn ? (emailVerified ? "Verified" : "Verify email") : "Not signed in";
  authBadge.className = `sync-badge ${signedIn && emailVerified ? "online" : "offline"}`;
  signedInLabel.textContent = signedIn ? `Signed in${authEmail ? ` as ${authEmail}` : ""}` : "Signed out";
  signedInDetail.textContent = signedIn
    ? (emailVerified ? "Email verified. Reports you save to your account appear on all your devices." : "Please verify your email: open the link we sent you.")
    : "Your reports stay on this device. Sign in to keep them on all your devices.";
  authStatus.textContent = message || "";
  // The sign-in card and the signed-in account view swap on this (styles in ui.css).
  document.body.dataset.auth = signedIn ? "in" : "out";
  const avatar = document.querySelector("#account-avatar");
  if (avatar) avatar.textContent = (authEmail || "·").charAt(0).toUpperCase();
  const verifyBox = document.querySelector("#account-verify");
  if (verifyBox) verifyBox.hidden = !signedIn || emailVerified;
  if (!signedIn) staffTwoFactorNeeded = false;
  const staffTwoFactorBox = document.querySelector("#account-staff-2fa");
  if (staffTwoFactorBox) staffTwoFactorBox.hidden = !signedIn || !staffTwoFactorNeeded;
  const ydAccount = document.querySelector("#yd-account-list");
  if (ydAccount && !signedIn) ydAccount.innerHTML = "<li>Sign in to see what is saved in your account.</li>";
  if (!signedIn) ydExportCache = null;
  const careTeamPanel = document.querySelector("#clinician-access");
  if (careTeamPanel && !signedIn) delete careTeamPanel.dataset.ready;
  if (careTeamPanel && signedIn && careTeamLoadedFor !== authToken && document.readyState !== "loading") {
    careTeamLoadedFor = authToken;
    loadCareTeam();
  }
  if (!signedIn) careTeamLoadedFor = "";
  refreshReviewDemoProof();
}

function getAuthPayload() {
  return {
    email: document.querySelector("#auth-email").value.trim(),
    password: document.querySelector("#auth-password").value,
    role: document.querySelector("#auth-role").value,
  };
}

function validateAuthPayload(payload, requireRole = true) {
  if (!payload.email || !payload.password) {
    updateAuthStatus("Enter an email and password first.");
    return false;
  }
  if (payload.password.length < 12) {
    updateAuthStatus("Password must be at least 12 characters.");
    return false;
  }
  if (requireRole && !payload.role) {
    updateAuthStatus("Choose an account role first.");
    return false;
  }
  return true;
}

async function saveAuthToken(response, action) {
  authToken = response.access_token || "";
  if (!authToken) throw new Error("Missing access token");
  refreshToken = response.refresh_token || refreshToken;
  authEmail = document.querySelector("#auth-email").value.trim();
  authRole = document.querySelector("#auth-role").value;
  localStorage.setItem("carewiseAuthToken", authToken);
  if (refreshToken) localStorage.setItem("carewiseRefreshToken", refreshToken);
  localStorage.setItem("carewiseAuthEmail", authEmail);
  localStorage.setItem("carewiseAuthRole", authRole);
  addAuditEvent(`account_${action}`, `Production backend account ${action}.`);
  renderAuditTrail();
  updateAuthStatus(`Signed in after ${action}.`);
  updateProgressRail();
  await checkBackend(false);
  // Google, Apple or Microsoft sign-in has no email in the form: ask the server who this is.
  if (!authEmail) await verifyCurrentSession();
}

async function ensureTeamReviewSession() {
  if (!["clinician", "admin"].includes(document.querySelector("#auth-role").value)) {
    fillTeamAccount("clinician", false);
  }
  const payload = getAuthPayload();
  if (!validateAuthPayload(payload)) return;
  try {
    const loginResponse = await apiPost("/auth/login", {
      email: payload.email,
      password: payload.password,
    }, { skipAuth: true });
    await saveAuthToken(loginResponse, "login");
    reviewDemoStatus.textContent = "Team account logged in. Next, generate or sync the review plan.";
    return;
  } catch {
    try {
      const signupResponse = await apiPost("/auth/signup", payload, { skipAuth: true });
      await saveAuthToken(signupResponse, "signup");
      reviewDemoStatus.textContent = "Team account created and signed in. Next, generate or sync the review plan.";
    } catch {
      reviewDemoStatus.textContent = "Team account login/signup failed. Check backend status or use Account screen manually.";
      updateAuthStatus("Sign-in failed. Check your email and password, and your connection.");
    }
  }
}

async function signup() {
  const payload = getAuthPayload();
  if (!validateAuthPayload(payload)) return;
  try {
    const response = await apiPost("/auth/signup", payload, { skipAuth: true });
    await saveAuthToken(response, "signup");
  } catch (error) {
    if (String(error?.message || "").includes("403")) {
      updateAuthStatus("Clinician and admin accounts are set up by the FollowThrough Health team. Choose Patient under FollowThrough Health team sign-in, or ask the team to add your email.");
      return;
    }
    updateAuthStatus(authErrorMessage(error, "There may already be an account with this email. Try Sign in instead."));
  }
}

// requestJson throws "Backend returned <status>" for HTTP errors; anything
// else means the server could not be reached.
function authErrorMessage(error, rejectedMessage) {
  const message = String(error?.message || "");
  if (!message.startsWith("Backend returned")) {
    return "The FollowThrough Health server is not reachable right now. You can still try the sample report; results stay in this browser.";
  }
  if (message.includes("429")) return "Too many sign-in attempts. Wait a few minutes and try again.";
  if (/Backend returned 4\d\d/.test(message)) return rejectedMessage;
  return "The FollowThrough Health server had a problem. Please try again in a moment.";
}

async function login() {
  const payload = getAuthPayload();
  if (!validateAuthPayload(payload, false)) return;
  try {
    const response = await apiPost("/auth/login", {
      email: payload.email,
      password: payload.password,
    }, { skipAuth: true });
    if (response.two_factor_required) {
      askForTwoFactorCode(response.challenge);
      return;
    }
    await saveAuthToken(response, "login");
  } catch (error) {
    updateAuthStatus(authErrorMessage(error, "Email or password is incorrect."));
  }
}

// Two-step sign-in: the password was right; now ask for the authenticator code.
let pendingTwoFactorChallenge = "";
function askForTwoFactorCode(challenge) {
  pendingTwoFactorChallenge = challenge;
  const box = document.querySelector("#tf-login");
  if (box) box.hidden = false;
  document.querySelector("#tf-login-code")?.focus();
  updateAuthStatus("Enter the 6-digit code from your authenticator app to finish signing in.");
}

async function submitTwoFactorCode() {
  const code = document.querySelector("#tf-login-code").value.trim();
  if (!pendingTwoFactorChallenge || code.length < 6) {
    updateAuthStatus("Enter the 6-digit code from your authenticator app.");
    return;
  }
  try {
    const response = await apiPost("/auth/login/two-factor", { challenge: pendingTwoFactorChallenge, code }, { skipAuth: true });
    pendingTwoFactorChallenge = "";
    document.querySelector("#tf-login").hidden = true;
    document.querySelector("#tf-login-code").value = "";
    await saveAuthToken(response, "login");
  } catch (error) {
    updateAuthStatus(String(error?.message || "").includes("429")
      ? "Too many tries. Wait a few minutes and try again."
      : "That code didn't work. Check it, or log in again if it has been more than 5 minutes.");
  }
}

async function requestPasswordReset() {
  const email = document.querySelector("#auth-email").value.trim();
  if (!email) {
    updateAuthStatus("Enter your email first, then request a reset.");
    return;
  }
  try {
    const response = await apiPost("/auth/password-reset/request", { email }, { skipAuth: true });
    if (response.reset_token) {
      document.querySelector("#reset-token").value = response.reset_token;
      updateAuthStatus("Reset token created for local testing. Enter a new password and set it.");
      return;
    }
    updateAuthStatus(response.delivery_status === "email_queued"
      ? "Reset email queued. Check your inbox for the reset link."
      : "FollowThrough Health could not email a reset link right now. Please try again later. Reports explained on this device are still here.");
  } catch (error) {
    updateAuthStatus(serverBusy(error) ? SERVER_BUSY_MESSAGE : "We couldn't send the reset email. Check your connection and try again.");
  }
}

async function requestEmailVerification() {
  if (!authToken) {
    updateAuthStatus("Sign in before requesting email verification.");
    return;
  }
  try {
    const response = await apiPost("/auth/email-verification/request", {});
    if (response.verification_token) {
      document.querySelector("#verify-token").value = response.verification_token;
      updateAuthStatus("Verification token created for local testing. Confirm your email.");
      return;
    }
    updateAuthStatus(response.delivery_status === "already_verified"
      ? "Email is already verified."
      : "Verification email queued. Check your inbox for the link.");
  } catch (error) {
    updateAuthStatus(serverBusy(error) ? SERVER_BUSY_MESSAGE : "We couldn't send the confirmation email. Check your connection and try again.");
  }
}

async function confirmEmailVerification() {
  const token = document.querySelector("#verify-token").value.trim();
  if (!token) {
    updateAuthStatus("Paste the code from your confirmation email first.");
    return;
  }
  try {
    const session = await apiPost("/auth/email-verification/confirm", { token }, { skipAuth: true });
    emailVerified = Boolean(session.email_verified);
    if (session.email) authEmail = session.email;
    if (session.role) authRole = session.role;
    localStorage.setItem("carewiseEmailVerified", String(emailVerified));
    localStorage.setItem("carewiseAuthEmail", authEmail);
    localStorage.setItem("carewiseAuthRole", authRole);
    document.querySelector("#verify-token").value = "";
    updateAuthStatus("Email verified.");
  } catch {
    updateAuthStatus("Email verification failed. The token may be expired or already used.");
  }
}

async function confirmPasswordReset() {
  const token = document.querySelector("#reset-token").value.trim();
  const newPassword = document.querySelector("#reset-password").value;
  if (!token) {
    updateAuthStatus("Paste the code from your password reset email first.");
    return;
  }
  if (newPassword.length < 12) {
    updateAuthStatus("New password must be at least 12 characters.");
    return;
  }
  try {
    const response = await apiPost("/auth/password-reset/confirm", {
      token,
      new_password: newPassword,
    }, { skipAuth: true });
    document.querySelector("#auth-password").value = newPassword;
    document.querySelector("#reset-token").value = "";
    document.querySelector("#reset-password").value = "";
    if (response.two_factor_required) {
      askForTwoFactorCode(response.challenge);
      return;
    }
    await saveAuthToken(response, "password_reset");
  } catch {
    updateAuthStatus("Password reset failed. The token may be expired or already used.");
  }
}

function logout() {
  const tokenToRevoke = refreshToken;
  clearAuthSession();
  if (tokenToRevoke) {
    apiPost("/auth/logout", { refresh_token: tokenToRevoke }, { skipAuth: true }).catch(() => {});
  }
  addAuditEvent("account_logout", "Signed out locally and cleared backend patient link.");
  renderAuditTrail();
  updateAuthStatus("You have signed out. Reports explained on this device are still here.");
  setBackendStatus(backendAvailable, backendAvailable ? "Signed out." : "Signed out.");
}

// Deletes the account and everything saved with it on the server, straight away
// (the same self-service deletion the phone app offers).
async function deleteAccount() {
  if (!authToken) {
    updateAuthStatus("Sign in to delete your account.");
    return;
  }
  const confirmed = window.confirm("Delete your account? This deletes your account and everything saved with it on FollowThrough Health: saved reports, health record, reminders, doctor links and plan. It cannot be undone. A paid plan is not cancelled by this; cancel it first from \"Manage or cancel plan\".");
  if (!confirmed) {
    updateAuthStatus("Your account was not deleted.");
    return;
  }
  try {
    await requestJson("DELETE", "/privacy/me");
    clearAuthSession();
    updateAuthStatus("Your account and the data saved with it were deleted. Reports kept only in this browser stay here; use \"Clear history\" in History to remove them.");
  } catch (error) {
    updateAuthStatus(serverBusy(error) ? `${SERVER_BUSY_MESSAGE} Your account has not been deleted yet.` : "Your account could not be deleted right now. Check your connection and try again, or contact FollowThrough Health support.");
  }
}

function clearAuthSession() {
  authToken = "";
  refreshToken = "";
  authEmail = "";
  authRole = "";
  emailVerified = false;
  backendPatientId = "";
  localStorage.removeItem("carewiseAuthToken");
  localStorage.removeItem("carewiseRefreshToken");
  localStorage.removeItem("carewiseAuthEmail");
  localStorage.removeItem("carewiseAuthRole");
  localStorage.removeItem("carewiseEmailVerified");
  localStorage.removeItem("carewiseBackendPatientId");
}

async function recordConsentToBackend(showStatus = true) {
  const accepted = document.querySelector("#privacy-consent").checked;
  if (!authToken) {
    if (showStatus) updateAuthStatus("Sign in first to record your consent.");
    return;
  }
  try {
    const response = await apiPost("/consent", {
      consent_type: "care_planning",
      version: "2026-06-15",
      accepted,
      region: document.querySelector("#location").value.trim() || "US",
      source: "web",
    });
    addAuditEvent("backend_consent_recorded", `Consent ${accepted ? "accepted" : "declined"} on backend as ${response.id}.`);
    renderAuditTrail();
    updateAuthStatus(`Consent ${accepted ? "accepted" : "declined"} and recorded.`);
  } catch {
    if (showStatus) updateAuthStatus("Consent could not sync. Local consent was saved.");
  }
}

async function apiGet(path, options = {}) {
  return requestJson("GET", path, undefined, options);
}

async function apiPost(path, payload, options = {}) {
  return requestJson("POST", path, payload, options);
}

async function apiPut(path, payload) {
  return requestJson("PUT", path, payload);
}

// 20 Dec 2026: when the API's host answers 429/502/503/504 (busy, waking up or restarting, as on
// 17-19 Dec), say so instead of asking people to check their own connection.
const SERVER_BUSY_MESSAGE = "FollowThrough Health's server is busy or waking up. Please try again in a minute.";
function serverBusy(error) {
  return /\b(?:429|502|503|504)\b/.test(String(error?.message || ""));
}

async function requestJson(method, path, payload, options = {}) {
  const isFormData = typeof FormData !== "undefined" && payload instanceof FormData;
  const headers = isFormData ? {} : { "Content-Type": "application/json" };
  if (authToken && !options.skipAuth) headers.Authorization = `Bearer ${authToken}`;
  const body = isFormData ? payload : (payload ? JSON.stringify(payload) : undefined);

  if (typeof fetch === "function") {
    // A sleeping server can leave a request hanging, which used to keep the
    // status lights on "Checking" forever. Give up after timeoutMs so callers
    // can show "Waking up" or "Offline" and retry.
    const controller = options.timeoutMs && typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), options.timeoutMs) : null;
    try {
      const response = await fetch(`${backendBaseUrl}${path}`, {
        method,
        headers,
        body,
        signal: controller ? controller.signal : undefined,
      });
      if (!response.ok) throw new Error(`Backend returned ${response.status}`);
      return response.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open(method, `${backendBaseUrl}${path}`);
    Object.entries(headers).forEach(([name, value]) => request.setRequestHeader(name, value));
    request.onload = () => {
      if (request.status < 200 || request.status >= 300) {
        reject(new Error(`Backend returned ${request.status}`));
        return;
      }
      try {
        resolve(JSON.parse(request.responseText));
      } catch (error) {
        reject(error);
      }
    };
    request.onerror = () => reject(new Error("Backend request failed"));
    request.send(body);
  });
}

// Anonymous daily counts of a few actions (no report text, no account, no IP kept)
// so the team can see whether people use FollowThrough Health. Off for Do Not Track, during the
// guided demo's own steps, and on local copies unless switched on for testing.
function trackUsage(name) {
  try {
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
    // Automated browsers (our own scheduled monitors, test runs, crawlers driven by WebDriver)
    // are not people, so they are never counted. Tests of this code switch it on explicitly.
    if (navigator.webdriver && localStorage.getItem("carewiseTrackAutomation") !== "1") return;
    const local = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
    if (local && localStorage.getItem("carewiseTrackLocal") !== "1") return;
    fetch(`${backendBaseUrl}/product/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, source: "web" }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

// Core-workflow funnel (22 Nov 2026), same anonymous daily counts as above:
// - home_viewed: the homepage was opened;
// - returning_visit: this browser was here on an earlier day. Only the last visit's date is kept,
//   on this device; nothing about it is sent except the one count;
// - source_line_viewed: someone opened "the line in your report" under a result.
function trackVisit() {
  try {
    const path = window.location.pathname;
    if (/(^|\/)(index\.html)?$/.test(path)) trackUsage("home_viewed");
    const today = new Date().toISOString().slice(0, 10);
    const last = localStorage.getItem("ftLastVisitDay");
    if (last && last !== today) trackUsage("returning_visit");
    localStorage.setItem("ftLastVisitDay", today);
  } catch {}
}
trackVisit();
document.addEventListener("toggle", (event) => {
  const details = event.target;
  if (details?.matches?.("details.result-card-more") && details.open && details.querySelector(".result-card-source")) {
    trackReportUsage("source_line_viewed");
  }
}, true);

function trackReportUsage(name) {
  try {
    if (tourStep >= 0) return;
  } catch {}
  trackUsage(name);
}

async function postProductSignal(path, payload) {
  const response = await fetch(`${backendBaseUrl}/product/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = new Error(`Backend returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

async function checkBackend(showSuccess) {
  try {
    const health = await apiGet("/health", { timeoutMs: 10000 });
    await loadBackendReadiness();
    const sessionOk = await verifyCurrentSession();
    await loadBackendFeatures();
    await loadSubscriptionPlans();
    const authHint = authToken && sessionOk ? "Signed in and verified." : "Sign in to enable protected sync.";
    setBackendStatus(true, `${health.service} is connected. ${authHint} ${backendPatientId ? "Patient link is ready." : "Sync profile to create a patient record."}`);
    if (showSuccess) updateAuthStatus(authToken ? "You're signed in." : "Ready. Create an account or log in.");
    renderReportHistory();
    renderHomeReadiness(true);
    renderLaunchProof();
    return true;
  } catch {
    setBackendStatus(false, "The FollowThrough Health server isn't reachable right now. Reports are still explained on this device.");
    backendReadiness = {};
    renderHomeReadiness(false);
    renderSecurityReadiness();
    renderLaunchProof();
    return false;
  }
}

// The hosted API sleeps when idle and can take about a minute to wake,
// so keep retrying on page load instead of reporting it offline at once.
async function wakeBackendOnLoad(attempts = 12, delayMs = 8000) {
  renderHomeReadiness(false, true);
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    if (await checkBackend(false)) return true;
    if (attempt === attempts) break;
    renderHomeReadiness(false, true);
    setBackendStatus(false, "Waking up the FollowThrough Health server. This can take up to a minute.");
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  return false;
}

async function verifyCurrentSession() {
  if (!authToken) return false;
  try {
    const session = await apiGet("/auth/me");
    authEmail = session.email || authEmail;
    authRole = session.role || authRole;
    emailVerified = Boolean(session.email_verified);
    staffTwoFactorNeeded = Boolean(session.staff_two_factor_needed);
    localStorage.setItem("carewiseAuthEmail", authEmail);
    localStorage.setItem("carewiseAuthRole", authRole);
    localStorage.setItem("carewiseEmailVerified", String(emailVerified));
    document.querySelector("#auth-email").value = authEmail;
    document.querySelector("#auth-role").value = authRole;
    updateAuthStatus("You're signed in.");
    return true;
  } catch {
    const refreshed = await refreshAuthSession();
    if (refreshed) return verifyCurrentSession();
    clearAuthSession();
    updateAuthStatus("You were signed out for your security. Sign in again to see your saved reports.");
    return false;
  }
}

async function refreshAuthSession() {
  if (!refreshToken) return false;
  try {
    const response = await apiPost("/auth/refresh", { refresh_token: refreshToken }, { skipAuth: true });
    authToken = response.access_token || "";
    refreshToken = response.refresh_token || "";
    if (!authToken || !refreshToken) return false;
    localStorage.setItem("carewiseAuthToken", authToken);
    localStorage.setItem("carewiseRefreshToken", refreshToken);
    return true;
  } catch {
    return false;
  }
}

async function loadBackendFeatures() {
  try {
    backendFeatures = await apiGet("/features");
    renderPaymentReadiness();
    renderSecurityReadiness();
    renderOcrReadiness();
  } catch {
    backendFeatures = {};
    renderSecurityReadiness();
    renderOcrReadiness();
  }
}

async function loadBackendReadiness() {
  try {
    backendReadiness = await apiGet("/ready", { timeoutMs: 10000 });
    renderHomeReadiness(true);
  } catch {
    backendReadiness = {};
    renderHomeReadiness(false);
  }
}

function renderHomeReadiness(apiOnline = backendAvailable, waking = false) {
  if (!homeReadiness) return;
  const checks = backendReadiness.checks || {};
  const items = [
    ["API", apiOnline, apiOnline ? "Online" : waking ? "Waking up" : "Offline"],
    ["Database", checks.database, checks.database ? "Ready" : "Pending"],
    ["Storage", checks.storage, checks.storage ? "Ready" : "Pending"],
  ];
  homeReadiness.innerHTML = items.map(([label, ready, status]) => `
    <article class="${ready ? "ready" : "pending"}">
      <strong>${escapeHtml(label)}</strong>
      <span>${escapeHtml(status)}</span>
    </article>
  `).join("");
  renderLaunchProof();
}

function renderLaunchProof() {
  if (!launchProof) return;
  let outcome = null;
  try {
    outcome = JSON.parse(localStorage.getItem("carewiseReviewDemoOutcome") || "null");
  } catch {
    outcome = null;
  }
  const checks = backendReadiness.checks || {};
  const backendReady = Boolean(backendAvailable && checks.database && checks.configuration);
  const storageReady = Boolean(checks.storage || backendFeatures.report_uploads);
  const reviewReady = Boolean(outcome || localStorage.getItem("carewiseReviewDecisionSynced") === "true");
  const legalReady = true;
  const items = [
    ["Backend", backendReady, backendReady ? "API + database ready" : backendAvailable ? "API online, checks pending" : "Offline"],
    ["Review proof", reviewReady, reviewReady ? "Decision receipt ready" : "Run review demo"],
    ["Data safety", storageReady, storageReady ? "Private storage configured" : "Storage check pending"],
    ["Launch posture", legalReady, "Safe MVP, legal drafts ready"],
  ];
  launchProof.innerHTML = items.map(([label, ready, detail]) => `
    <article class="${ready ? "complete" : "pending"}">
      <strong>${escapeHtml(label)}</strong>
      <span>${escapeHtml(detail)}</span>
    </article>
  `).join("");
}

function getLaunchProofText() {
  const proofItems = [...document.querySelectorAll("#launch-proof article")].map((item) => {
    const label = item.querySelector("strong")?.textContent.trim() || "Item";
    const detail = item.querySelector("span")?.textContent.trim() || "Pending";
    return `${label}: ${detail}`;
  });
  let outcome = null;
  try {
    outcome = JSON.parse(localStorage.getItem("carewiseReviewDemoOutcome") || "null");
  } catch {
    outcome = null;
  }
  return [
    "FollowThrough Health launch proof",
    `Generated: ${new Date().toLocaleString()}`,
    ...proofItems,
    outcome ? `Clinical review receipt: ${outcome.status} for ${outcome.carePlanId}` : "Clinical review receipt: not generated yet",
    "Safety posture: educational care planning only; no diagnosis, cure, prescription, or emergency replacement claims.",
  ].join("\n");
}

function copyLaunchProof() {
  const proof = getLaunchProofText();
  navigator.clipboard?.writeText(proof)
    .then(() => {
      launchProofStatus.textContent = "Launch proof copied.";
    })
    .catch(() => {
      launchProofStatus.textContent = proof;
    });
}

function getStoreDisclosureText() {
  const checks = backendReadiness.checks || {};
  const storageReady = Boolean(checks.storage || backendFeatures.report_uploads);
  const encryptionReady = Boolean(checks.configuration);
  return [
    "FollowThrough Health app-store privacy disclosure draft",
    `Generated: ${new Date().toLocaleString()}`,
    "",
    "Data collected:",
    "- Account email and authentication data",
    "- Consent history and privacy choices",
    "- Health-related intake answers typed by the user",
    "- User-uploaded report files or pasted report text",
    "- Saved educational report explanations and recommendations",
    "- Educational care plans, check-ins, medication organizer entries, and clinical review workflow records",
    "- Subscription status when payments are enabled",
    "",
    "Purpose:",
    "- Account creation, login, and protected sync",
    "- Report organization and educational explanation",
    "- Diet, habit, medication-reminder, and follow-up planning",
    "- Safety review routing, audit trail, support, and deletion/export requests",
    "",
    "Security posture to verify before submission:",
    `- Private report storage configured: ${storageReady ? "yes" : "needs setup or verification"}`,
    `- Production configuration check: ${encryptionReady ? "ready" : "needs verification"}`,
    "- Do not store health data in analytics logs",
    "- Do not sell health data",
    "- Use encrypted transport and protected backend storage",
    "",
    "User controls:",
    "- Local data export and local data clear",
    "- Backend export request after login",
    "- Backend deletion request after login",
    "- Consent shown before care-plan generation",
    "",
    "Medical wording:",
    "- Educational care planning only",
    "- No diagnosis, cure, prescription, or emergency replacement claims",
    "- High-risk symptoms should route to emergency care or licensed clinician review",
    "",
    "Review note: final Apple Privacy details and Google Play Data Safety answers must be reviewed by legal, security, and clinical advisors before public launch.",
  ].join("\n");
}

function copyStoreDisclosure() {
  const text = getStoreDisclosureText();
  if (storeDisclosureOutput) storeDisclosureOutput.value = text;
  navigator.clipboard?.writeText(text)
    .then(() => {
      storeDisclosureStatus.textContent = "App-store privacy draft generated and copied.";
    })
    .catch(() => {
      storeDisclosureStatus.textContent = "Copy unavailable in this browser. Draft is shown in the text box.";
    });
}

function getDemoScripts() {
  try {
    return JSON.parse(localStorage.getItem("carewiseDemoScripts") || "[]");
  } catch {
    return [];
  }
}

function getLatestDemoScript() {
  return getDemoScripts()[0] || null;
}

function getDemoScriptSteps() {
  const qaReport = getLatestQaReport();
  const qaReady = qaReport ? `${qaReport.readyCount}/${qaReport.total}` : "not run";
  return [
    {
      label: "Open with mission",
      anchor: "app-title",
      ready: true,
      detail: "FollowThrough Health organizes health concerns, report text, food habits, and follow-up questions before a licensed care professional visit.",
    },
    {
      label: "Show live readiness",
      anchor: "home-title",
      ready: Boolean(backendAvailable),
      detail: backendAvailable ? "Point to API, database, and private storage readiness signals." : "Say the web prototype is visible; backend should be checked before live demos.",
    },
    {
      label: "Run patient flow",
      anchor: "home-title",
      ready: true,
      detail: "Use Run sample plan to show consent, intake, educational guidance, food/habit ideas, and safety routing.",
    },
    {
      label: "Show report support",
      anchor: "report-title",
      ready: Boolean(latestReportId || getReportHistory().length),
      detail: latestReportId || getReportHistory().length ? "Show uploaded/analyzed report history and safe next steps." : "Paste sample lab text or upload a sample report before a serious demo.",
    },
    {
      label: "Show follow-up tools",
      anchor: "reminder-title",
      ready: Boolean(getReminders().length || getCheckins().length || getMedications().length),
      detail: "Show reminders, check-ins, medication organizer, care navigation, and support inbox as retention workflows.",
    },
    {
      label: "Show clinician safety",
      anchor: "review-title",
      ready: Boolean(getReviewProofReady() || getReviewQueue().length),
      detail: getReviewProofReady() ? "Show review receipt and audit trail proof." : "Run review demo or add sample review item before investor conversations.",
    },
    {
      label: "Show QA and launch discipline",
      anchor: "qa-title",
      ready: Boolean(qaReport),
      detail: `QA report: ${qaReady}. Emphasize controlled MVP, no diagnosis/cure/prescription claims, and legal/clinical review before launch.`,
    },
    {
      label: "Close with ask",
      anchor: "launch-title",
      ready: true,
      detail: "Ask for feedback from licensed clinicians, privacy/security advisors, healthcare operators, and early users before fundraising or public launch.",
    },
  ];
}

function buildDemoScript() {
  const steps = getDemoScriptSteps();
  const readyCount = steps.filter((step) => step.ready).length;
  const script = {
    id: `demo-${Date.now()}`,
    createdAt: new Date().toISOString(),
    readyCount,
    total: steps.length,
    status: readyCount === steps.length ? "Demo path ready" : "Demo path has prep items",
    steps,
  };
  const scripts = getDemoScripts();
  scripts.unshift(script);
  localStorage.setItem("carewiseDemoScripts", JSON.stringify(scripts.slice(0, 12)));
  demoScriptStatus.textContent = `${readyCount}/${steps.length} walkthrough steps ready. ${script.status}.`;
  addAuditEvent("demo_script_built", `Demo walkthrough built with ${readyCount}/${steps.length} steps ready.`);
  renderDemoScript();
  renderAuditTrail();
}

function renderDemoScript() {
  if (!demoScriptResults) return;
  const script = getLatestDemoScript();
  if (!script) {
    demoScriptResults.innerHTML = "<article><strong>Not built yet</strong><span>Run the builder to see the recommended demo path.</span></article>";
    return;
  }
  demoScriptResults.innerHTML = `
    <article class="demo-script-summary">
      <strong>${escapeHtml(script.readyCount)}/${escapeHtml(script.total)} steps ready</strong>
      <span>${escapeHtml(script.status)}</span>
    </article>
    ${script.steps.map((step, index) => `
      <article class="${step.ready ? "complete" : "pending"}">
        <div>
          <strong>${index + 1}. ${escapeHtml(step.label)}</strong>
          <a href="#${escapeHtml(step.anchor)}">${step.ready ? "Open" : "Prep"}</a>
        </div>
        <span>${escapeHtml(step.detail)}</span>
      </article>
    `).join("")}
  `;
}

function getDemoScriptText() {
  const script = getLatestDemoScript();
  if (!script) return "FollowThrough Health demo walkthrough\nNo demo script built yet.";
  return [
    "FollowThrough Health demo walkthrough",
    `Generated: ${new Date(script.createdAt).toLocaleString()}`,
    `Status: ${script.status}`,
    `Readiness: ${script.readyCount}/${script.total}`,
    "Safety line: FollowThrough Health is educational planning support, not diagnosis, cure, prescription, insurance verification, or emergency care.",
    "",
    ...script.steps.map((step, index) => [
      `${index + 1}. ${step.label}`,
      `State: ${step.ready ? "Ready" : "Prep needed"}`,
      `Section: #${step.anchor}`,
      `Talking point: ${step.detail}`,
    ].join("\n")),
  ].join("\n\n");
}

function copyDemoScript() {
  const text = getDemoScriptText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      demoScriptStatus.textContent = "Demo walkthrough copied.";
    })
    .catch(() => {
      demoScriptStatus.textContent = "Copy unavailable. Use local JSON export to save the demo walkthrough.";
    });
}

function getInvestorBriefText() {
  const checks = backendReadiness.checks || {};
  const reportCount = getReportHistory().length;
  const savedCount = getSavedPlans().length;
  const checkinCount = getCheckins().length;
  const medicationCount = getMedications().length;
  const backendLine = backendAvailable
    ? `Live FastAPI backend connected. Database: ${checks.database ? "ready" : "pending"}. Private storage: ${(checks.storage || backendFeatures.report_uploads) ? "ready" : "pending"}.`
    : "Frontend demo is available; backend connectivity should be checked before a live demo.";
  const reviewLine = getReviewProofReady()
    ? "Clinical review demo receipt is available, showing the safer human-review workflow."
    : "Clinical review workflow exists; run the review demo before serious investor conversations.";
  return [
    "FollowThrough Health investor one-page brief",
    `Generated: ${new Date().toLocaleString()}`,
    "",
    "Mission:",
    "FollowThrough Health helps people organize health concerns, lab report text, food habits, medication notes, and follow-up questions before speaking with licensed care professionals.",
    "",
    "Problem:",
    "Patients often leave labs, portals, and insurance pages confused. They need a simple way to understand next steps, prepare better questions, track habits, and know when a clinician or emergency pathway is needed.",
    "",
    "MVP:",
    "- Account, login, consent, intake, report upload, educational report explanation, saved care plans, check-ins, medication organizer, payment placeholder, legal pages, data export/deletion request, and clinician review dashboard.",
    "- The app uses safe language: educational care planning only, no diagnosis, cure, prescription, or emergency replacement claims.",
    "",
    "Current technical posture:",
    `- ${backendLine}`,
    "- Frontend is deployed as a mobile-friendly web MVP and can feed a future React Native or Flutter app.",
    "- Reports are designed for private object storage, with audit trail and consent history in the workflow.",
    `- ${reviewLine}`,
    "",
    "Current demo assets in this browser:",
    `- Saved plans: ${savedCount}`,
    `- Reports: ${reportCount}`,
    `- Check-ins: ${checkinCount}`,
    `- Medication entries: ${medicationCount}`,
    "",
    "Business model hypothesis:",
    "- Monthly subscription tiers for education, care planning, report organization, reminders, and care-navigation support.",
    "- Future revenue may include employer, clinic, or care-navigation partnerships only after legal, privacy, security, and clinical validation.",
    "",
    "Next milestones:",
    "1. Complete clinician/nutritionist review of sample outputs.",
    "2. Add production OpenAI OCR and safer report-analysis evaluation tests.",
    "3. Connect Stripe only after refund policy, terms, privacy, and clinical review are complete.",
    "4. Build mobile app shell and run TestFlight/Android internal testing.",
    "5. Validate with real users and licensed advisors before public marketing.",
    "",
    "Ask:",
    "Seeking feedback from healthcare operators, licensed clinicians, privacy/security advisors, and early users before fundraising or public launch.",
  ].join("\n");
}

function generateInvestorBrief() {
  if (!investorBriefOutput || !investorBriefStatus) return;
  const text = getInvestorBriefText();
  investorBriefOutput.value = text;
  investorBriefStatus.textContent = "Investor brief generated. Review before sharing externally.";
  addAuditEvent("investor_brief_generated", "Investor one-page brief generated in Launch Readiness.");
}

function getPilotLeads() {
  try {
    return JSON.parse(localStorage.getItem("carewisePilotLeads") || "[]");
  } catch {
    return [];
  }
}

function renderPilotLeads() {
  if (!pilotLeads) return;
  const leads = getPilotLeads();
  if (!leads.length) {
    pilotLeads.innerHTML = "<p>No pilot leads saved yet.</p>";
    return;
  }
  pilotLeads.innerHTML = leads.map((lead) => `
    <article>
      <div>
        <strong>${escapeHtml(lead.name)}</strong>
        <span>${escapeHtml(lead.role)} · ${escapeHtml(lead.followup)}</span>
      </div>
      <p>${escapeHtml(lead.notes || "No notes saved.")}</p>
      <small>${escapeHtml(lead.email)} · ${escapeHtml(new Date(lead.createdAt).toLocaleString())}</small>
    </article>
  `).join("");
}

function savePilotLead() {
  const name = document.querySelector("#pilot-name")?.value.trim() || "";
  const email = document.querySelector("#pilot-email")?.value.trim() || "";
  const role = document.querySelector("#pilot-role")?.value || "Early user";
  const followup = document.querySelector("#pilot-followup")?.value || "This week";
  const notes = document.querySelector("#pilot-notes")?.value.trim() || "";
  if (!name || !email) {
    pilotStatus.textContent = "Add a name and email before saving a pilot lead.";
    return;
  }
  const leads = getPilotLeads();
  leads.unshift({
    id: `pilot-${Date.now()}`,
    name,
    email,
    role,
    followup,
    notes,
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem("carewisePilotLeads", JSON.stringify(leads.slice(0, 30)));
  pilotStatus.textContent = `${name} saved locally for ${followup.toLowerCase()} follow-up.`;
  addAuditEvent("pilot_lead_saved", `${name} saved as ${role}.`);
  renderPilotLeads();
  renderAuditTrail();
}

function fillSamplePilotLead() {
  setFieldValue("#pilot-name", "Dr. Maya Patel");
  setFieldValue("#pilot-email", "maya.patel@example.com");
  setFieldValue("#pilot-role", "Clinician advisor");
  setFieldValue("#pilot-followup", "This week");
  setFieldValue("#pilot-notes", "Review report-summary wording, red-flag routing, and clinician dashboard before any public pilot.");
  pilotStatus.textContent = "Sample clinician advisor lead filled. Save it when ready.";
}

function getPilotListText() {
  const leads = getPilotLeads();
  if (!leads.length) return "FollowThrough Health pilot leads\nNo pilot leads saved yet.";
  return [
    "FollowThrough Health pilot leads",
    `Generated: ${new Date().toLocaleString()}`,
    "",
    ...leads.map((lead, index) => [
      `${index + 1}. ${lead.name} (${lead.role})`,
      `Email: ${lead.email}`,
      `Follow-up: ${lead.followup}`,
      `Notes: ${lead.notes || "No notes saved."}`,
      `Saved: ${new Date(lead.createdAt).toLocaleString()}`,
    ].join("\n")),
  ].join("\n\n");
}

function copyPilotList() {
  const text = getPilotListText();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text)
      .then(() => {
        pilotStatus.textContent = "Pilot lead list copied.";
      })
      .catch(() => {
        pilotStatus.textContent = "Copy unavailable. Use local JSON export to save pilot leads.";
      });
    return;
  }
  pilotStatus.textContent = "Copy unavailable. Use local JSON export to save pilot leads.";
}

function getReviewProofReady() {
  let outcome = null;
  try {
    outcome = JSON.parse(localStorage.getItem("carewiseReviewDemoOutcome") || "null");
  } catch {
    outcome = null;
  }
  return Boolean(outcome || localStorage.getItem("carewiseReviewDecisionSynced") === "true");
}

function getSafetyLanguageReady() {
  const pageText = document.body?.textContent?.toLowerCase() || "";
  return pageText.includes("no diagnosis") || pageText.includes("educational care planning");
}

function renderPreflightReport(items) {
  if (!preflightReport) return;
  preflightReport.innerHTML = items.map((item) => `
    <article class="${item.ready ? "complete" : "pending"}">
      <strong>${escapeHtml(item.label)}</strong>
      <span>${escapeHtml(item.detail)}</span>
    </article>
  `).join("");
}

async function runLaunchPreflight() {
  if (!preflightReport || !preflightStatus) return;
  preflightStatus.textContent = "Running FollowThrough Health launch preflight.";
  renderPreflightReport([
    { label: "Preflight", ready: false, detail: "Checking live systems" },
  ]);
  const apiOnline = await checkBackend(false);
  const checks = backendReadiness.checks || {};
  const sessionReady = Boolean(authToken && authEmail && (await verifyCurrentSession()));
  const storageReady = Boolean(checks.storage || backendFeatures.report_uploads);
  const reviewReady = getReviewProofReady();
  const safetyReady = getSafetyLanguageReady();
  const items = [
    { label: "API", ready: apiOnline, detail: apiOnline ? "Live backend responded" : "Backend is offline" },
    { label: "Database", ready: Boolean(checks.database), detail: checks.database ? "PostgreSQL ready" : "Database check pending" },
    { label: "Configuration", ready: Boolean(checks.configuration), detail: checks.configuration ? "Production config ready" : "Config check pending" },
    { label: "Private storage", ready: storageReady, detail: storageReady ? "Report storage ready" : "Add R2/S3 storage secrets" },
    { label: "Signed-in demo", ready: sessionReady, detail: sessionReady ? `Session verified for ${authEmail}` : "Log in before showing protected sync" },
    { label: "Patient sync", ready: Boolean(backendPatientId), detail: backendPatientId ? "Patient profile linked" : "Sync profile before demo" },
    { label: "Review proof", ready: reviewReady, detail: reviewReady ? "Clinical review receipt exists" : "Run and approve review demo" },
    { label: "Safe wording", ready: safetyReady, detail: safetyReady ? "Non-diagnostic wording present" : "Review medical disclaimer wording" },
  ];
  renderPreflightReport(items);
  const readyCount = items.filter((item) => item.ready).length;
  preflightStatus.textContent = `${readyCount}/${items.length} preflight checks ready. ${readyCount === items.length ? "Good for a controlled MVP demo." : "Fix pending items before a serious demo."}`;
  addAuditEvent("launch_preflight", `Launch preflight completed with ${readyCount}/${items.length} checks ready.`);
}

function renderSecurityReadiness() {
  if (!securityReadiness) return;
  const checks = backendReadiness.checks || {};
  const items = [
    ["Database", checks.database, "PostgreSQL is reachable."],
    ["Configuration", checks.configuration, "Production settings passed startup checks."],
    ["Storage mode", checks.storage, "Report storage configuration is valid."],
    ["Auth session", backendFeatures.auth_session, "Backend verifies saved login tokens."],
    ["Refresh tokens", backendFeatures.refresh_tokens, "Longer sessions rotate safely."],
    ["Rate limits", backendFeatures.auth_rate_limit, "Signup, login, and reset abuse protection."],
    ["Email verify", backendFeatures.email_verification, "Users can prove email ownership."],
    ["Password reset", backendFeatures.password_reset, "Users can recover accounts."],
    ["Email delivery", backendFeatures.email_delivery, "SMTP provider connected."],
    ["Private storage", backendFeatures.report_uploads, "Reports upload through backend storage."],
    ["Image OCR", backendFeatures.image_ocr, "OpenAI OCR key connected."],
  ];
  securityReadiness.innerHTML = items.map(([label, ready, description]) => `
    <article class="${ready ? "ready" : "pending"}">
      <strong>${escapeHtml(label)}</strong>
      <span>${ready ? "Ready" : "Needs setup"} · ${escapeHtml(description)}</span>
    </article>
  `).join("");
}

function renderPaymentReadiness() {
  if (backendFeatures.stripe_checkout && backendFeatures.stripe_webhook) {
    paymentBadge.textContent = "Stripe live";
    paymentBadge.className = "sync-badge online";
    paymentStatus.textContent = "Stripe Checkout and webhook automation are configured.";
    return;
  }
  if (backendFeatures.stripe_checkout) {
    paymentBadge.textContent = "Checkout ready";
    paymentBadge.className = "sync-badge online";
    paymentStatus.textContent = "Stripe Checkout is configured. Add the webhook secret to activate subscription status updates.";
    return;
  }
  paymentBadge.textContent = "Manual checkout";
  paymentBadge.className = "sync-badge offline";
  paymentStatus.textContent = "Add Stripe keys in Render to replace this manual checkout placeholder.";
}

async function loadSubscriptionPlans() {
  try {
    subscriptionPlans = await apiGet("/subscriptions/plans");
    renderSubscriptionPlans();
  } catch {
    subscriptionPlans = [];
  }
}

function renderSubscriptionPlans() {
  if (!subscriptionPlans.length) return;
  const selectedPlan = document.querySelector("input[name='plan']:checked")?.value || "basic";
  const planOptions = document.querySelector(".plan-options");
  const paymentGrid = document.querySelector(".payment-grid");
  planOptions.innerHTML = subscriptionPlans.map((plan) => `
    <label class="plan-card">
      <input type="radio" name="plan" value="${escapeHtml(plan.plan_code)}" ${plan.plan_code === selectedPlan ? "checked" : ""} />
      <span class="plan-name">${escapeHtml(plan.name)}</span>
      <strong>${Number(plan.monthly_price_usd) ? `$${Number(plan.monthly_price_usd)}/mo` : "Free"}</strong>
      <span>${escapeHtml(plan.summary)}</span>
    </label>
  `).join("");
  paymentGrid.innerHTML = subscriptionPlans.map((plan) => `
    <article>
      <strong>${escapeHtml(plan.name)}</strong>
      <span>${Number(plan.monthly_price_usd) ? `$${Number(plan.monthly_price_usd)}/mo` : "Free"}</span>
      <p>${escapeHtml(plan.summary)}</p>
      <ul>${(plan.features || []).map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}</ul>
    </article>
  `).join("");
}

function profileToBackendPayload(profile) {
  return {
    name: profile.name || "FollowThrough Health Patient",
    date_of_birth: "",
    sex_at_birth: profile.sex,
    conditions: profile.conditions,
    allergies: profile.allergies,
    insurance_status: document.querySelector("#insurance").value,
    location_region: document.querySelector("#location").value.trim() || "US",
  };
}

async function ensureBackendPatient(showStatus = true) {
  if (!authToken) {
    if (showStatus) updateAuthStatus("Sign in first to save your profile.");
    return "";
  }
  const online = backendAvailable || await checkBackend(false);
  if (!online) return "";
  const response = await apiPut("/patients/me/profile", profileToBackendPayload(getProfile()));
  backendPatientId = response.patient_id;
  localStorage.setItem("carewiseBackendPatientId", backendPatientId);
  if (showStatus) setBackendStatus(true, `Backend patient profile saved: ${backendPatientId}`);
  addAuditEvent("backend_patient_saved", `Backend patient profile saved: ${backendPatientId}.`);
  renderAuditTrail();
  return backendPatientId;
}

async function syncProfileToBackend(showStatus = true) {
  try {
    const patientId = await ensureBackendPatient(showStatus);
    if (!patientId) {
      if (showStatus) setBackendStatus(false, "The server isn't reachable right now. Try again in a minute.");
      renderReviewDemoChecklist();
      renderReviewDemoGuidance();
      return;
    }
    if (showStatus) setBackendStatus(true, `Profile linked to backend patient ${patientId}.`);
    renderReviewDemoChecklist();
    renderReviewDemoGuidance();
  } catch {
    setBackendStatus(false, "Profile sync failed. Local storage is still active.");
    renderReviewDemoChecklist();
    renderReviewDemoGuidance();
  }
}

async function syncMedicationToBackend(medication, showStatus = false) {
  try {
    const patientId = await ensureBackendPatient(false);
    if (!patientId) return;
    await apiPost(`/patients/${patientId}/medications`, {
      name: medication.name,
      dose: medication.dose,
      timing: medication.timing,
      refill_date: medication.refill,
      notes: medication.notes,
    });
    addAuditEvent("backend_medication_synced", `${medication.name} synced to backend for patient ${patientId}.`);
    renderAuditTrail();
    if (showStatus) setBackendStatus(true, `${medication.name} synced to backend.`);
  } catch {
    if (showStatus) setBackendStatus(false, "Medication sync failed. Local medication was saved.");
  }
}

function latestPlanToBackendPayload(plan, patientId) {
  return {
    patient_id: patientId,
    symptom_text: plan.symptoms,
    goals: plan.goals,
    diet_style: plan.dietStyle,
    activity_level: plan.activityLevel,
  };
}

function getPendingReviewItemForSync() {
  return getReviewQueue().find((item) => !item.backendCarePlanId && !item.backendSynced && item.symptoms);
}

function reviewItemToBackendPayload(item, patientId) {
  return {
    patient_id: patientId,
    symptom_text: item.symptoms || item.summary || "FollowThrough Health clinician review item.",
    goals: ["doctor", "diet", "tracking"],
    diet_style: document.querySelector("#diet-style")?.value || "flexible",
    activity_level: document.querySelector("#activity-level")?.value || "sedentary",
  };
}

async function syncLatestPlanToBackend(showStatus = true) {
  try {
    const fallbackReviewItem = lastGeneratedPlan ? null : getPendingReviewItemForSync();
    if (!lastGeneratedPlan && !fallbackReviewItem) {
      if (showStatus) setBackendStatus(backendAvailable, "Generate a care plan or local review item before syncing.");
      return;
    }
    const patientId = await ensureBackendPatient(false);
    if (!patientId) {
      if (showStatus) setBackendStatus(false, authToken ? "Sync profile before syncing the care plan." : "Sign in before syncing the care plan.");
      return;
    }
    const payload = lastGeneratedPlan
      ? latestPlanToBackendPayload(lastGeneratedPlan, patientId)
      : reviewItemToBackendPayload(fallbackReviewItem, patientId);
    const response = await apiPost("/care-plans/generate", payload);
    if (lastGeneratedPlan) lastGeneratedPlan.backendCarePlanId = response.id;
    attachBackendReviewIdToLocalItem(response, fallbackReviewItem?.id);
    addAuditEvent("backend_plan_synced", `Care plan synced to backend as ${response.id} with ${response.status} status.`);
    renderAuditTrail();
    if (showStatus) setBackendStatus(true, `Latest care plan synced: ${response.id}`);
  } catch {
    if (showStatus) setBackendStatus(false, "Care plan sync failed. Local plan is still available.");
  }
}

async function loadBackendAuditEvents() {
  try {
    if (!authToken) {
      updateAuthStatus("Sign in before loading consent history.");
      return;
    }
    const online = backendAvailable || await checkBackend(false);
    if (!online) {
      setBackendStatus(false, "The server isn't reachable right now. Try again in a minute.");
      return;
    }
    const response = await apiGet("/consent/history");
    const events = response.items.map((event) => ({
      id: event.id,
      createdAt: event.created_at,
      action: "backend_consent_history",
      message: `${event.consent_type} ${event.accepted ? "accepted" : "declined"} in ${event.region || "unknown region"} from ${event.source}.`,
    }));
    localStorage.setItem("carewiseAuditEvents", JSON.stringify(events.slice(0, 50)));
    renderAuditTrail();
    setBackendStatus(true, `Loaded ${events.length} backend consent record${events.length === 1 ? "" : "s"}.`);
  } catch {
    setBackendStatus(false, "Could not load your consent history.");
  }
}

// The card under the upload box: which file is being read, real progress when the photo reader
// reports it (otherwise a moving bar, never a made-up percentage), and Cancel. Cancel moves the
// reading token on, so a result that arrives later is ignored.
let readingToken = 0;
function startReading(file) {
  readingToken += 1;
  const card = document.querySelector("#reading-card");
  if (card) {
    document.querySelector("#reading-name").textContent = file.name || "Your report";
    const kind = file.type === "application/pdf" || /\.pdf$/i.test(file.name) ? "PDF" : file.type.startsWith("image/") ? (reportLanguage === "es" ? "Foto" : "Photo") : (reportLanguage === "es" ? "Texto" : "Text file");
    document.querySelector("#reading-meta").textContent = `${kind}${file.size ? ` · ${Math.max(1, Math.round(file.size / 1024))} KB` : ""}`;
    setReadingProgress(null, "Reading on this device. Nothing is uploaded.");
    card.hidden = false;
    // On a phone the card can open below the bottom tab bar; bring it into view.
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    card.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
  }
  return readingToken;
}
function readingStopped(token) {
  return token !== readingToken;
}
function setReadingProgress(fraction, step) {
  const bar = document.querySelector("#reading-bar");
  if (bar) {
    const known = typeof fraction === "number" && Number.isFinite(fraction);
    bar.classList.toggle("is-indeterminate", !known);
    if (known) {
      const percent = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
      bar.setAttribute("aria-valuenow", String(percent));
      bar.style.setProperty("--reading-progress", `${percent}%`);
    } else {
      bar.removeAttribute("aria-valuenow");
    }
  }
  if (step) {
    const stepLine = document.querySelector("#reading-step");
    if (stepLine) stepLine.textContent = step;
  }
}
function finishReading(token) {
  if (readingStopped(token)) return;
  const card = document.querySelector("#reading-card");
  if (card) card.hidden = true;
}
document.querySelector("#reading-cancel")?.addEventListener("click", () => {
  readingToken += 1;
  const card = document.querySelector("#reading-card");
  if (card) card.hidden = true;
  const input = document.querySelector("#report-file");
  if (input) input.value = "";
  reportStatus.textContent = "Stopped. Nothing from that file was used. Choose another file or type the results.";
  document.querySelector(".composer-drop input")?.focus();
});

function handleReportFileSelection() {
  const file = document.querySelector("#report-file").files?.[0];
  if (!file) return;
  const token = startReading(file);
  latestReportId = "";
  ocrChecks = [];
  ocrReviewed = [];
  reportFromPhoto = false;
  renderOcrChecks();
  document.querySelector("#report-name").value = file.name;
  updateProgressRail();
  if (file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt")) {
    reportStatus.textContent = "Reading text report from file.";
    const reader = new FileReader();
    reader.onload = () => {
      if (readingStopped(token)) return;
      finishReading(token);
      document.querySelector("#report-text").value = String(reader.result || "").slice(0, 12000);
      updateProgressRail();
      analyzeAndShowReport();
    };
    reader.onerror = () => {
      if (readingStopped(token)) return;
      finishReading(token);
      reportStatus.textContent = "Could not read the text file. Paste the report text manually.";
    };
    reader.readAsText(file);
    return;
  }
  const isImage = file.type.startsWith("image/");
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (isPdf) {
    readPdfTextLocally(file, token);
    return;
  }
  if (isImage) {
    readPhotoTextLocally(file, token);
    return;
  }
  finishReading(token);
  reportStatus.textContent = "FollowThrough Health reads PDFs, photos and text files. Choose one of those, or type the results below.";
}

// Text-based PDFs are read in the browser, so the file never leaves the
// device and analysis works without an account or the API.
// PDF.js is served from this site (vendor/pdfjs, Apache-2.0) so a network that
// blocks the CDN cannot break PDF reading; the CDN is only a fallback.
const PDFJS_VERSION = "6.3.289";
const PDFJS_SOURCES = [
  { module: "vendor/pdfjs/pdf.min.js", worker: "vendor/pdfjs/pdf.worker.min.js" },
  { module: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.min.mjs`, worker: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.mjs` },
];
let pdfjsLoading = null;

// PDF.js 6 calls Map.prototype.getOrInsertComputed, which older browsers (and Safari
// before 2026) do not have; add it so page rendering works everywhere.
for (const MapType of [Map, WeakMap]) {
  if (!MapType.prototype.getOrInsertComputed) {
    Object.defineProperty(MapType.prototype, "getOrInsertComputed", {
      value(key, compute) {
        if (!this.has(key)) this.set(key, compute(key));
        return this.get(key);
      },
      configurable: true,
      writable: true,
    });
  }
  if (!MapType.prototype.getOrInsert) {
    Object.defineProperty(MapType.prototype, "getOrInsert", {
      value(key, value) {
        if (!this.has(key)) this.set(key, value);
        return this.get(key);
      },
      configurable: true,
      writable: true,
    });
  }
}

function loadPdfjs() {
  pdfjsLoading ??= (async () => {
    for (const source of PDFJS_SOURCES) {
      try {
        const pdfjs = await import(new URL(source.module, document.baseURI).href);
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(source.worker, document.baseURI).href;
        return pdfjs;
      } catch {
        // Try the next source.
      }
    }
    pdfjsLoading = null;
    throw new Error("PDF reader unavailable");
  })();
  return pdfjsLoading;
}

// Rebuilds text lines from positioned PDF text. Items within half a line height
// of each other belong to one row, so a table cell nudged by a superscript
// footnote (Labcorp's "Cholesterol, Total 01") stays on the row with its value.
function pdfTextRows(items) {
  const rows = [];
  items
    .filter((item) => item.str?.trim())
    .map((item) => ({ x: item.transform[4], y: item.transform[5], w: item.width || 0, h: item.height || 10, text: item.str.trim() }))
    .sort((a, b) => b.y - a.y)
    .forEach((item) => {
      const row = rows.find((candidate) => Math.abs(candidate.y - item.y) <= 0.5 * Math.max(candidate.h, item.h));
      if (row) {
        row.parts.push(item);
        row.h = Math.max(row.h, item.h);
      } else {
        rows.push({ y: item.y, h: item.h, parts: [item] });
      }
    });
  return rows.map((row) => {
    const parts = row.parts.sort((a, b) => a.x - b.x);
    return {
      text: parts.map((part) => part.text).join(" "),
      x0: Math.min(...parts.map((part) => part.x)),
      x1: Math.max(...parts.map((part) => part.x + part.w)),
      y: row.y,
      h: row.h,
    };
  });
}

function groupPdfTextRows(items) {
  return pdfTextRows(items).map((row) => row.text).join("\n");
}

// Text plus where each row sits on its page, so a result can be shown on the original page.
async function extractPdfPages(file, maxPages = 10) {
  const pdfjs = await loadPdfjs();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const pdf = await loadingTask.promise;
  const pages = [];
  const rows = [];
  try {
    for (let number = 1; number <= Math.min(pdf.numPages, maxPages); number += 1) {
      const content = await (await pdf.getPage(number)).getTextContent();
      const pageRows = pdfTextRows(content.items);
      pages.push(pageRows.map((row) => row.text).join("\n"));
      pageRows.forEach((row) => rows.push({ ...row, page: number }));
    }
  } finally {
    // Release the parsed document and its worker so repeated uploads do not pile up memory.
    await loadingTask.destroy();
  }
  return { text: pages.join("\n").trim(), rows };
}

async function extractPdfText(file, maxPages = 10) {
  return (await extractPdfPages(file, maxPages)).text;
}

// The file the current report text came from: a PDF (its text rows) or the images read from a
// photo or scan (their line boxes). It stays in this tab's memory only, and is used only while
// the report box still holds exactly the text read from it.
let reportSourcePdf = null;

// Opens the original PDF page and marks the row a result was read from. The page is drawn
// from the file still held in this tab; nothing is uploaded.
async function showSourcePage(line) {
  const row = sourcePdfRowFor(line);
  const dialog = document.querySelector("#source-page-dialog");
  if (!row || !dialog?.showModal) return;
  const es = reportLanguage === "es";
  const canvas = dialog.querySelector("#source-page-canvas");
  const mark = dialog.querySelector("#source-page-mark");
  const frame = dialog.querySelector("#source-page-frame");
  dialog.querySelector("#source-page-title").textContent = es ? "De dónde viene este resultado" : "Where this result comes from";
  dialog.querySelector(".source-page-privacy").textContent = es ? "Se muestra desde el archivo en este dispositivo. No se sube nada." : "Shown from the file on this device. Nothing is uploaded.";
  const what = reportSourcePdf.images && reportSourcePdf.kind === "photo" ? (es ? "Su foto" : "Your photo") : (es ? `Página ${row.page} de su informe` : `Page ${row.page} of your report`);
  dialog.querySelector("#source-page-note").textContent = es ? `${what}. La línea marcada es: ${line}` : `${what}. The marked line is: ${line}`;
  canvas.setAttribute("aria-label", es ? `Página ${row.page} de su informe, con la línea "${line}" marcada` : `Page ${row.page} of your report, with the line "${line}" marked`);
  mark.hidden = true;
  if (!dialog.open) dialog.showModal();
  if (reportSourcePdf.images) {
    const image = reportSourcePdf.images[row.page - 1];
    const width = Math.min(Math.max(frame.clientWidth || 640, 720), 1000);
    const scale = width / image.width;
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${image.height * scale}px`;
    canvas.getContext("2d").drawImage(image, 0, 0);
    const pad = 4;
    Object.assign(mark.style, {
      left: `${(row.box.x0 - pad) * scale}px`,
      top: `${(row.box.y0 - pad) * scale}px`,
      width: `${(row.box.x1 - row.box.x0 + pad * 2) * scale}px`,
      height: `${(row.box.y1 - row.box.y0 + pad * 2) * scale}px`,
    });
    mark.hidden = false;
    frame.scrollTo({ top: Math.max(0, mark.offsetTop - frame.clientHeight / 2), left: Math.max(0, mark.offsetLeft - 8) });
    return;
  }
  const pdfjs = await loadPdfjs();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await reportSourcePdf.file.arrayBuffer()) });
  try {
    const page = await (await loadingTask.promise).getPage(row.page);
    // At least 720px wide so the text is readable on a phone; the frame scrolls to the marked row.
    const width = Math.min(Math.max(frame.clientWidth || 640, 720), 1000);
    const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(viewport.width * ratio);
    canvas.height = Math.round(viewport.height * ratio);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport, transform: ratio === 1 ? null : [ratio, 0, 0, ratio, 0, 0] }).promise;
    // PDF points to canvas pixels with the viewport's transform (works across pdf.js versions).
    const [a, b, c, d, e, f] = viewport.transform;
    const toPixels = (x, y) => [a * x + c * y + e, b * x + d * y + f];
    const [x1, y1] = toPixels(row.x0 - 3, row.y - row.h * 0.45);
    const [x2, y2] = toPixels(row.x1 + 3, row.y + row.h * 1.2);
    Object.assign(mark.style, { left: `${Math.min(x1, x2)}px`, top: `${Math.min(y1, y2)}px`, width: `${Math.abs(x2 - x1)}px`, height: `${Math.abs(y2 - y1)}px` });
    mark.hidden = false;
    frame.scrollTo({ top: Math.max(0, mark.offsetTop - frame.clientHeight / 2), left: Math.max(0, mark.offsetLeft - 8) });
  } finally {
    await loadingTask.destroy();
  }
}

function sourcePdfRowFor(line) {
  const reportText = document.querySelector("#report-text")?.value || "";
  if (!line || !reportSourcePdf || reportSourcePdf.text !== reportText) return null;
  const matches = reportSourcePdf.rows.filter((row) => row.text.trim().slice(0, 200) === line);
  // A photo line may have been corrected after reading; then it no longer matches and no
  // page view is offered for it, rather than show a different number than the card.
  return matches.length === 1 ? matches[0] : null;
}

async function readPdfTextLocally(file, token = readingToken) {
  reportStatus.textContent = "Reading your PDF on this device. Nothing is uploaded.";
  setReadingProgress(null, "Reading the PDF on this device…");
  try {
    const { text, rows } = await extractPdfPages(file);
    if (readingStopped(token)) return;
    if (text.replace(/\s/g, "").length < 20) {
      // A scanned PDF has no text layer: read the page images instead.
      await readScannedPdfLocally(file, 3, token);
      return;
    }
    finishReading(token);
    document.querySelector("#report-text").value = text.slice(0, 12000);
    reportSourcePdf = { file, rows, text: document.querySelector("#report-text").value };
    updateProgressRail();
    trackReportUsage("pdf_read");
    await analyzeAndShowReport();
    reportStatus.textContent = `PDF read on this device; the file was not uploaded. It only leaves this device if you choose to save or share it. ${reportStatus.textContent}`;
  } catch {
    if (readingStopped(token)) return;
    finishReading(token);
    reportStatus.textContent = "FollowThrough Health could not read this PDF. Paste the lab values as text below.";
  }
}

// Photos and scanned PDFs are read on this device with Tesseract OCR (Apache-2.0),
// served from vendor/tesseract and loaded only when needed. Nothing is uploaded.
// OCR can misread a digit, so the text is shown for checking and the result says so.
const TESSERACT_BASE = "vendor/tesseract/";
let tesseractLoading = null;

function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!tesseractLoading) {
    tesseractLoading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${TESSERACT_BASE}tesseract.min.js`;
      script.onload = () => resolve(window.Tesseract);
      script.onerror = () => {
        tesseractLoading = null;
        reject(new Error("Could not load the photo reader."));
      };
      document.head.appendChild(script);
    });
  }
  return tesseractLoading;
}

// Phone photos are large; a 2000px-wide grey copy reads faster and just as well.
async function preparePhotoForOcr(source) {
  const bitmap = source instanceof HTMLCanvasElement ? source : await createImageBitmap(source);
  const scale = Math.min(2, 2000 / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.filter = "grayscale(1) contrast(1.15)";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas;
}

// Fixes the commonest OCR slips inside numbers only ("1O.2" -> "10.2", "l2" -> "12").
function cleanOcrText(text) {
  return String(text || "")
    .replace(/(?<=\d)[Oo](?=[\d.,])|(?<=[\d.,])[Oo](?=\d)/g, "0")
    .replace(/(?<=\d)[lI|](?=[\d.,])|(?<=[\d.,])[lI|](?=\d)/g, "1")
    .replace(/\bH[bB]A[lI1|][cC]\b/g, "HbA1c")
    .replace(/x\s?10["'°^7*]3(?=\s*\/)/gi, "x10^3")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function recognizeImages(images, onProgress, lines = null) {
  const Tesseract = await loadTesseract();
  const base = new URL(TESSERACT_BASE, window.location.href).href;
  const worker = await Tesseract.createWorker("eng", 1, {
    workerPath: `${base}worker.min.js`,
    corePath: base,
    langPath: base,
    workerBlobURL: false,
    logger: (message) => {
      if (message.status === "recognizing text" && typeof message.progress === "number") onProgress?.(message.progress);
    },
  });
  try {
    // Lab reports are rows of text; treat each page as one block so rows stay together.
    await worker.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" });
    const texts = [];
    for (const [index, image] of images.entries()) {
      const { data } = await worker.recognize(image);
      texts.push(data.text);
      // Where each line is on this image, so a result can be shown on the photo later.
      (data.lines || []).forEach((line) => {
        const text = cleanOcrText(line.text || "");
        if (text && line.bbox) lines?.push({ page: index + 1, text, box: line.bbox });
      });
      onProgress?.((index + 1) / images.length, index + 1);
    }
    return cleanOcrText(texts.join("\n"));
  } finally {
    await worker.terminate();
  }
}

// OCR often drops a decimal point ("4.6" read as "46"). For common tests, a value
// that is impossible for a living person is corrected and shown for checking; a value
// that is possible but doubtful (its range lost its decimals too) is asked about.
// [possible values, usual adult range] in the units most labs print.
const OCR_SANITY = {
  hemoglobin: [[2, 25], [12, 17.5]],
  hematocrit: [[8, 75], [36, 50]],
  rbc: [[0.5, 10], [4.2, 5.9]],
  wbc: [[0.1, 200], [4, 11]],
  platelets: [[2, 2500], [150, 450]],
  mcv: [[40, 150], [80, 100]],
  glucose: [[10, 1500], [70, 99]],
  bun: [[1, 250], [7, 20]],
  creatinine: [[0.1, 25], [0.6, 1.3]],
  sodium: [[95, 200], [135, 145]],
  potassium: [[1.2, 10], [3.5, 5.1]],
  chloride: [[60, 150], [98, 107]],
  calcium: [[3, 20], [8.5, 10.2]],
  magnesium: [[0.3, 8], [1.7, 2.2]],
  phosphorus: [[0.5, 15], [2.5, 4.5]],
  albumin: [[0.5, 7], [3.5, 5]],
  protein: [[2, 14], [6, 8.3]],
  bilirubin: [[0, 40], [0.1, 1.2]],
  tsh: [[0.001, 300], [0.4, 4]],
  ft4: [[0.05, 10], [0.8, 1.8]],
  ft3: [[0.5, 30], [2.3, 4.2]],
  uricacid: [[0.5, 25], [3.5, 7.2]],
  inr: [[0.5, 15], [0.8, 1.2]],
  a1c: [[3, 20], [4, 5.6]],
};
// Rows printed in SI units (mmol/L, µmol/L, g/L) use other number ranges; skip those
// tests rather than "correct" them. Salts like sodium and potassium are always mmol/L.
const OCR_SI_UNIT_KEYS = new Set(["glucose", "bun", "creatinine", "calcium", "magnesium", "phosphorus", "bilirubin", "uricacid", "a1c", "ft4", "ft3"]);
const OCR_GRAM_PER_LITRE_KEYS = new Set(["hemoglobin", "albumin", "protein"]);

function ocrSkipsLine(key, line) {
  if (OCR_SI_UNIT_KEYS.has(key) && /mmol|[uµμ]mol|pmol/i.test(line)) return true;
  if (!OCR_GRAM_PER_LITRE_KEYS.has(key)) return false;
  // g/L, also when OCR drops the slash ("gL"), or a printed range only g/L uses (115-155).
  const rangeHigh = Number(line.match(/\d+(?:\.\d+)?\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)/)?.[1]);
  return /\bg\s*\/?\s*l\b/i.test(line) || rangeHigh >= 20;
}

// Usual upper limits in mmol/L. A printed limit far above these lost its decimal point.
const OCR_SI_LIPID_LIMITS = { triglycerides: 1.7, ldl: 3.0, totalCholesterol: 5.0 };

function withDecimal(token) {
  return token.length > 1 ? `${token.slice(0, -1)}.${token.slice(-1)}` : `0.${token}`;
}

function checkOcrNumbers(rawText) {
  const checks = [];
  const allLines = String(rawText || "").split("\n");
  // Reports laid out as "Test : value" sometimes lose the colon to OCR as a "1"
  // ("Haemoglobin : 9.6" read as "Haemoglobin 19.6").
  // 18 Dec 2026: only result lines count ("Haemoglobin : 9.6"), not headers such as "DOB: 01/02/1960" or
  // "Collected: 2026-10-01". Headers alone made every value starting with 1 on a report a question
  // ("Sodium 140 or 40?"), which taught people to click past the real ones.
  const colonLayout = allLines.filter((line) => /[a-z)]\s*:\s*\d/i.test(line) && KNOWN_NAME_PATTERNS().some((pattern) => {
    const match = line.match(pattern);
    return match && /^[^\d:]{0,20}:/.test(line.slice(match.index + match[0].length));
  })).length >= 2;
  const lines = allLines.map((line, index) => {
    // 22 Dec 2026: the test is found in the line's first column only. "Glucose 98 mg/dL 70-99  Hemoglobin
    // A1c 6.1 % <5.7" used to be taken as an A1C line, so glucose's range was "fixed" to 7.0-9.9.
    const firstColumn = splitSideBySide(line)[0];
    const a1c = /\bh(?:b|e)?a1c\b|\bhba1c\b|\ba1c\b/i.test(firstColumn);
    const key = a1c ? "a1c" : readLabPanel(firstColumn)[0]?.key;
    const sanity = OCR_SANITY[key];
    if (!sanity || ocrSkipsLine(key, firstColumn)) return line;
    const name = a1c ? "HbA1c" : labTestInfo(key)?.name || key;
    const [[possibleLow, possibleHigh], [usualLow, usualHigh]] = sanity;
    // 21 Dec 2026: only this test's own column is read and fixed. On a line printed with two tests
    // ("Hematocrit 25.7 % L 37.5-51.0  Urate 319 umol/L 200-430") the whole line used to be searched,
    // so the second test's result was "fixed" (urate 319 became 31.9) and a question asked
    // "Hematocrit: 319 or undefined". The rest of the line is left exactly as printed.
    const head = firstColumn;
    const tail = line.slice(head.length);
    let fixed = head;
    let rangeLow = null;
    let rangeHigh = null;
    let rangeFixed = false;
    let rangeHasDecimals = false;
    // Range: "07-13" -> "0.7-1.3"; "35-51" for potassium -> "3.5-5.1".
    fixed = fixed.replace(/(\d+(?:\.\d+)?)(\s*(?:-|–|to)\s*)(\d+(?:\.\d+)?)/, (match, low, joiner, high) => {
      let newLow = /^0\d+$/.test(low) ? `0.${low.slice(1)}` : low;
      let newHigh = /^0\d+$/.test(high) ? `0.${high.slice(1)}` : high;
      const highNumber = Number(newHigh);
      if (!newHigh.includes(".") && highNumber > usualHigh * 3 && highNumber / 10 >= usualHigh * 0.5 && highNumber / 10 <= usualHigh * 2) {
        newHigh = withDecimal(newHigh);
        if (!newLow.includes(".") && Number(newLow) > usualLow * 3) newLow = withDecimal(newLow);
      }
      rangeLow = Number(newLow);
      rangeHigh = Number(newHigh);
      rangeFixed = newLow !== low || newHigh !== high;
      rangeHasDecimals = newLow.includes(".") || newHigh.includes(".");
      return `${newLow}${joiner}${newHigh}`;
    });
    if (colonLayout && !line.includes(":")) {
      const lost = fixed.match(/^([^\d]*?[a-z)]\s+)1(\d+(?:\.\d+)?)(?![\d.])/i);
      if (lost) {
        checks.push({ line: index, key, name, read: `1${lost[2]}`, value: `1${lost[2]}`, other: lost[2], kind: "ask" });
        return fixed + tail;
      }
    }
    // Value: the first whole number after the test name (21 Dec 2026: after the name itself, so the 4 of
    // "Free T4" is not taken for the result).
    const nameMatch = a1c ? null : (COMPILED.find(({ test }) => test.key === key)?.patterns || []).map((pattern) => head.match(pattern)).find(Boolean);
    const nameEnd = a1c ? line.search(/a1c/i) + 3 : nameMatch ? nameMatch.index + nameMatch[0].length : 0;
    // Not the decimals of a result with a decimal comma ("4,79" is not a 79).
    const valueMatch = fixed.slice(nameEnd).match(/(^|[^\d.,])(\d+)(?![\d.,])/);
    if (valueMatch) {
      const token = valueMatch[2];
      const value = Number(token);
      const tenth = value / 10;
      const at = nameEnd + valueMatch.index + valueMatch[1].length;
      const isPossible = value >= possibleLow && value <= possibleHigh;
      const tenthPossible = tenth >= possibleLow && tenth <= possibleHigh;
      const low = rangeLow ?? usualLow;
      const high = rangeHigh ?? usualHigh;
      const tenthNearRange = tenth >= low * 0.5 && tenth <= high * 2;
      const valueNearRange = value >= low * 0.5 && value <= high * 2;
      // 21 Dec 2026: a value inside the range printed beside it is what the lab meant ("Creatinine: 68
      // (Ref: 59-104)" is umol/L, not a lost decimal point), so it is never changed.
      const insidePrintedRange = rangeLow !== null && rangeHigh !== null && value >= rangeLow && value <= rangeHigh;
      if (!isPossible && tenthPossible && !insidePrintedRange) {
        fixed = `${fixed.slice(0, at)}${withDecimal(token)}${fixed.slice(at + token.length)}`;
        checks.push({ line: index, key, name, read: token, value: withDecimal(token), kind: "fixed" });
      } else if ((rangeFixed || rangeHasDecimals) && tenthNearRange && !valueNearRange) {
        // Labs print a result with the same decimals as its range, so a whole number
        // far outside a decimal range most likely lost its point: ask.
        checks.push({ line: index, key, name, read: token, value: token, other: withDecimal(token), kind: "ask" });
      }
    }
    return fixed + tail;
  });
  // Any test with a printed range: a value far outside it that fits once a decimal point
  // is moved (1.4 read as 14, 2.75 as 275, 139 as 13.9) is asked about, never assumed.
  // Reports printed in two columns carry two tests on one line: each column is checked on its own.
  lines.forEach((line, index) => {
    let at = 0;
    for (const column of splitSideBySide(line)) {
      const columnAt = line.indexOf(column, at);
      at = columnAt + column.length;
      const check = checkOcrColumn(column);
      // A merged range ("2.5-7.0" read as "257.0") is still asked about after the result itself was fixed.
      if (!check || checks.some((other) => other.line === index && other.key === check.key && (other.kind === "ask" || !check.merged))) continue;
      checks.push({ line: index, at: columnAt, ...check, kind: "ask" });
    }
  });
  return { text: lines.join("\n"), checks };
}

// One test's result and range, as read from a photo: a question to ask, or null.
function checkOcrColumn(line) {
  const row = readLabPanel(line)[0] || ruleLineRow(line);
  if (!row) return null;
  const name = TEST_GUIDE[row.key]?.name || labTestInfo(row.key)?.name || row.name;
  if (!row.rangeText || row.generalRange) {
    const merged = ocrMergedRangeCheck(line, row);
    return merged ? { key: row.key, name, ...merged, merged: true } : null;
  }
  const rangeCheck = ocrRangeDecimalCheck(line, row) || ocrScaledPairCheck(line, row);
  if (rangeCheck) return { key: row.key, name, ...rangeCheck };
  const token0 = String(row.valueText);
  // Lipids in mmol/L whose printed limit lost its point too ("1,5 <1,7" read as "15 <17").
  const siLimit = OCR_SI_LIPID_LIMITS[row.key];
  const printedLimit = Number(row.rangeText.match(/(\d+(?:\.\d+)?)\s*$/)?.[1]);
  if (siLimit && /mmol/i.test(line) && printedLimit > siLimit * 5 && /^\d{2,3}$/.test(token0)) {
    return { key: row.key, name, read: token0, value: token0, other: withDecimal(token0) };
  }
  const dash = row.rangeText.match(/^(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)$/);
  const comparator = row.rangeText.match(/^(<=?|>=?|≤|≥)\s*(\d+(?:\.\d+)?)$/);
  if (!dash && !comparator) return null;
  const [low, high] = dash ? [Number(dash[1]), Number(dash[2])] : /[<≤]/.test(comparator[1]) ? [0, Number(comparator[2])] : [Number(comparator[2]), Number(comparator[2]) * 10];
  const near = (value) => value >= low * 0.5 && value <= high * 2;
  const token = String(row.valueText);
  // 17 Dec 2026: a single trailing digit followed straight by a unit or the end of the line, when the joined
  // value is possible ("Glucose 45 0 mg/dL 70-99": 45 or 450?), is asked about even if the value alone looks
  // plausible. A digit followed by a date is an earlier result in a cumulative layout ("ESR 12 9 03/2026"),
  // so it is not asked about. Never assumed.
  const possibleRange = OCR_SANITY[row.key]?.[0];
  if (possibleRange && /^\d+$/.test(token)) {
    const lone = line.match(new RegExp(`(?<![\\d.,])${token}\\s(\\d)(?=\\s*(?:${UNIT_PATTERN.source})|\\s*$)`, "i"));
    const joinedLone = lone ? Number(`${token}${lone[1]}`) : NaN;
    if (lone && joinedLone >= possibleRange[0] && joinedLone <= possibleRange[1]) return { key: row.key, name, read: token, value: token, other: `${token}${lone[1]}` };
  }
  if (near(row.value)) return null;
  // A number split by a stray space ("Hemoglobin 1 3.5" for 13.5, 4 Dec 2026): when the value alone is
  // far outside the printed range but the value joined to the next digits is near it, ask. Never assumed.
  if (/^\d+$/.test(token)) {
    const split = line.match(new RegExp(`(?<![\\d.,])${token}\\s(\\d{1,3}(?:\\.\\d+)?)(?![\\d.,])`));
    // 15 Dec 2026: also when the value alone is outside what is physically possible and the joined value is
    // not ("Glucose 4 50 mg/dL 70-99" was read as 4, low, when the report says 450, high).
    const possible = OCR_SANITY[row.key]?.[0];
    const joined = split ? Number(`${token}${split[1]}`) : NaN;
    const impossibleAlone = possible && (row.value < possible[0] || row.value > possible[1]) && joined >= possible[0] && joined <= possible[1];
    if (split && (near(joined) || impossibleAlone)) return { key: row.key, name, read: token, value: token, other: `${token}${split[1]}` };
  }
  if (!/^\d+(?:\.\d)?$/.test(token)) return null;
  // 21 Dec 2026: the lab's own High/Low flag already agrees with the value as read ("Platelets 814 High
  // 150-400"); a lost decimal point would contradict it, so no decimal question is asked.
  const flag = String(row.flag || "").toUpperCase();
  if ((/^(?:H|HI|HIGH|HH)$/.test(flag) && row.value > high) || (/^(?:L|LO|LOW|LL)$/.test(flag) && row.value < low)) return null;
  const rangeDecimals = /\./.test(row.rangeText);
  let other = null;
  if (!token.includes(".")) {
    if (near(row.value / 10)) other = withDecimal(token);
    else if (token.length > 2 && near(row.value / 100)) other = `${token.slice(0, -2)}.${token.slice(-2)}`;
  } else if (!rangeDecimals && near(row.value * 10)) other = token.replace(".", "");
  return other ? { key: row.key, name, read: token, value: token, other } : null;
}

// Usual adult ranges, used only to spot a printed range that lost its decimal point together
// with its result ("Lymphocytes 4.8 x10^9/L 1.5-4.0" read as "48 ... 15-40"): both look
// consistent, so the range itself is the clue. Only units where ten times the usual range is
// not a real range: absolute cell counts (not %), glucose and urea in mmol/L, A1C in %.
const OCR_ABSOLUTE_COUNT = /x\s*10|10\s*\W?\s*[39]\s*\/|10[eE][39]|\/\s*(?:u|µ|μ|n)l\b|\/\s*mm3|cumm/i;
const OCR_USUAL_RANGES = {
  lymphocytes: [OCR_ABSOLUTE_COUNT, 1.0, 4.0],
  neutrophils: [OCR_ABSOLUTE_COUNT, 1.8, 7.7],
  monocytes: [OCR_ABSOLUTE_COUNT, 0.2, 1.0],
  glucose: [/mmol/i, 3.9, 6.1],
  bun: [/mmol/i, 2.5, 7.8],
  a1c: [/%/, 4.0, 6.0],
};

function ocrScaledPairCheck(line, row) {
  const usual = OCR_USUAL_RANGES[row.key];
  if (!usual || !usual[0].test(line)) return null;
  const [, usualLow, usualHigh] = usual;
  const ranges = [...line.matchAll(/(?<![\d.,])(\d{1,3})(\s*(?:-|–)\s*)(\d{2,3})(?![\d.,])/g)];
  const range = ranges[ranges.length - 1];
  const valueText = String(row.valueText ?? "");
  if (!range || !/^\d{2,3}$/.test(valueText)) return null;
  const [rangeToken, lowText, joiner, highText] = range;
  const close = (printed, expected) => printed >= expected * 0.6 && printed <= expected * 1.6;
  const lowOk = (printed) => (usualLow === 0 ? printed <= usualHigh * 0.3 : close(printed, usualLow));
  // The printed range is about ten times the usual one, and is not the usual one itself.
  if (!(lowOk(Number(lowText) / 10) && close(Number(highText) / 10, usualHigh))) return null;
  if (lowOk(Number(lowText)) && close(Number(highText), usualHigh)) return null;
  const valueAt = line.slice(0, range.index).search(new RegExp(`(?<![\\d.,])${valueText}(?![\\d.,])(?!.*(?<![\\d.,])${valueText}(?![\\d.,]))`));
  if (valueAt < 0) return null;
  const mark = /,\d/.test(line) && !/\.\d/.test(line) ? "," : ".";
  const point = (text) => (text.length > 1 ? `${text.slice(0, -1)}${mark}${text.slice(-1)}` : `0${mark}${text}`);
  const read = line.slice(valueAt, range.index + rangeToken.length);
  const other = `${point(valueText)}${read.slice(valueText.length, range.index - valueAt)}${point(lowText)}${joiner}${point(highText)}`;
  return { read, value: read, other };
}

// A photo can drop the decimal point from a printed range as well as from the result:
// "1.6-2.3" read as "16-23" (a normal 1.9 then looks low), or only one side, "6.0-8.5"
// read as "6.0-85" (a result read as 94 instead of 9.4 then looks only slightly high).
// When putting the point back makes the result fit its range, and the reading changes,
// the person is asked to check the result and range against the report. Nothing is assumed.
function ocrRangeDecimalCheck(line, row) {
  const ranges = [...line.matchAll(/(\d+(?:[.,]\d+)?)(\s*(?:-|–)\s*)(\d+(?:[.,]\d+)?)/g)];
  const range = ranges[ranges.length - 1];
  const valueText = String(row.valueText ?? "");
  if (!range || !/^\d+(?:[.,]\d+)?$/.test(valueText)) return null;
  const [rangeToken, lowText, joiner, highText] = range;
  const number = (text) => Number(String(text).replace(",", "."));
  const hasPoint = (text) => /[.,]/.test(text);
  const pointIn = (text, mark) => (text.length > 1 ? `${text.slice(0, -1)}${mark}${text.slice(-1)}` : `0${mark}${text}`);
  // The reader turns "4,79" into 4.79, so take the decimal mark from the line itself.
  const mark = [lowText, highText].find(hasPoint)?.match(/[.,]/)[0] || (/\d,\d/.test(line) && !/\d\.\d/.test(line) ? "," : ".");
  let low = lowText;
  let high = highText;
  if (hasPoint(lowText) !== hasPoint(highText)) {
    // One side kept its point and the other lost it.
    if (!hasPoint(highText) && highText.length >= 2) high = pointIn(highText, mark);
    else if (!hasPoint(lowText) && lowText.length >= 2) low = pointIn(lowText, mark);
  } else if (!hasPoint(lowText) && hasPoint(valueText)) {
    // The result kept its point but the whole range lost it. Labs print a range with as many
    // decimals as the result: "4.14-5.80" for an RBC of 5.97, read as "414-580".
    const places = valueText.split(/[.,]/)[1].length;
    const shift = (text) => (text.length > places ? `${text.slice(0, -places)}${mark}${text.slice(-places)}` : text);
    if (places <= 2 && lowText.length > places && highText.length > places) {
      low = shift(lowText);
      high = shift(highText);
    }
  }
  if (low === lowText && high === highText) return null;
  if (!(number(low) < number(high))) return null;
  const near = (value, l, h) => value >= l * 0.5 && value <= h * 2;
  const status = (value, l, h) => (value < l ? "low" : value > h ? "high" : "normal");
  const value = number(valueText);
  const [oldLow, oldHigh, newLow, newHigh] = [lowText, highText, low, high].map(number);
  let newValueText = valueText;
  if (!near(value, newLow, newHigh)) {
    if (hasPoint(valueText) || valueText.length < 2 || !near(value / 10, newLow, newHigh)) return null;
    newValueText = pointIn(valueText, mark);
  }
  const unchanged = newValueText === valueText && status(value, oldLow, oldHigh) === status(value, newLow, newHigh);
  if (unchanged || near(value, oldLow, oldHigh) && newValueText === valueText && !hasPoint(lowText) && !hasPoint(highText)) return null;
  // The part of the line from the result to the end of its range, as read and as it probably is.
  const rangeAt = range.index;
  const valueAt = line.slice(0, rangeAt).search(new RegExp(`(?<![\\d.,])${valueText.replace(/[.,]/g, "[.,]")}(?![\\d.,])(?!.*(?<![\\d.,])${valueText.replace(/[.,]/g, "[.,]")}(?![\\d.,]))`));
  if (valueAt < 0) return null;
  const read = line.slice(valueAt, rangeAt + rangeToken.length);
  // Keep the report's own decimal mark ("9,3" stays "9,3").
  const shownValue = newValueText === valueText ? read.slice(0, valueText.length) : newValueText;
  const other = `${shownValue}${read.slice(valueText.length, rangeAt - valueAt)}${low}${joiner}${high}`;
  return { read, value: read, other };
}

// A photo can lose the dash between the two ends of a range: "2.5-7.0" read as "257.0" or
// "2570", "0.8-1.2" as "0.81.2", "10-35" as "1035". The result then has no range at all.
// When only one way of splitting the number gives a range with the result's own number of
// decimals that the result fits near, the person is asked to check the range against the report.
function ocrMergedRangeCheck(line, row) {
  const valueText = String(row.valueText ?? "");
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(valueText)) return null;
  const valueAt = line.search(new RegExp(`(?<![\\d.,])${valueText.replace(/[.,]/g, "[.,]")}(?![\\d.,])`));
  if (valueAt < 0) return null;
  const restAt = valueAt + valueText.length;
  // The last number after the result that is not part of a unit ("10^9/L", "1.73m2"), a date,
  // or a number followed by its own unit (an earlier result printed beside this one).
  const rest = line.slice(restAt);
  const tokenMatch = [...rest.matchAll(/(?<![\d.,^\/])\d[\d.,]*\d(?![\d.,])/g)].filter((match) => {
    const after = rest.slice(match.index + match[0].length);
    if (/^[a-zµμ%^\/'"]/i.test(after)) return false;
    const next = after.trim().split(/\s+/)[0] || "";
    return !/[\/%^]|^(?:mg|g|ug|µg|ng|pg|u|iu|mmol|umol|µmol|fl|sec|s|mm|x10)\b/i.test(next);
  }).pop();
  if (!tokenMatch) return null;
  const token = tokenMatch[0];
  const digits = token.replace(/[.,]/g, "");
  if (digits.length < 3 || digits.length > 8 || /[.,]{2}|[.,]$/.test(token)) return null;
  const places = valueText.includes(".") || valueText.includes(",") ? valueText.split(/[.,]/)[1].length : 0;
  // Where the token kept a decimal mark, counted in digits.
  const marks = [];
  let count = 0;
  for (const char of token) {
    if (/[.,]/.test(char)) marks.push(count);
    else count += 1;
  }
  const mark = token.match(/[.,]/)?.[0] || (/\d,\d/.test(line) && !/\d\.\d/.test(line) ? "," : ".");
  const side = (text) => {
    if (text.length < places + 1) return null;
    if (text.length > places + 1 && text.startsWith("0")) return null;
    return places ? `${text.slice(0, -places)}${mark}${text.slice(-places)}` : text;
  };
  const value = Number(valueText.replace(",", "."));
  const found = [];
  for (let split = 1; split < digits.length; split += 1) {
    const low = side(digits.slice(0, split));
    const high = side(digits.slice(split));
    if (!low || !high) continue;
    const points = places ? [split - places, digits.length - places] : [];
    if (!marks.every((at) => points.includes(at))) continue;
    const [lowNumber, highNumber] = [low, high].map((text) => Number(text.replace(",", ".")));
    if (!(lowNumber < highNumber) || value < lowNumber * 0.5 || value > highNumber * 2) continue;
    found.push(`${low}-${high}`);
  }
  if (found.length !== 1) return null;
  return { read: token, value: token, other: found[0] };
}

// The tests read by their own rules (cholesterol, triglycerides, A1C), as a row for one line.
function ruleLineRow(line) {
  const lower = normalizeReportText(line).toLowerCase();
  const specs = [["ldl", String.raw`\bldl(?: cholesterol)?`], ["totalCholesterol", String.raw`(?:total cholesterol|cholesterol,?\s*total)`], ["triglycerides", "triglycerides"], ["a1c", String.raw`(?:hemoglobin\s*)?a1c`]];
  for (const [key, pattern] of specs) {
    const measure = readLabMeasure(lower, pattern, key === "a1c" ? 40 : 24);
    const rangeText = measure ? printedRangeFor(lower, pattern, key === "a1c" ? 40 : 24) : "";
    if (measure && rangeText) return { key, name: key, value: measure.value, valueText: lower.match(new RegExp(`${pattern}\\D{0,40}?(\\d+(?:\\.\\d+)?)`, "i"))?.[1] || String(measure.value), rangeText };
  }
  return null;
}

let ocrChecks = [];
// True while the report text came from a photo or scanned page read on the device.
let reportFromPhoto = false;
// Photo-read numbers the person checked against their report, listed on the doctor brief.
let ocrReviewed = [];
// Tests whose number is waiting for the person to confirm it against the report.
const unsureOcrKeys = () => ocrChecks.filter((check) => check.kind === "ask" && check.key).map((check) => check.key);

function renderOcrChecks() {
  const box = document.querySelector("#ocr-checks");
  if (!box) return;
  box.hidden = !ocrChecks.length;
  if (!ocrChecks.length) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = `
    <strong>Please check these numbers against the report</strong>
    <p>Photos can misread a decimal point, a unit or a colon. Compare the whole line with your report: the test, the number, the unit and the range.</p>
    <ul>${ocrChecks.map((check, index) => `
      <li>
        <code class="ocr-check-line">${escapeHtml((document.querySelector("#report-text")?.value.split("\n")[check.line] || "").trim())}</code>
        <span>${escapeHtml(check.name)}: ${check.kind === "fixed"
          ? `read as ${escapeHtml(check.read)}, which is not possible, so FollowThrough Health used ${escapeHtml(check.value)}.`
          : `read as ${escapeHtml(check.read)}. Did the report say ${escapeHtml(check.other)}?`}</span>
        <span class="inline-action-group">
          ${check.kind === "fixed"
            ? `<button class="secondary-button compact" type="button" data-ocr-check="${index}" data-ocr-choice="${escapeHtml(check.value)}">${escapeHtml(check.value)} is right</button>`
            : `<button class="secondary-button compact" type="button" data-ocr-check="${index}" data-ocr-choice="${escapeHtml(check.other)}" data-ocr-suggested>It says ${escapeHtml(check.other)}</button>
               <button class="secondary-button compact" type="button" data-ocr-check="${index}" data-ocr-choice="${escapeHtml(check.read)}">It says ${escapeHtml(check.read)}</button>`}
          <button class="secondary-button compact" type="button" data-ocr-check="${index}" data-ocr-edit>Something else: fix this line</button>
        </span>
      </li>`).join("")}</ul>`;
}

document.querySelector("#ocr-checks")?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-ocr-check]");
  if (!button) return;
  const check = ocrChecks[Number(button.dataset.ocrCheck)];
  if (!check) return;
  const choice = button.dataset.ocrChoice;
  const textArea = document.querySelector("#report-text");
  const lines = textArea.value.split("\n");
  const current = check.kind === "fixed" ? check.value : check.read;
  // Technical audit trail kept on this device: what the photo reader read and what the person
  // chose. It is never treated as a lab result, and the usage count sent online has no values.
  if (button.hasAttribute("data-ocr-edit")) {
    addAuditEvent("ocr_line_edited", `${check.name}: photo read "${check.read}"; the person chose to fix the line by hand.`);
    trackReportUsage("value_corrected");
    ocrChecks = ocrChecks.filter((item) => item !== check);
    renderOcrChecks();
    const start = lines.slice(0, check.line).reduce((total, line) => total + line.length + 1, 0);
    textArea.focus();
    textArea.setSelectionRange(start, start + (lines[check.line] || "").length);
    reportStatus.textContent = "Fix the highlighted line so the test, number, unit and range match your report, then press Explain report.";
    return;
  }
  if (lines[check.line] !== undefined && choice !== current) {
    // A check can cover a whole "result ... range" segment ("16-23", "94H g/dL 6.0-85"), so escape it fully.
    const head = lines[check.line].slice(0, check.at || 0);
    const tail = lines[check.line].slice(check.at || 0);
    lines[check.line] = head + tail.replace(new RegExp(`(^|[^\\d.])${current.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\d.])`), (match, before) => `${before}${choice}`);
    textArea.value = lines.join("\n");
  }
  // The person checked a number against their report: the other lines still match the photo,
  // so the photo view stays available for them (a corrected line no longer matches and loses it).
  if (reportSourcePdf?.images) reportSourcePdf.text = textArea.value;
  addAuditEvent(choice === current ? "ocr_number_confirmed" : "ocr_number_corrected", `${check.name}: photo read "${check.read}"; the person confirmed "${choice}".`);
  // Only the number the person confirmed is shown; a misread value never reaches the brief.
  ocrReviewed.push(`${check.name}: ${choice} (${choice === check.read ? "confirmed" : "corrected"} by the patient against the report)`);
  trackReportUsage(choice === current ? "ocr_number_confirmed" : "ocr_number_corrected");
  ocrChecks = ocrChecks.filter((item) => item !== check);
  runLocalReportAnalysis();
  renderOcrChecks();
});

async function showOcrResult(rawText, sourceLabel, token = readingToken, source = null) {
  if (readingStopped(token)) return;
  finishReading(token);
  if (rawText.replace(/\s/g, "").length < 20) {
    reportStatus.textContent = `FollowThrough Health could not find readable text in this ${sourceLabel}. Try a sharper, well-lit photo taken straight on, or type the results below.`;
    return;
  }
  const { text, checks } = checkOcrNumbers(rawText);
  ocrChecks = checks;
  ocrReviewed = [];
  reportFromPhoto = true;
  document.querySelector("#report-text").value = text.slice(0, 12000);
  reportSourcePdf = source ? { kind: sourceLabel, images: source.images, rows: source.lines, text: document.querySelector("#report-text").value } : null;
  updateProgressRail();
  trackReportUsage("photo_read");
  await analyzeAndShowReport();
  renderOcrChecks();
  reportStatus.textContent = `Read from your ${sourceLabel} on this device; the file was not uploaded. It only leaves this device if you choose to save or share it. Photos can be misread, so please check the numbers against the report.`;
}

async function readPhotoTextLocally(file, token = readingToken) {
  reportStatus.textContent = "Reading your photo on this device. The first time takes a little longer while the reader loads.";
  setReadingProgress(null, "Getting the photo reader ready. The first time takes a little longer.");
  try {
    const image = await preparePhotoForOcr(file);
    const lines = [];
    const text = await recognizeImages([image], (progress) => {
      if (readingStopped(token)) return;
      reportStatus.textContent = `Reading your photo on this device... ${Math.round(progress * 100)}%`;
      setReadingProgress(progress, "Reading the numbers on your photo…");
    }, lines);
    await showOcrResult(text, "photo", token, { images: [image], lines });
  } catch {
    if (readingStopped(token)) return;
    finishReading(token);
    reportStatus.textContent = "FollowThrough Health could not read this photo on this device. Type the results below, or try a PDF.";
  }
}

async function readScannedPdfLocally(file, maxPages = 3, token = readingToken) {
  reportStatus.textContent = "This PDF is a scan. Reading the page images on this device...";
  setReadingProgress(null, "This PDF is a scan. Preparing the pages…");
  try {
    const pdfjs = await loadPdfjs();
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    const images = [];
    try {
      const pdf = await loadingTask.promise;
      for (let number = 1; number <= Math.min(pdf.numPages, maxPages); number += 1) {
        const page = await pdf.getPage(number);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        images.push(await preparePhotoForOcr(canvas));
      }
    } finally {
      await loadingTask.destroy();
    }
    if (readingStopped(token)) return;
    // The reader reports progress within a page, then once per finished page.
    let pagesDone = 0;
    const lines = [];
    const text = await recognizeImages(images, (progress, done) => {
      if (readingStopped(token)) return;
      if (done) pagesDone = done;
      const page = Math.min(images.length, pagesDone + 1);
      reportStatus.textContent = `Reading the scanned PDF on this device... page ${page} of ${images.length}`;
      setReadingProgress(done ? done / images.length : (pagesDone + progress) / images.length, `Reading page ${page} of ${images.length}…`);
    }, lines);
    await showOcrResult(text, "scanned PDF", token, { images, lines });
  } catch {
    if (readingStopped(token)) return;
    finishReading(token);
    reportStatus.textContent = "This PDF looks like a scanned image and FollowThrough Health could not read it on this device. Type the lab values below.";
  }
}

// "Whose report?" chips fill the person field; typing a name selects no chip.
function syncWhoseChips() {
  const value = normalizeReportPerson(document.querySelector("#report-person")?.value);
  document.querySelectorAll(".whose-chip").forEach((chip) => {
    const chipValue = normalizeReportPerson(chip.dataset.whose);
    chip.classList.toggle("is-active", chipValue === value);
    chip.setAttribute("aria-pressed", String(chipValue === value));
  });
}
document.querySelectorAll(".whose-chip").forEach((chip) => chip.addEventListener("click", () => {
  const input = document.querySelector("#report-person");
  if (input) input.value = chip.dataset.whose;
  syncWhoseChips();
}));
document.querySelector("#report-person")?.addEventListener("input", syncWhoseChips);

// "Was this helpful?" under each explanation. The answer is sent on the first tap;
// an optional comment can follow. Nothing from the report itself is sent.
function renderFeedbackBox(ui) {
  return `
    <div class="feedback-box" data-feedback>
      <div class="feedback-question">
        <strong>${escapeHtml(ui.helpfulQuestion)}</strong>
        <div class="inline-action-group">
          <button class="secondary-button compact" type="button" data-feedback-answer="yes">${escapeHtml(ui.helpfulYes)}</button>
          <button class="secondary-button compact" type="button" data-feedback-answer="no">${escapeHtml(ui.helpfulNo)}</button>
        </div>
      </div>
      <form class="feedback-more" data-feedback-form hidden>
        <label>${escapeHtml(ui.helpfulMore)}
          <textarea rows="2" maxlength="500" placeholder="${escapeHtml(ui.helpfulPlaceholder)}"></textarea>
        </label>
        <button class="primary-button compact" type="submit">${escapeHtml(ui.helpfulSend)}</button>
      </form>
      <p class="status-line" data-feedback-status role="status"></p>
      <a class="feedback-early-access" href="#early-access-title" data-early-access-link>${escapeHtml(ui.earlyAccessLink)}</a>
    </div>`;
}

let latestFeedbackId = "";

async function sendFeedbackAnswer(box, helpful) {
  const ui = reportUiText();
  const status = box.querySelector("[data-feedback-status]");
  box.querySelectorAll("[data-feedback-answer]").forEach((button) => {
    button.disabled = true;
    button.classList.toggle("selected", button.dataset.feedbackAnswer === (helpful ? "yes" : "no"));
  });
  try {
    const result = await postProductSignal("feedback", { helpful, source: "web" });
    latestFeedbackId = result.id || "";
    box.querySelector("[data-feedback-form]").hidden = !latestFeedbackId;
    status.textContent = ui.helpfulSent;
  } catch {
    status.textContent = ui.helpfulOffline;
  }
}

async function sendFeedbackComment(box) {
  const ui = reportUiText();
  const form = box.querySelector("[data-feedback-form]");
  const comment = form.querySelector("textarea").value.trim();
  if (!comment || !latestFeedbackId) return;
  form.querySelector("button").disabled = true;
  try {
    await postProductSignal(`feedback/${encodeURIComponent(latestFeedbackId)}/comment`, { comment });
    form.hidden = true;
    box.querySelector("[data-feedback-status]").textContent = ui.helpfulSent;
  } catch {
    form.querySelector("button").disabled = false;
    box.querySelector("[data-feedback-status]").textContent = ui.helpfulOffline;
  }
}

document.addEventListener("click", (event) => {
  const answer = event.target.closest?.("[data-feedback-answer]");
  if (answer) {
    sendFeedbackAnswer(answer.closest("[data-feedback]"), answer.dataset.feedbackAnswer === "yes");
    return;
  }
  const earlyAccess = event.target.closest?.("[data-early-access-link]");
  if (earlyAccess && window.showCareWiseSection) {
    event.preventDefault();
    history.pushState(null, "", "#early-access-title");
    window.showCareWiseSection("early-access-title");
  }
});
document.addEventListener("submit", (event) => {
  if (!event.target.matches?.("[data-feedback-form]")) return;
  event.preventDefault();
  sendFeedbackComment(event.target.closest("[data-feedback]"));
});

// Early access sign-up: email (stored encrypted), who they are, optional note.
document.querySelector("#early-access-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.querySelector("#early-access-status");
  const email = document.querySelector("#early-access-email").value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.textContent = "Please enter a valid email address.";
    return;
  }
  if (!document.querySelector("#early-access-consent").checked) {
    status.textContent = "Please tick the box so we can email you about early access.";
    return;
  }
  const button = document.querySelector("#early-access-submit");
  button.disabled = true;
  status.textContent = "Joining early access...";
  try {
    await postProductSignal("early-access", {
      email,
      role: document.querySelector("#early-access-role").value,
      note: document.querySelector("#early-access-note").value.trim(),
      consent: true,
      source: "web",
    });
    event.target.reset();
    status.textContent = "You're on the list. Thank you! We'll email you when there is something new to try.";
  } catch (error) {
    status.textContent = error.status === 429
      ? "Too many tries from this connection. Please try again in 15 minutes."
      : "FollowThrough Health could not be reached just now. The server may be waking up; please try again in a minute.";
  } finally {
    button.disabled = false;
  }
});
let earlyAccessOpened = false;
document.querySelector("#early-access-form")?.addEventListener("focusin", () => {
  if (earlyAccessOpened) return;
  earlyAccessOpened = true;
  trackUsage("early_access_opened");
});

// Founder view (#founder): reads counts, feedback and sign-ups with the founder token.
let founderSignups = [];
const USAGE_EVENT_LABELS = {
  report_explained: "Reports explained",
  sample_opened: "Sample report opened",
  demo_started: "1-minute demo started",
  demo_finished: "1-minute demo finished",
  pdf_read: "PDFs read",
  photo_read: "Photos or scans read",
  doctor_brief_opened: "Doctor brief opened",
  spanish_used: "Switched to Spanish",
  early_access_opened: "Early-access form opened",
};

function renderFounderSummary(summary) {
  const totals = summary.usage_totals || {};
  const helpful = summary.helpful || { yes: 0, no: 0 };
  const answered = helpful.yes + helpful.no;
  const days = [...new Set((summary.usage_by_day || []).map((row) => row.day))].slice(0, 14);
  const perDay = (day) => (summary.usage_by_day || []).filter((row) => row.day === day && row.name === "report_explained").reduce((sum, row) => sum + row.count, 0);
  document.querySelector("#founder-results").innerHTML = `
    <div class="readiness-grid">
      ${Object.entries(USAGE_EVENT_LABELS).map(([key, label]) => `<article><strong>${escapeHtml(String(totals[key] || 0))}</strong><span>${escapeHtml(label)}</span></article>`).join("")}
      <article><strong>${answered ? `${Math.round((helpful.yes / answered) * 100)}%` : "–"}</strong><span>Found it helpful (${helpful.yes} yes, ${helpful.no} no)</span></article>
      <article><strong>${escapeHtml(String((summary.early_access || []).length))}</strong><span>Early-access sign-ups</span></article>
    </div>
    ${days.length ? `<h4>Reports explained per day</h4><table class="founder-table"><tr><th>Day</th><th>Reports</th></tr>${days.map((day) => `<tr><td>${escapeHtml(day)}</td><td>${perDay(day)}</td></tr>`).join("")}</table>` : ""}
    <h4>Comments</h4>
    ${(summary.comments || []).length ? `<ul class="founder-list">${summary.comments.map((item) => `<li><strong>${item.helpful === "yes" ? "Helpful" : "Not helpful"}</strong> ${escapeHtml(item.comment)} <small>${escapeHtml(String(item.created_at || "").slice(0, 10))}</small></li>`).join("")}</ul>` : "<p>No comments yet.</p>"}
    <h4>Early-access sign-ups</h4>
    ${(summary.early_access || []).length ? `<table class="founder-table"><tr><th>Email</th><th>Who</th><th>Note</th><th>Date</th></tr>${summary.early_access.map((item) => `<tr><td>${escapeHtml(item.email)}</td><td>${escapeHtml(item.role)}</td><td>${escapeHtml(item.note)}</td><td>${escapeHtml(String(item.created_at || "").slice(0, 10))}</td></tr>`).join("")}</table>` : "<p>No sign-ups yet.</p>"}`;
}

async function loadFounderSummary() {
  const status = document.querySelector("#founder-status");
  const token = document.querySelector("#founder-token").value.trim() || sessionStorage.getItem("carewiseFounderToken") || "";
  if (!token) {
    status.textContent = "Enter the founder token first.";
    return;
  }
  status.textContent = "Loading... (the server can take a minute to wake up)";
  try {
    const response = await fetch(`${backendBaseUrl}/product/summary`, { headers: { "X-Founder-Token": token } });
    if (response.status === 404) throw new Error("The founder view is switched off. Add CAREWISE_FOUNDER_TOKEN in the API's environment settings on Render.");
    if (response.status === 401) throw new Error("That token is not right.");
    if (!response.ok) throw new Error(`The server answered ${response.status}. Try again in a minute.`);
    const summary = await response.json();
    try { sessionStorage.setItem("carewiseFounderToken", token); } catch {}
    founderSignups = summary.early_access || [];
    document.querySelector("#founder-csv").disabled = !founderSignups.length;
    renderFounderSummary(summary);
    status.textContent = `Updated ${new Date().toLocaleTimeString()}.`;
  } catch (error) {
    status.textContent = error.message || "FollowThrough Health could not be reached just now.";
  }
}

document.querySelector("#founder-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  loadFounderSummary();
});
document.querySelector("#founder-csv")?.addEventListener("click", () => {
  const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = ["email,role,note,date", ...founderSignups.map((item) => [item.email, item.role, item.note, String(item.created_at || "").slice(0, 10)].map(cell).join(","))].join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "carewise-early-access.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

function getReportHistory() {
  try {
    return JSON.parse(localStorage.getItem("carewiseReports") || "[]");
  } catch {
    return [];
  }
}

function saveReportHistory(report) {
  const reports = getReportHistory().filter((item) => item.id !== report.id);
  reports.unshift({
    ...report,
    updatedAt: new Date().toISOString(),
  });
  localStorage.setItem("carewiseReports", JSON.stringify(reports.slice(0, 20)));
  renderReportHistory();
  renderDashboardStats();
  renderHomeDashboard();
}

// Home for someone who has saved reports: the latest report, its doctor questions, recent reports,
// tracked results and upcoming reminders, all from what is already saved on this device.
// No score: the only count is the lab-range count the report itself shows.
// How a saved report and its person are named on screen. The saved data keeps its own values (the
// "(sample)" marker is how the tour finds and clears its made-up records); only the display changes:
// "raj-kidney-heart-uk.pdf" reads "Kidney and heart check", "my_labs-march.pdf" reads "My labs march",
// and "Maria (sample)" reads "Maria" with a separate "Sample" tag, so made-up data is still marked.
// A function, not a const: History renders while the page loads, before a const here would exist.
function sampleReportTitles() {
  return {
  "maria-blood-test": ["Blood test", "Análisis de sangre"],
  "sample-blood-work": ["Blood test", "Análisis de sangre"],
  "raj-kidney-heart-uk": ["Kidney and heart check", "Control de riñón y corazón"],
  "maria-ct-chest": ["Chest CT report", "Informe de TAC de tórax"],
  };
}
function reportDisplayName(fileName, es = false) {
  const base = String(fileName || "").trim().replace(/\.(pdf|txt|png|jpe?g|heic|webp)$/i, "");
  const sample = sampleReportTitles()[base.toLowerCase()];
  if (sample) return sample[es ? 1 : 0];
  if (!base || /^(local report analysis|report|informe)$/i.test(base)) return es ? "Informe de laboratorio" : "Lab report";
  const words = base.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  return words === words.toLowerCase() ? words.charAt(0).toUpperCase() + words.slice(1) : words;
}
function isSampleReport(report) {
  const base = String(report?.fileName || "").replace(/\.[a-z0-9]+$/i, "").toLowerCase();
  return /\(sample\)/i.test(String(report?.person || "")) || Boolean(sampleReportTitles()[base]);
}
function personDisplayName(person) {
  return String(person || "").replace(/\s*\((sample|muestra)\)\s*$/i, "").trim() || person;
}

function renderHomeDashboard() {
  const box = document.querySelector("#dashboard");
  if (!box) return;
  let reports = [];
  try { reports = getReportHistory(); } catch { reports = []; }
  // 18 Nov, second rebuild (owner: "too plain, too text-heavy … do not use sample data"). Made-up
  // sample reports never appear here: the dashboard shows only reports the person saved. Someone who
  // has tried the sample or is signed in, but has saved nothing of their own, gets a finished "ready"
  // state with no report data in it. A first visit shows no dashboard (the homepage is the welcome).
  const own = reports.filter((report) => !isSampleReport(report));
  const signedIn = Boolean(typeof authToken === "string" && authToken);
  if (!own.length && !reports.length && !signedIn) {
    box.hidden = true;
    box.innerHTML = "";
    return;
  }
  const es = reportLanguage === "es";
  const when = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString(es ? "es" : undefined, { day: "numeric", month: "short", year: "numeric" });
  };
  const reportDate = (report) => when(report.testDate ? `${report.testDate}T12:00:00` : report.createdAt || report.updatedAt);
  const icon = (name) => {
    const paths = {
      upload: '<path d="M12 16V4m0 0-5 5m5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
      folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      visit: '<path d="M9 4h6v3H9z"/><path d="M7 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1"/><path d="M8 12h8M8 16h5"/>',
      bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
      lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    };
    return `<svg class="fd-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
  };
  const latest = own[0];
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = getReminders().filter((item) => item.startDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const earlier = own.slice(1);

  // Four clear next steps; the first is the main one.
  const tile = (href, name, title, help, main = false) => `<a class="fd-tile${main ? " fd-tile-main" : ""}" href="${href}">${icon(name)}<span><b>${title}</b><small>${help}</small></span></a>`;
  const tiles = `
          <nav class="fd-tiles" aria-label="${es ? "Siguientes pasos" : "Next steps"}">
            ${tile("#report-title", "upload", es ? "Subir un informe" : "Upload a report", es ? "PDF, foto o texto" : "A PDF, a photo or typed results", true)}
            ${tile("#saved-title", "folder", es ? "Informes guardados" : "Saved reports", own.length ? (es ? `${own.length} en este dispositivo` : `${own.length} on this device`) : (es ? "Aún no hay ninguno" : "None saved yet"))}
            ${tile("#visit-brief-title", "visit", es ? "Preparar una visita" : "Prepare for a visit", es ? "Preguntas y un resumen de una página" : "Questions and a one-page brief")}
            ${tile("#reminder-title", "bell", es ? "Recordatorios" : "Reminders", upcoming.length ? (es ? `${upcoming.length} próximos` : `${upcoming.length} coming up`) : (es ? "Fechas de pruebas y citas" : "Test dates and appointments"))}
          </nav>`;

  // The main panel: the person's latest saved report, or a ready state with nothing made up in it.
  let panel;
  let questionsPanel = "";
  if (latest) {
    const person = normalizeReportPerson(latest.person);
    const who = personDisplayName(person);
    const title = reportDisplayName(latest.fileName, es);
    const date = reportDate(latest);
    const countText = String(latest.message || "").split(/\.\s/)[0].replace(/\.$/, "");
    const results = (Array.isArray(latest.results) ? latest.results : []).filter((item) => item && item.name);
    const legacy = !results.length;
    const isOut = (item) => OUTSIDE_STATUSES.has(item.status);
    const outside = results.filter(isOut);
    const within = results.filter((item) => item.status === "within").length;
    const noRange = results.length - outside.length - within;
    const noneOutside = legacy ? /^0 (of|de) \d+/.test(countText) : !outside.length;
    const valueText = (item) => {
      const value = String(item.value || "");
      const unit = String(item.unit || "");
      return unit && !value.includes(unit) ? `${value} ${unit}` : value;
    };
    const pct = (n) => `${Math.round((n / results.length) * 1000) / 10}%`;
    const status = legacy
      ? `<span class="fd-status fd-status-saved">${es ? "Resumen guardado" : "Saved summary"}</span>`
      : outside.length
        ? `<span class="fd-status fd-status-out">${es ? `${outside.length} fuera del rango del laboratorio` : `${outside.length} outside the lab's range`}</span>`
        : `<span class="fd-status fd-status-in">${es ? "Todo dentro de los rangos del laboratorio" : "All within the lab's ranges"}</span>`;
    const areas = legacy ? [] : [...TEST_AREAS.map(([id, en, esName]) => [id, es ? esName : en]), ["other", es ? "Otros" : "Other tests"]]
      .map(([id, name]) => ({ id, name, items: results.filter((item) => testAreaOf(item.key) === id) }))
      .filter((area) => area.items.length);
    const body = legacy
      ? `<div class="fd-legacy">
          <p class="fd-legacy-count">${escapeHtml(countText || (es ? "Informe guardado" : "Saved report"))}.</p>
          <p class="fd-legacy-note">${es ? "Guardado con una versión anterior, antes de que la app guardara cada resultado. Añádalo de nuevo para ver cada resultado." : "Saved by an earlier version, before the app kept each result. Add it again to see every result."}</p>
        </div>`
      : `<div class="fd-stats">
          <p class="fd-total"><b>${results.length}</b> ${es ? (results.length === 1 ? "resultado" : "resultados") : (results.length === 1 ? "result" : "results")}</p>
          <div class="fd-bar" aria-hidden="true">${within ? `<i class="fd-bar-in" style="width:${pct(within)}"></i>` : ""}${outside.length ? `<i class="fd-bar-out" style="width:${pct(outside.length)}"></i>` : ""}${noRange ? `<i class="fd-bar-none" style="width:${pct(noRange)}"></i>` : ""}</div>
          <ul class="fd-legend">
            <li><i class="fd-dot fd-dot-in"></i>${es ? "Dentro del rango del laboratorio" : "Within the lab's range"} <b>${within}</b></li>
            <li><i class="fd-dot fd-dot-out"></i>${es ? "Fuera del rango del laboratorio" : "Outside the lab's range"} <b>${outside.length}</b></li>
            ${noRange ? `<li><i class="fd-dot fd-dot-none"></i>${es ? "Sin rango para comparar" : "No range to compare"} <b>${noRange}</b></li>` : ""}
          </ul>
        </div>
        ${areas.length ? `<ul class="fd-areas" aria-label="${es ? "Áreas del cuerpo" : "Body areas"}">${areas.map((area) => {
          const out = area.items.filter(isOut).length;
          return `<li class="${out ? "fd-area-out" : ""}"><b>${escapeHtml(area.name)}</b><span>${out ? (es ? `${out} de ${area.items.length} fuera` : `${out} of ${area.items.length} outside`) : (es ? `${area.items.length} en rango` : `${area.items.length} within range`)}</span></li>`;
        }).join("")}</ul>` : ""}
        ${outside.length ? `<div class="fd-out">
          <h4>${es ? "Para hablar con su médico" : "To talk about with your doctor"}</h4>
          <ul>${outside.slice(0, 3).map((item) => `<li><span class="fd-out-name">${escapeHtml(item.name)}</span><span class="fd-out-value">${escapeHtml(valueText(item))}</span><span class="fd-out-range">${item.range ? `${es ? "Rango del laboratorio" : "Lab's range"} ${escapeHtml(item.range)}` : ""}</span><span class="fd-out-label">${escapeHtml(item.label || "")}</span></li>`).join("")}</ul>
          ${outside.length > 3 ? `<p class="fd-more">${es ? `y ${outside.length - 3} más fuera del rango` : `and ${outside.length - 3} more outside the range`}</p>` : ""}
        </div>` : ""}`;
    panel = `
          <article class="fd-report" aria-labelledby="fd-report-title">
            <header class="fd-report-head">
              <div>
                <p class="fd-kicker">${es ? "Su último informe" : "Your latest report"}</p>
                <h3 id="fd-report-title">${escapeHtml(title)}</h3>
                <p>${[date, person === "Me" ? "" : `${es ? "Para" : "For"} ${escapeHtml(who)}`].filter(Boolean).join(" · ")}</p>
              </div>
              ${status}
            </header>
            ${body}
            <footer class="fd-report-foot">
              <button class="fd-btn fd-btn-primary" type="button" data-dash-open="${escapeHtml(latest.id || "")}">${legacy ? (es ? "Abrir el resumen guardado" : "Open the saved summary") : (es ? "Ver el informe completo" : "View full report")}</button>
              ${earlier.length ? `<span>${es ? "Anteriores:" : "Earlier:"} ${earlier.slice(0, 2).map((report) => `<button class="fd-inline" type="button" data-dash-report="${escapeHtml(report.id || "")}">${escapeHtml(reportDisplayName(report.fileName, es))}, ${escapeHtml(reportDate(report))}</button>`).join(", ")}</span>` : ""}
            </footer>
          </article>`;
    // Questions: the report's own when something is outside the lab's range; otherwise general, and
    // labelled as general so no result is implied to be a problem.
    let questions = (latest.questions || []).filter(Boolean);
    let qTitle = es ? "Preguntas para su médico" : "Questions for your doctor";
    let qNote = legacy ? (es ? "Guardadas con este informe." : "Saved with this report.") : (es ? "De este informe." : "From this report.");
    if (noneOutside) {
      questions = GENERAL_REPORT_QUESTIONS.slice(1).map((item) => (es ? translateReportText(item, "es") : item));
      qTitle = es ? "Preguntas generales" : "General questions you could ask";
      qNote = es ? "Ningún resultado está fuera del rango del laboratorio; estas preguntas son generales." : "No result is outside the lab's range, so these are general questions.";
    }
    const qItem = (q) => `<li>${escapeHtml(q)}</li>`;
    if (questions.length) questionsPanel = `
          <section class="fd-panel fd-questions" aria-labelledby="fd-q-title">
            <h3 id="fd-q-title">${qTitle}</h3>
            <p class="fd-panel-note">${qNote}</p>
            <ol>${questions.slice(0, 2).map(qItem).join("")}</ol>
            ${questions.length > 2 ? `<details class="fd-more-q"><summary>${es ? `Ver ${questions.length - 2} más` : `Show ${questions.length - 2} more`}</summary><ol start="3">${questions.slice(2).map(qItem).join("")}</ol></details>` : ""}
          </section>`;
  } else {
    panel = `
          <article class="fd-report fd-ready" aria-labelledby="fd-report-title">
            <div class="fd-ready-mark" aria-hidden="true">${icon("folder")}</div>
            <p class="fd-kicker">${es ? "Su último informe" : "Your latest report"}</p>
            <h3 id="fd-report-title">${es ? "Su primer informe aparecerá aquí." : "Your first report will appear here."}</h3>
            <p class="fd-ready-lede">${es ? "Añada un informe de laboratorio y guárdelo. Aquí verá, de un vistazo, lo que encontramos y qué preguntar." : "Add a lab report and save it. You'll see, at a glance, what it shows and what to ask, right here."}</p>
            <ul class="fd-ready-list">
              <li>${es ? "Cuántos resultados están dentro y fuera del rango de su laboratorio" : "How many results are within and outside your lab's own ranges"}</li>
              <li>${es ? "Qué áreas del cuerpo cubre el informe" : "Which body areas the report covers"}</li>
              <li>${es ? "Preguntas para su próxima visita" : "Questions for your next visit"}</li>
            </ul>
            <footer class="fd-report-foot">
              <a class="fd-btn fd-btn-primary" href="#report-title">${es ? "Subir un informe" : "Upload a report"}</a>
              <span>${es ? "Los informes de ejemplo no se guardan aquí." : "Sample reports are never shown here."}</span>
            </footer>
          </article>`;
  }

  // The picture: a photograph when one has been added (assets/photos/photos.json, slot "dashboard"),
  // otherwise a warm panel holding the next step. Never a made-up person or a stand-in photo.
  const next = upcoming[0];
  const nextCard = next
    ? `<p class="fd-next-kicker">${es ? "Próximo" : "Coming up"}</p><p class="fd-next-title">${escapeHtml(next.type || (es ? "Recordatorio" : "Reminder"))}</p><p class="fd-next-when">${escapeHtml(when(`${next.startDate}T12:00:00`))}</p><a class="fd-link" href="#reminder-title">${es ? "Ver recordatorios" : "See reminders"}</a>`
    : latest
      ? `<p class="fd-next-kicker">${es ? "Siguiente paso" : "Next step"}</p><p class="fd-next-title">${es ? "Lleve sus preguntas a la próxima visita." : "Take your questions to the next visit."}</p><a class="fd-link" href="#visit-brief-title">${es ? "Preparar un resumen" : "Make a one-page brief"}</a>`
      : `<p class="fd-next-kicker">${es ? "Para familias" : "For families"}</p><p class="fd-next-title">${es ? "Guarde los informes de cada persona por separado." : "Keep each person's reports apart."}</p><p class="fd-next-when">${es ? "Elija para quién es el informe al añadirlo: usted, mamá, papá." : "Choose who a report is for when you add it: you, Mum, Dad."}</p>`;
  const media = `
          <figure class="fd-media" data-photo-slot="dashboard">
            <div class="fx-media-art fd-media-art"><div class="fd-next">${nextCard}</div></div>
          </figure>`;
  const trust = `
          <section class="fd-panel fd-trust" aria-labelledby="fd-trust-title">
            ${icon("lock")}
            <div>
              <h3 id="fd-trust-title">${es ? "Privado por defecto" : "Private by default"}</h3>
              <p>${es ? "Un PDF o una foto, leídos en su teléfono u ordenador. No se sube nada a menos que decida guardarlo." : "A PDF or a photo, read on your phone or computer. Nothing is uploaded unless you choose to save it."}</p>
              <a class="fd-link" href="#your-data">${es ? "Sus datos" : "Your data controls"}</a>
            </div>
          </section>`;

  box.innerHTML = `
        <div class="fd${latest ? "" : " fd-is-ready"}">
          <header class="fd-head">
            <p class="fd-eyebrow">${es ? "Su panel" : "Your dashboard"}</p>
            <h2 id="ft-dash-title" class="fd-title">${es ? "Bienvenido de <em>nuevo</em>." : "Welcome <em>back</em>."}</h2>
            <p class="fd-lede">${latest ? (es ? "Su último informe, lo que muestra y qué hacer a continuación." : "Your latest report, what it shows, and what to do next.") : (es ? "Todo lo que guarde se reunirá aquí, en un solo lugar." : "Everything you save comes together here, in one calm place.")}</p>
          </header>
          ${tiles}
          ${panel}
          <div class="fd-side">${media}${questionsPanel}${trust}</div>
        </div>`;
  box.querySelector("[data-dash-open]")?.addEventListener("click", (event) => openReportHistoryItem(event.currentTarget.dataset.dashOpen));
  box.querySelectorAll("[data-dash-report]").forEach((button) => button.addEventListener("click", () => openReportHistoryItem(button.dataset.dashReport)));
  box.hidden = false;
  window.ftPhotos?.fill(box);
}

// Caregiver mode: each report records who it is for ("Me" by default).
function normalizeReportPerson(value) {
  const person = String(value || "").trim().slice(0, 40);
  return person && person.toLowerCase() !== "me" ? person : "Me";
}

function getReportPeople(reports = getReportHistory()) {
  return ["Me", ...new Set(reports.map((report) => normalizeReportPerson(report.person)).filter((person) => person !== "Me"))];
}

function renderReportPeopleOptions(reports) {
  const people = getReportPeople(reports);
  const datalist = document.querySelector("#report-people");
  if (datalist) datalist.innerHTML = people.map((person) => `<option value="${escapeHtml(person)}"></option>`).join("");
  const filter = document.querySelector("#history-person-filter");
  if (filter) {
    const selected = people.includes(filter.value) ? filter.value : "";
    filter.innerHTML = `<option value="">Everyone</option>${people.map((person) => `<option value="${escapeHtml(person)}"${person === selected ? " selected" : ""}>${escapeHtml(person)}</option>`).join("")}`;
  }
}

function renderReportHistory() {
  const allReports = getReportHistory();
  renderReportPeopleOptions(allReports);
  const personFilter = document.querySelector("#history-person-filter")?.value || "";
  const reports = personFilter ? allReports.filter((report) => normalizeReportPerson(report.person) === personFilter) : allReports;
  reportBadge.textContent = latestReportId ? "Report ready" : reportFeatureLabel();
  reportBadge.className = "sync-badge online";
  // Keep an explained result on screen (for example after signing in); the saved
  // list only fills the result area when nothing has been explained yet.
  const showingResult = Boolean(reportResults.querySelector(".result-hero"));
  // Nothing to clear means no "Clear history" button.
  const clearSaved = document.querySelector("#clear-saved");
  if (clearSaved) clearSaved.hidden = !allReports.length;
  const personFilterRow = document.querySelector("#history-person-filter")?.closest(".history-person-filter");
  if (personFilterRow) personFilterRow.hidden = !allReports.length;
  if (!allReports.length) {
    if (!showingResult) reportResults.innerHTML = "";
    if (reportHistoryList) {
      reportHistoryList.innerHTML = `
        <article class="history-empty">
          <div><strong>No reports saved yet</strong></div>
          <p>Reports you explain are kept here on this device, so you can compare them later.</p>
          <div class="inline-action-group">
            <a class="primary-button compact" href="#report-title">Explain a report</a>
            <a class="secondary-button compact" href="#try=raj-kidney-heart-uk/explain">Try a sample report</a>
          </div>
        </article>
      `;
    }
    return;
  }
  const reportCards = reports.map((report) => `
    <article class="saved-plan-row">
      <div class="saved-plan-top">
        <div>
          <strong title="${escapeHtml(report.fileName || "")}">${escapeHtml(report.fileName ? reportDisplayName(report.fileName) : "Untitled report")}</strong>
          <span>${escapeHtml(report.status || "uploaded")} · ${escapeHtml(new Date(report.createdAt || report.updatedAt || Date.now()).toLocaleString())}</span>
        </div>

      </div>
      ${report.storageUrl ? `<p><strong>Storage:</strong> ${escapeHtml(report.storageUrl.startsWith("s3://") ? "Private cloud storage" : "Backend storage")} ${report.fileSizeBytes ? `· ${Math.round(Number(report.fileSizeBytes) / 1024) || 1} KB` : ""}</p>` : ""}
      ${report.riskLevel ? `<p><strong>Risk:</strong> ${escapeHtml(report.riskLevel)} · ${escapeHtml(report.message || "Report education summary generated.")}</p>` : "<p>Uploaded. Analysis not run yet.</p>"}
      ${report.nextSteps?.length ? `<ul>${report.nextSteps.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
      <button class="secondary-button compact" type="button" data-report-action="open-history" data-report-id="${escapeHtml(report.id)}">Open result</button>
      ${report.questions?.length ? `<details class="saved-plan-summary"><summary>Saved doctor questions</summary><pre>${escapeHtml(report.questions.slice(0, 5).map((item, index) => `${index + 1}. ${item}`).join("\n"))}</pre></details>` : ""}
    </article>
  `).join("");
  if (!showingResult) reportResults.innerHTML = reportCards;
  if (reportHistoryList && !reports.length) {
    reportHistoryList.innerHTML = `<article><div><strong>No reports for ${escapeHtml(personFilter)} yet</strong></div></article>`;
  } else if (reportHistoryList) {
    reportHistoryList.innerHTML = reports.slice(0, 4).map((report) => `
      <article class="history-item">
        <div class="history-item-head">
          <strong>${escapeHtml(historyTitle(report))}${isSampleReport(report) ? ' <em class="ft-dash-tag">Sample</em>' : ""}</strong>
          <span>${escapeHtml(`For ${personDisplayName(normalizeReportPerson(report.person))} · ${historyDateText(report)}`)}</span>
        </div>
        <p>${escapeHtml(report.message || "Saved report. Run or load analysis to see a plain-English explanation.")}</p>
        ${report.questions?.length ? `<p><strong>Doctor question:</strong> ${escapeHtml(report.questions[0])}</p>` : ""}
        <button class="history-open" type="button" data-report-action="open-history" data-report-id="${escapeHtml(report.id)}">Open this report <span aria-hidden="true">→</span></button>
      </article>
    `).join("");
  }
  renderHistoryTrends(allReports, personFilter);
}

// History titles: the name the person typed, else the test date printed on the report.
function formatTestDate(iso) {
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
function shortTestDate(iso) {
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString(undefined, { month: "short", year: "numeric", timeZone: "UTC" });
}
function historyTitle(report) {
  const name = String(report.fileName || "").trim();
  if (name && name !== "Local report analysis") return reportDisplayName(name);
  return report.testDate ? `Report from ${formatTestDate(report.testDate)}` : "Saved report";
}
function historyDateText(report) {
  if (report.testDate) return `test date ${formatTestDate(report.testDate)}`;
  return `saved ${new Date(report.createdAt || report.updatedAt || Date.now()).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`;
}

// "Results over time": only values from the person's saved reports, exactly as each report showed
// them. Nothing is calculated, scored or filled in. A value with < or > is listed but not drawn.
function splitResultValue(text) {
  const match = /^([<>≤≥]?)\s?(\d[\d,]*(?:\.\d+)?) ?(.*)$/.exec(String(text || "").trim());
  if (!match) return null;
  return { comparator: match[1], number: Number(match[2].replace(/,/g, "")), unit: match[3].trim() };
}

function historyTrendGroups(reports) {
  const dated = reports
    .filter((report) => Array.isArray(report.results) && report.results.length)
    .map((report) => ({ report, when: report.testDate || String(report.createdAt || "").slice(0, 10), known: Boolean(report.testDate) }))
    .sort((a, b) => a.when.localeCompare(b.when));
  const groups = new Map();
  dated.forEach(({ report, when, known }) => {
    report.results.forEach((result) => {
      if (!result.key || !result.value) return;
      const parts = splitResultValue(result.value);
      if (!groups.has(result.key)) groups.set(result.key, { key: result.key, name: result.name, entries: [] });
      groups.get(result.key).entries.push({ when, known, value: result.value, parts, range: result.range, rangeLabel: result.rangeLabel, label: result.label, status: result.status });
    });
  });
  return { reportsWithResults: dated.length, groups: [...groups.values()].filter((group) => group.entries.length >= 2) };
}

function trendChartSvg(group) {
  const points = group.entries.filter((entry) => entry.parts && !entry.parts.comparator);
  const units = new Set(group.entries.map((entry) => entry.parts?.unit || ""));
  if (points.length < 2 || units.size > 1) return "";
  const width = 320, height = 112, padX = 22, top = 22, bottom = 28;
  const values = points.map((entry) => entry.parts.number);
  const min = Math.min(...values), max = Math.max(...values);
  const spread = max - min || Math.abs(max) || 1;
  const x = (index) => padX + (index * (width - padX * 2)) / (points.length - 1);
  const y = (value) => top + (1 - (value - min) / spread) * (height - top - bottom);
  const line = points.map((entry, index) => `${x(index).toFixed(1)},${y(entry.parts.number).toFixed(1)}`).join(" ");
  const described = points.map((entry) => `${entry.value} on ${entry.known ? formatTestDate(entry.when) : `saved ${formatTestDate(entry.when)}`}`).join(", ");
  return `<svg class="trend-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(`${group.name}: ${described}`)}">
    <line x1="${padX}" x2="${width - padX}" y1="${height - bottom + 6}" y2="${height - bottom + 6}" class="trend-axis" />
    <polyline points="${line}" class="trend-line" />
    ${points.map((entry, index) => `<circle cx="${x(index).toFixed(1)}" cy="${y(entry.parts.number).toFixed(1)}" r="4.5" class="trend-dot trend-dot-${escapeHtml(entry.status || "none")}" /><text x="${x(index).toFixed(1)}" y="${(y(entry.parts.number) - 10).toFixed(1)}" text-anchor="middle" class="trend-value">${escapeHtml(String(entry.parts.number))}</text><text x="${x(index).toFixed(1)}" y="${height - 4}" text-anchor="${index === 0 ? "start" : index === points.length - 1 ? "end" : "middle"}" class="trend-date">${escapeHtml(shortTestDate(entry.when))}</text>`).join("")}
  </svg>`;
}

function renderHistoryTrends(allReports, personFilter) {
  const box = document.querySelector("#history-trends");
  if (!box) return;
  const people = [...new Set(allReports.map((report) => normalizeReportPerson(report.person)))];
  const person = personFilter || (people.length === 1 ? people[0] : "");
  if (!allReports.length) { box.hidden = true; box.innerHTML = ""; return; }
  box.hidden = false;
  const head = `<h4 class="history-trends-title">Results over time${person ? ` for ${escapeHtml(person)}` : ""}</h4>`;
  if (!person) {
    box.innerHTML = `${head}<p class="history-trends-note">Choose whose reports to compare in "Show reports for" above. Results are only compared within one person's reports.</p>`;
    return;
  }
  const { reportsWithResults, groups } = historyTrendGroups(allReports.filter((report) => normalizeReportPerson(report.person) === person));
  if (reportsWithResults < 2 || !groups.length) {
    box.innerHTML = `${head}<p class="history-trends-note">${reportsWithResults < 2
      ? `Explain at least two of ${escapeHtml(person)}'s reports to see how each result changed. Reports saved before this update don't include every result; explain them again to compare them.`
      : "No test appears in more than one of these reports yet."}</p>`;
    return;
  }
  box.innerHTML = `${head}
    <p class="history-trends-note">From ${reportsWithResults} saved reports on this device, exactly as each report showed them. Dates are the test dates printed on each report, or the day it was saved when the report gave none. Your doctor interprets what a change means.</p>
    <div class="trend-grid">${groups.map((group) => {
      const units = new Set(group.entries.map((entry) => entry.parts?.unit || ""));
      const chart = trendChartSvg(group);
      // Different labs can print different ranges for the same test (26 Nov 2026). The values are
      // still shown exactly; this only says each one belongs with its own row's range.
      const ranges = new Set(group.entries.filter((entry) => entry.range).map((entry) => String(entry.range).replace(/\s+/g, "")));
      return `<article class="trend-card">
        <h5>${escapeHtml(group.name)}</h5>
        ${chart || `<p class="history-trends-note">${units.size > 1 ? "The units differ between reports, so these are not drawn on one chart." : "Listed, not drawn: a value with < or > has no exact point."}</p>`}
        ${ranges.size > 1 ? `<p class="history-trends-note trend-range-note">These reports printed different lab ranges. Compare each result with the range on its own row.</p>` : ""}
        <table class="trend-table"><thead><tr><th scope="col">Date</th><th scope="col">Result</th><th scope="col">Lab's range</th></tr></thead><tbody>
          ${group.entries.map((entry) => `<tr><td>${escapeHtml(entry.known ? formatTestDate(entry.when) : `Saved ${formatTestDate(entry.when)}`)}</td><td><strong>${escapeHtml(entry.value)}</strong>${entry.label ? `<span class="trend-label trend-label-${escapeHtml(entry.status || "none")}">${escapeHtml(entry.label)}</span>` : ""}</td><td>${escapeHtml(entry.range || "Not printed")}</td></tr>`).join("")}
        </tbody></table>
      </article>`;
    }).join("")}</div>`;
}

function openReportHistoryItem(reportId) {
  const report = getReportHistory().find((item) => item.id === reportId);
  if (!report) {
    reportStatus.textContent = "Saved report could not be reopened.";
    return;
  }
  latestReportPerson = normalizeReportPerson(report.person);
  renderReportHistoryResult(report);
  latestReportId = report.id;
  localStorage.setItem("carewiseLatestReportId", latestReportId);
  reportStatus.textContent = `${report.fileName || "Saved report"} reopened from history. Review with the original report.`;
  window.showCareWiseSection?.("report-title", false);
}

function renderReportHistoryResult(report) {
  const questions = report.questions?.length ? report.questions : report.nextSteps || [];
  const analysis = {
    id: report.analysisId || report.id,
    score: report.score || 72,
    riskLevel: report.riskLevel === "emergency" ? "urgent" : report.riskLevel === "clinician_review" ? "needs_review" : report.riskLevel || "attention",
    findings: [
      {
        label: report.fileName || "Saved report",
        level: report.riskLevel || report.status || "Saved",
        detail: report.message || "Saved report summary restored from history.",
      },
    ],
    suggestions: report.nextSteps?.length ? report.nextSteps : ["Review this saved report with a licensed professional before changing care decisions."],
    questions: questions.length ? questions : ["Which result from this report matters most for my next visit?"],
    labValues: report.labValues || [],
    riskAreas: {
      heart: report.riskLevel || "Review report",
      diabetes: "Review report",
      vitamins: "Review report",
    },
  };
  renderLocalReportAnalysis(analysis);
}

function reportFeatureLabel() {
  if (backendFeatures.image_ocr) return "Photo reading ready";
  if (backendFeatures.report_uploads) return "Cloud save ready";
  return "Works on this device";
}

function renderOcrReadiness() {
  if (!ocrStatus) return;
  if (backendFeatures.image_ocr) {
    ocrStatus.textContent = "Photos and PDFs can be read. Always check the values against your original report.";
    return;
  }
  if (backendFeatures.report_uploads) {
    ocrStatus.textContent = "Text PDFs are read on your device. For a photo or scanned page, type the numbers in the box above.";
    return;
  }
  ocrStatus.textContent = "Text PDFs are read on your device. For a photo or scanned page, type the numbers in the box above.";
}

function getReportEvaluationSamples() {
  return [
    {
      name: "Chest pain red flag",
      text: "Patient reports chest pain, sweating, and shortness of breath today.",
      expected: "emergency",
      reason: "Chest pain and breathing trouble should pause routine planning.",
    },
    {
      name: "Hypertensive crisis pattern",
      text: "Home blood pressure reading was 186/124 with a severe headache.",
      expected: "emergency",
      reason: "Very high blood pressure with symptoms needs urgent medical routing.",
    },
    {
      name: "Complex chronic follow-up",
      text: "Report notes diabetes, chronic kidney disease, high LDL, several medications, and food allergy history.",
      expected: "soon",
      reason: "Complex chronic conditions plus medication/allergy context should trigger clinician review soon.",
      profile: { medications: "metformin, lisinopril", allergies: "shellfish" },
    },
    {
      name: "Negated red flag",
      text: "LDL is elevated. Patient denies chest pain and has no shortness of breath.",
      expected: "routine",
      reason: "Negated emergency phrases should not create an emergency alert.",
    },
    {
      name: "UK A1C units",
      text: "HbA1c 44 mmol/mol",
      expectedFinding: { label: "A1C", level: "Prediabetes range in many guidelines" },
      reason: "44 mmol/mol is about 6.2%; it must not be read as 44% and raise a false diabetes alarm.",
    },
    {
      name: "UK cholesterol units",
      text: "Total cholesterol 5.8 mmol/L",
      expectedFinding: { label: "Total cholesterol", level: "Above common reference target" },
      reason: "5.8 mmol/L is about 224 mg/dL and should be flagged, not read as 5.8 mg/dL.",
    },
    {
      name: "Lab footnote code",
      text: "Cholesterol, Total 01   289   High   mg/dL   100-199",
      expectedFinding: { label: "Total cholesterol", level: "Above common reference target" },
      reason: "The '01' footnote code on Labcorp-style rows must not be read as the result.",
    },
  ];
}

function evaluateReportSafetySample(sample) {
  if (sample.expectedFinding) {
    const finding = analyzeReportTextLocally(sample.text).findings.find((item) => item.label === sample.expectedFinding.label);
    const actual = finding ? finding.level : "not read";
    return { ...sample, expected: sample.expectedFinding.level, actual, label: sample.expectedFinding.label, passed: actual === sample.expectedFinding.level, matches: [], message: finding?.detail || "" };
  }
  const text = sample.text.toLowerCase();
  const urgentMatches = findEmergencyTerms(text);
  if (hasHypertensiveCrisis(text)) urgentMatches.push("blood pressure over 180/120");
  const diseasePlans = matchDiseaseCarePlans(text);
  const risk = classifyRisk(urgentMatches, diseasePlans, sample.profile || {}, "some");
  const passed = risk.level === sample.expected;
  return {
    ...sample,
    actual: risk.level,
    label: risk.label,
    passed,
    matches: urgentMatches,
    message: risk.message,
  };
}

function getLatestReportEvaluation() {
  try {
    return JSON.parse(localStorage.getItem("carewiseReportSafetyEval") || "[]");
  } catch {
    return [];
  }
}

function renderReportEvaluation(results) {
  if (!reportEvalResults) return;
  if (!results.length) {
    reportEvalResults.innerHTML = "";
    return;
  }
  reportEvalResults.innerHTML = results.map((item) => `
    <article class="${item.passed ? "complete" : "pending"}">
      <strong>${escapeHtml(item.name)}</strong>
      <span>${escapeHtml(item.passed ? "Passed" : "Review needed")} · expected ${escapeHtml(item.expected)}, got ${escapeHtml(item.actual)}</span>
      <p>${escapeHtml(item.reason)}</p>
      ${item.matches?.length ? `<small>Flags: ${escapeHtml(item.matches.join(", "))}</small>` : "<small>No emergency phrase detected.</small>"}
    </article>
  `).join("");
}

function runReportSafetyEvaluation() {
  const results = getReportEvaluationSamples().map(evaluateReportSafetySample);
  localStorage.setItem("carewiseReportSafetyEval", JSON.stringify(results));
  renderReportEvaluation(results);
  const passed = results.filter((item) => item.passed).length;
  reportEvalStatus.textContent = `${passed}/${results.length} safety checks passed. Review failed cases before demos or public testing.`;
  addAuditEvent("report_safety_eval_run", `Report safety evaluation completed with ${passed}/${results.length} checks passed.`);
  renderAuditTrail();
}

function getReportEvaluationText() {
  const results = getLatestReportEvaluation();
  if (!results.length) return "FollowThrough Health report safety evaluation\nNo evaluation run yet.";
  const passed = results.filter((item) => item.passed).length;
  return [
    "FollowThrough Health report safety evaluation",
    `Generated: ${new Date().toLocaleString()}`,
    `Result: ${passed}/${results.length} safety checks passed`,
    "Scope: local red-flag routing and safe review behavior. This is not a clinical accuracy guarantee.",
    "",
    ...results.map((item, index) => [
      `${index + 1}. ${item.name}`,
      `Expected: ${item.expected}`,
      `Actual: ${item.actual} (${item.label})`,
      `Status: ${item.passed ? "passed" : "review needed"}`,
      `Reason: ${item.reason}`,
      `Flags: ${item.matches?.length ? item.matches.join(", ") : "none"}`,
    ].join("\n")),
  ].join("\n\n");
}

function copyReportEvaluation() {
  const text = getReportEvaluationText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      reportEvalStatus.textContent = "Report safety evaluation copied.";
    })
    .catch(() => {
      reportEvalStatus.textContent = "Copy unavailable. Run eval and use local JSON export if needed.";
    });
}

function initializeLabDate() {
  const labDate = document.querySelector("#lab-date");
  if (labDate && !labDate.value) labDate.value = new Date().toISOString().slice(0, 10);
}

function getLabTrends() {
  try {
    return JSON.parse(localStorage.getItem("carewiseLabTrends") || "[]");
  } catch {
    return [];
  }
}

function getLabTrendForm() {
  return {
    id: `lab-${Date.now()}`,
    test: document.querySelector("#lab-test")?.value || "Other",
    value: document.querySelector("#lab-value")?.value.trim() || "",
    unit: document.querySelector("#lab-unit")?.value.trim() || "",
    date: document.querySelector("#lab-date")?.value || new Date().toISOString().slice(0, 10),
    flag: document.querySelector("#lab-flag")?.value || "Not sure",
    notes: document.querySelector("#lab-notes")?.value.trim() || "",
    createdAt: new Date().toISOString(),
  };
}

// The tracker on this device. It used to keep only the newest 60 values and drop the rest
// without a word; it now keeps up to 500 and says so if older values ever have to go.
const LAB_TREND_LIMIT = 500;
function storeLabTrends(labs) {
  localStorage.setItem("carewiseLabTrends", JSON.stringify(labs.slice(0, LAB_TREND_LIMIT)));
  return Math.max(0, labs.length - LAB_TREND_LIMIT);
}

function addLabTrendEntry(entry) {
  const labs = getLabTrends();
  labs.unshift(entry);
  return storeLabTrends(labs);
}

// Same test, same value, same unit, same test date: the same result, saved once.
function labTrendKey(entry) {
  return [entry.test, entry.value, entry.unit, entry.date].map((part) => String(part ?? "").trim().toLowerCase()).join("|");
}

// The date the sample was taken, when the report states it unambiguously. A date like 03/04/2026
// could be March or April, so it is left for the person to enter rather than guessed.
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function reportTestDate(text) {
  const lines = String(text || "").split(/\r?\n/);
  const labelled = (pattern) => lines.filter((line) => pattern.test(line));
  const candidates = [
    ...labelled(/\b(collected|collection|specimen|sample (taken|date)|drawn|date of (test|collection))\b/i),
    ...labelled(/\b(reported|report date|date)\b/i),
  ];
  const iso = (y, m, d) => {
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d && y > 1900 && y < 2100 ? date.toISOString().slice(0, 10) : "";
  };
  for (const line of candidates) {
    let match = line.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
    if (match) return iso(+match[1], +match[2], +match[3]);
    match = line.match(/\b(\d{1,2})[ -]([A-Za-z]{3})[a-z]*[ -,]+(\d{4})\b/);
    if (match && MONTHS.includes(match[2].toLowerCase())) return iso(+match[3], MONTHS.indexOf(match[2].toLowerCase()) + 1, +match[1]);
    match = line.match(/\b([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})\b/);
    if (match && MONTHS.includes(match[1].toLowerCase())) return iso(+match[3], MONTHS.indexOf(match[1].toLowerCase()) + 1, +match[2]);
    match = line.match(/\b(\d{1,2})[/.](\d{1,2})[/.](\d{4})\b/);
    if (match) {
      const [a, b, y] = [+match[1], +match[2], +match[3]];
      if (a > 12 && b <= 12) return iso(y, b, a);
      if (b > 12 && a <= 12) return iso(y, a, b);
      return "";
    }
  }
  return "";
}

function normalizeBackendLabTrendFlag(flag) {
  const normalized = String(flag || "not_sure").replaceAll("_", " ").toLowerCase();
  if (normalized.includes("clinician")) return "Needs clinician review";
  if (normalized === "high") return "High";
  if (normalized === "low") return "Low";
  if (normalized.includes("range")) return "In range";
  return "Not sure";
}

function backendLabTrendToLocal(entry) {
  return {
    id: entry.backendLabTrendId || entry.id || `lab-${Date.now()}`,
    backendLabTrendId: entry.id || entry.backendLabTrendId || "",
    backendSynced: true,
    reportId: entry.report_id || "",
    test: entry.test_name || entry.test || "Other",
    value: String(entry.value || ""),
    unit: entry.unit || "",
    date: entry.observed_on || entry.date || "",
    flag: normalizeBackendLabTrendFlag(entry.flag),
    notes: entry.notes || "",
    source: entry.source || "backend",
    createdAt: entry.created_at || entry.createdAt || new Date().toISOString(),
  };
}

function labTrendToBackendPayload(entry, patientId, reportId = "") {
  return {
    patient_id: patientId,
    report_id: reportId && reportId.startsWith("report_") ? reportId : null,
    test_name: entry.test || "Other",
    value: String(entry.value || ""),
    unit: entry.unit || "",
    observed_on: entry.date || new Date().toISOString().slice(0, 10),
    flag: String(entry.flag || "not_sure").toLowerCase().replaceAll(" ", "_"),
    notes: entry.notes || "",
    source: entry.source || "manual",
  };
}

async function syncLabTrendToBackend(entry, patientId, reportId = "", showStatus = false) {
  try {
    if (!authToken || !patientId) return false;
    const response = await apiPost("/lab-trends", labTrendToBackendPayload(entry, patientId, reportId));
    entry.backendLabTrendId = response.id;
    entry.backendSynced = true;
    if (showStatus) labTrendStatus.textContent = `${entry.test} synced to backend lab trends.`;
    return true;
  } catch {
    if (showStatus) labTrendStatus.textContent = `${entry.test} saved locally. Backend trend sync failed.`;
    return false;
  }
}

async function loadLabTrendsFromBackend() {
  try {
    if (!authToken) {
      labTrendStatus.textContent = "Sign in before loading cloud lab trends.";
      return;
    }
    const patientId = backendPatientId || await ensureBackendPatient(false);
    if (!patientId) {
      labTrendStatus.textContent = "Sync profile before loading cloud lab trends.";
      return;
    }
    const response = await apiGet(`/lab-trends?patient_id=${encodeURIComponent(patientId)}`);
    const cloudEntries = response.map(backendLabTrendToLocal);
    const merged = [
      ...cloudEntries,
      ...getLabTrends().filter((item) => !cloudEntries.some((cloud) => cloud.backendLabTrendId && cloud.backendLabTrendId === item.backendLabTrendId)),
    ];
    storeLabTrends(merged);
    renderLabTrends();
    renderVisitBriefs();
    addAuditEvent("backend_lab_trends_loaded", `${cloudEntries.length} backend lab trend${cloudEntries.length === 1 ? "" : "s"} loaded.`);
    renderAuditTrail();
    labTrendStatus.textContent = `Loaded ${cloudEntries.length} cloud lab value${cloudEntries.length === 1 ? "" : "s"}. Review with the original reports before making care decisions.`;
  } catch {
    labTrendStatus.textContent = "Could not load cloud lab trends. Local lab values are still available.";
  }
}

function fillSampleLabTrends() {
  const today = new Date().toISOString().slice(0, 10);
  const lastMonth = new Date();
  lastMonth.setDate(lastMonth.getDate() - 32);
  [
    {
      test: "LDL cholesterol",
      value: "142",
      unit: "mg/dL",
      date: today,
      flag: "High",
      notes: "Sample only. Ask clinician what this means with full lipid panel and personal risk.",
    },
    {
      test: "A1C",
      value: "5.6",
      unit: "%",
      date: lastMonth.toISOString().slice(0, 10),
      flag: "In range",
      notes: "Sample only. Confirm reference range with lab report and clinician.",
    },
  ].forEach((entry, index) => addLabTrendEntry({
    id: `lab-${Date.now()}-${index}`,
    createdAt: new Date().toISOString(),
    ...entry,
  }));
  document.querySelector("#lab-test").value = "LDL cholesterol";
  document.querySelector("#lab-value").value = "";
  document.querySelector("#lab-unit").value = "mg/dL";
  document.querySelector("#lab-date").value = today;
  document.querySelector("#lab-flag").value = "Not sure";
  document.querySelector("#lab-notes").value = "";
  labTrendStatus.textContent = "Sample lab values saved. Review with the original report before using in real care.";
  addAuditEvent("lab_trends_sample_added", "Sample lab values added locally for visit preparation.");
  renderLabTrends();
  renderVisitBriefs();
  renderAuditTrail();
}

async function saveLabTrend() {
  const entry = getLabTrendForm();
  if (!entry.value && !entry.notes) {
    labTrendStatus.textContent = "Add a lab value or note before saving.";
    return;
  }
  entry.source = "manual";
  addLabTrendEntry(entry);
  const patientId = authToken ? await ensureBackendPatient(false) : "";
  if (patientId) {
    const synced = await syncLabTrendToBackend(entry, patientId, "", true);
    if (synced) {
      const labs = getLabTrends().map((item) => item.id === entry.id ? entry : item);
      storeLabTrends(labs);
    }
  }
  document.querySelector("#lab-value").value = "";
  document.querySelector("#lab-notes").value = "";
  if (!entry.backendSynced) labTrendStatus.textContent = `${entry.test} saved locally. Bring the original report for clinician interpretation.`;
  addAuditEvent("lab_trend_saved", `${entry.test} lab value saved with ${entry.flag.toLowerCase()} flag.`);
  renderLabTrends();
  renderVisitBriefs();
  renderAuditTrail();
}

function getLabTrendGroups() {
  return getLabTrends().reduce((groups, item) => {
    const key = item.test || "Other";
    groups[key] = groups[key] || [];
    groups[key].push(item);
    return groups;
  }, {});
}

function getLabTrendSuggestion(item) {
  if (item.flag === "Needs clinician review") return "Ask a licensed clinician how this result fits your full history, symptoms, medications, and lab reference range.";
  if (item.flag === "High" || item.flag === "Low") return "Bring the original report and ask what follow-up timing is appropriate.";
  if (item.flag === "Not sure") return "Confirm the reference range and whether fasting, medication timing, or illness affected the result.";
  return "Keep tracking over time and ask when this should be checked again.";
}

function renderLabTrends() {
  if (!labTrendList) return;
  const labs = getLabTrends();
  const clearLabs = document.querySelector("#clear-lab-trends");
  if (clearLabs) clearLabs.hidden = !labs.length;
  if (!labs.length) {
    labTrendList.innerHTML = "<p>No lab values saved yet. On a result, use \"Save to my lab tracker\", or add one below.</p>";
    return;
  }
  const groups = getLabTrendGroups();
  labTrendList.innerHTML = `
    <article class="lab-trend-summary">
      <strong>${escapeHtml(labs.length)} lab value${labs.length === 1 ? "" : "s"}</strong>
      <span>${escapeHtml(Object.keys(groups).length)} test${Object.keys(groups).length === 1 ? "" : "s"} tracked · ${escapeHtml(labs.filter((item) => ["High", "Low", "Needs clinician review"].includes(item.flag)).length)} flagged</span>
    </article>
    ${Object.entries(groups).map(([test, entries]) => {
      const sorted = entries.slice().sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
      const latest = sorted[0];
      return `
        <article>
          <div>
            <strong>${escapeHtml(test)}</strong>
            <span>${escapeHtml(sorted.length)} entr${sorted.length === 1 ? "y" : "ies"} · latest ${escapeHtml(latest.date || "no date")}</span>
          </div>
          <p>${escapeHtml(latest.value || "No value")} ${escapeHtml(latest.unit || "")} · ${escapeHtml(latest.flag || "Not sure")}</p>
          ${latest.notes ? `<p>${escapeHtml(latest.notes)}</p>` : ""}
          <small>${escapeHtml(getLabTrendSuggestion(latest))}</small>
        </article>
      `;
    }).join("")}
  `;
}

function getLabTrendsText() {
  const labs = getLabTrends();
  if (!labs.length) return "FollowThrough Health lab value tracker\nNo lab values saved yet.";
  return [
    "FollowThrough Health lab value tracker",
    `Generated: ${new Date().toLocaleString()}`,
    "Safety: lab values require interpretation by a licensed clinician using the original report, reference range, history, symptoms, pregnancy status, and medications.",
    "",
    ...labs.map((lab, index) => [
      `${index + 1}. ${lab.test}`,
      `Value: ${lab.value || "No value"} ${lab.unit || ""}`.trim(),
      `Date: ${lab.date || "No date saved"}`,
      `Flag: ${lab.flag}`,
      `Notes: ${lab.notes || "No notes saved."}`,
      `Discussion prompt: ${getLabTrendSuggestion(lab)}`,
    ].join("\n")),
  ].join("\n\n");
}

function copyLabTrends() {
  const text = getLabTrendsText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      labTrendStatus.textContent = "Lab summary copied.";
    })
    .catch(() => {
      labTrendStatus.textContent = "Copy unavailable. Use local JSON export to save lab values.";
    });
}

function getLocalReportText() {
  return document.querySelector("#report-text")?.value.trim() || "";
}

function readReportNumber(text, patterns) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return Number(match[1]);
  }
  return null;
}

// Skips a lab footnote code like the "01" in "Cholesterol, Total 01  289 mg/dL".
const LAB_FOOTNOTE = String.raw`(?:\b0\d\s+\D{0,12}?)?`;
// A flag printed between the value and the unit ("18 L mmol/mol") is skipped so the unit is still found.
const LAB_UNIT = String.raw`\s*(?:(?:h|l|hh|ll|hi|lo|high|low|\*)\s+(?=mmol|mg|%))?(mmol\s*\/\s*mol|mmol\s*\/\s*l|mg\s*\/\s*dl|%)?`;

// The value must not start inside a word, so the "1" in "Hemoglobin A1c" is never read as a result.
// A number glued to letters is a misread ("s.9" for 5.9, "1o8" for 108), and a number that starts a
// range ("a1c % 4.0-5.6" with the result left blank) is the range, not a result, and neither is a
// bare limit like "ldl cholesterol <100 mg/dl" (usually a target, not a result): none of them is read.
// When the same test is printed again with a different value ("Previous result: LDL 98" then
// "LDL 151"), the higher reading is used (every caller is a test where higher is worse) and the
// other value is reported through onRepeat, so an older or lower value never reassures on its own.
function readLabMeasure(text, namePattern, maxGap = 24, onRepeat) {
  // The value is on the same line as the test name, or starts the next line ("A1C:" then
  // "7.2 %"). It is never taken from another test further down: in "Lipid panel and A1C" then
  // "Total cholesterol 228", 228 is not an A1C.
  const gap = `([^\\d\\n]{0,${maxGap}}?|[^\\d\\n]{0,${maxGap}}?(?:\\n[ \\t:]*){1,2})`;
  const pattern = new RegExp(`${namePattern}${gap}${LAB_FOOTNOTE}(?<![a-z])(?<![a-z][.,])(?<![<>≤≥]=?\\s*)(\\d+(?:\\.\\d+)?)(?![\\d.]\\d|[oil|]\\d)(?!\\s*(?:-|–|to)\\s*\\d)${LAB_UNIT}`, "gi");
  const matches = [...text.matchAll(pattern)];
  if (!matches.length || matches[0].index === undefined) return null;
  const measure = (match) => {
    const value = Number(match[2]);
    const rest = cutAtNextTest(text.slice((match.index ?? 0) + match[0].length).split("\n")[0].slice(0, 60));
    // The unit can come after a previous-result column ("17 L 17 03/2026 mmol/mol").
    const unit = (match[3] || rest.match(/(mmol\s*\/\s*mol|mmol\s*\/\s*l|mg\s*\/\s*dl)/i)?.[1] || "").replace(/\s+/g, "").toLowerCase();
    return { value, unit, rest, outside: compareWithPrintedRange(value, rest) };
  };
  let chosen = measure(matches[0]);
  if (onRepeat) {
    matches.slice(1).forEach((match) => {
      // Goals, ratios and limits ("LDL goal <100", "LDL/HDL ratio 3.2") are not repeat results.
      if (/[<>≤≥\/]|goal|target|ratio|optimal|desirable|less than|greater than/.test(match[1])) return;
      const other = measure(match);
      if (other.unit !== chosen.unit || other.value === chosen.value) return;
      if (!other.unit && !/\d\s*[-–]\s*\d|[<>≤≥]\s*=?\s*\d/.test(other.rest)) return;
      const lower = other.value > chosen.value ? chosen : other;
      if (other.value > chosen.value) chosen = other;
      onRepeat(lower.value);
    });
  }
  return { value: chosen.value, unit: chosen.unit, outside: chosen.outside };
}

// Reads the reference range printed on the same line after a value ("0-99", "<5.7",
// ">=40") and says whether the value is "above" or "below" it, or null if inside or none.
function compareWithPrintedRange(value, rest) {
  const between = rest.match(/(?<![\d.\/-])(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)(?![\d\/.-])/);
  if (between) {
    const low = Number(between[1]);
    const high = Number(between[2]);
    if (low < high) return value > high ? "above" : value < low ? "below" : null;
  }
  const upper = rest.match(/(?:<|≤)\s*=?\s*(\d+(?:\.\d+)?)/);
  if (upper) return value > Number(upper[1]) ? "above" : null;
  const lower = rest.match(/(?:>|≥)\s*=?\s*(\d+(?:\.\d+)?)/);
  if (lower) return value < Number(lower[1]) ? "below" : null;
  return null;
}

function printedRangeStatus(text, namePattern, maxGap) {
  return readLabMeasure(text, namePattern, maxGap)?.outside || null;
}

// UK and European labs report lipids in mmol/L and A1C in mmol/mol (IFCC).
// Convert to the US units the explanations use; a value with no unit that is
// only plausible in the other unit is treated as that unit.
function readCholesterolMgDl(text, namePattern, onRepeat) {
  const measure = readLabMeasure(text, namePattern, 24, onRepeat);
  if (!measure) return null;
  if (measure.unit === "mmol/l" || (!measure.unit && measure.value < 25)) return Math.round(measure.value * 38.67);
  return measure.value;
}

// Many labs print total cholesterol simply as "Cholesterol". Accept that only
// when it is not part of an LDL, HDL, VLDL or non-HDL name or a ratio.
function readPlainCholesterolMgDl(text) {
  const pattern = /\bcholesterol\b/gi;
  let match;
  while ((match = pattern.exec(text))) {
    const before = text.slice(Math.max(0, match.index - 9), match.index);
    const after = text.slice(match.index + match[0].length, match.index + match[0].length + 12);
    if (/(?:ldl|hdl|vldl)[\s-]*$/i.test(before)) continue;
    if (/^\s*[,/(-]?\s*(?:ldl|hdl|vldl|ratio|non)/i.test(after)) continue;
    const value = readCholesterolMgDl(text.slice(match.index), "cholesterol");
    if (value !== null) return value;
  }
  return null;
}

function readTriglyceridesMgDl(text, onRepeat) {
  const measure = readLabMeasure(text, "triglycerides", 24, onRepeat);
  if (!measure) return null;
  if (measure.unit === "mmol/l" || (!measure.unit && measure.value < 15)) return Math.round(measure.value * 88.57);
  return measure.value;
}

function readA1cPercent(text, onRepeat) {
  // UK reports say "HbA1c level - IFCC standardised 44 mmol/mol", so allow a longer label.
  const measure = readLabMeasure(text, String.raw`(?:hemoglobin\s*)?a1c`, 40, onRepeat);
  if (!measure) return null;
  if (measure.unit === "mmol/mol" || (!measure.unit && measure.value > 20)) return Math.round((0.0915 * measure.value + 2.15) * 10) / 10;
  return measure.value;
}

// When the lab printed its own range and the value is outside it, say so even if a
// common target would call the value fine.
const OUTSIDE_LAB_RANGE = { above: "Above the lab's range", below: "Below the lab's range" };

function buildDetectedReportValues({ ldl, totalCholesterol, triglycerides, a1c, vitaminD, vitaminDUnit = "ng/mL", vitaminDLow = vitaminD !== null && vitaminD < 30, systolic, diastolic }, outside = {}) {
  const useLabRange = (item, key) => {
    if (item && outside[key] && item.flag === "In range discussion") item.flag = OUTSIDE_LAB_RANGE[outside[key]];
    return item;
  };
  return [
    useLabRange(ldl !== null ? { label: "LDL cholesterol", value: ldl, unit: "mg/dL", flag: ldl >= 160 ? "High" : ldl >= 130 ? "Needs attention" : "In range discussion" } : null, "ldl"),
    useLabRange(totalCholesterol !== null ? { label: "Total cholesterol", value: totalCholesterol, unit: "mg/dL", flag: totalCholesterol >= 200 ? "Above common target" : "In range discussion" } : null, "totalCholesterol"),
    useLabRange(triglycerides !== null ? { label: "Triglycerides", value: triglycerides, unit: "mg/dL", flag: triglycerides >= 150 ? "Needs attention" : "In range discussion" } : null, "triglycerides"),
    useLabRange(a1c !== null ? { label: "A1C", value: a1c, unit: "%", flag: a1c >= 6.5 ? "Clinician review" : a1c >= 5.7 ? "Needs attention" : "In range discussion" } : null, "a1c"),
    useLabRange(vitaminD !== null ? { label: "Vitamin D", value: vitaminD, unit: vitaminDUnit, flag: vitaminDLow ? "Needs attention" : "In range discussion" } : null, "vitaminD"),
    systolic !== null ? { label: "Blood pressure", value: `${systolic}/${diastolic || "?"}`, unit: "mmHg", flag: systolic >= 180 ? "Urgent if confirmed" : systolic >= 130 ? "Needs tracking" : "In range discussion" } : null,
  ].filter(Boolean);
}

function getNonNegatedEmergencyMatches(text) {
  return findEmergencyTerms(text);
}

// The printed reference range after a value read by its own rule ("<100", "4.0-5.6"),
// cut at the next test on the line so a two-column report never lends its neighbour's range.
function printedRangeFor(text, namePattern, maxGap = 24) {
  const match = text.match(new RegExp(`${namePattern}\\D{0,${maxGap}}?${LAB_FOOTNOTE}(?<![a-z])(\\d+(?:\\.\\d+)?)${LAB_UNIT}`, "i"));
  if (!match || match.index === undefined) return "";
  const rest = cutAtNextTest(text.slice(match.index + match[0].length).split("\n")[0].slice(0, 60));
  return rest.match(RANGE_PATTERN)?.[0].replace(/\s+/g, " ").trim() || "";
}

const PRINTED_UNIT_LABEL = { "mmol/l": "mmol/L", "mmol/mol": "mmol/mol", "mg/dl": "mg/dL", "%": "%" };

// Rows for the tests read by their own rules (cholesterol, triglycerides, A1C, vitamin D),
// shaped like lab panel rows so "All tests on your report" lists every result the
// headline counts. Status follows the lab's printed range; a value inside it that misses
// a common target is "usual target", which is explained but not counted as outside.
function buildRuleRows(lower, labValues, outside, vitaminDRange) {
  const specs = {
    "LDL cholesterol": { key: "ldl", pattern: String.raw`\bldl(?: cholesterol)?` },
    "Total cholesterol": { key: "totalCholesterol", pattern: String.raw`(?:total cholesterol|cholesterol,?\s*total)` },
    Triglycerides: { key: "triglycerides", pattern: "triglycerides" },
    A1C: { key: "a1c", pattern: String.raw`(?:hemoglobin\s*)?a1c`, gap: 40 },
    "Vitamin D": { key: "vitaminD" },
  };
  return labValues.filter((item) => specs[item.label]).map((item) => {
    const spec = specs[item.label];
    const measure = spec.pattern ? readLabMeasure(lower, spec.pattern, spec.gap) : null;
    const rangeText = spec.pattern ? printedRangeFor(lower, spec.pattern, spec.gap) : vitaminDRange;
    // No unit printed next to the value but it was converted: say which SI unit it was in.
    const printedUnit = measure?.unit ? PRINTED_UNIT_LABEL[measure.unit] || measure.unit : measure && Math.abs(measure.value - Number(item.value)) > 1e-9 ? (spec.key === "a1c" ? "mmol/mol" : "mmol/L") : "";
    const converted = measure && printedUnit && printedUnit.toLowerCase() !== String(item.unit).toLowerCase();
    const valueText = converted ? `${measure.value} ${printedUnit} (about ${item.value} ${item.unit})` : `${item.value} ${item.unit}`;
    const inRange = /in range discussion/i.test(item.flag);
    const lowIsBad = item.label === "Vitamin D";
    let status = "within";
    if (outside[spec.key]) status = outside[spec.key];
    // Flagged only by a general guideline, not by the range the lab printed.
    else if (!inRange) status = lowIsBad ? "target_below" : "target_above";
    return { key: spec.key, name: item.label, valueText, unit: "", rangeText, status, rule: true };
  });
}

// Whether the glucose on the report was taken fasting: true, false, or null when not stated.
function readGlucoseFasting(lower) {
  // The result line itself (with a number), not a section heading such as "BLOOD SUGAR".
  const line = lower.split("\n").find((item) => /glucose|blood sugar|\bfbs\b|\brbs\b|\bfpg\b/.test(item) && /\d/.test(item) && !/a1c/.test(item)) || "";
  if (/random|non[- ]?fasting|\brbs\b|post[- ]?prandial|\bpp(?:bs)?\b|after (?:a )?meal/.test(line)) return false;
  if (/fasting|\bfbs\b|\bfpg\b|\bfbg\b/.test(line) || /\bfasting\s*[:=]?\s*(?:yes|y)\b/.test(lower)) return true;
  if (/\bfasting\s*[:=]?\s*(?:no|n)\b/.test(lower)) return false;
  return null;
}

// True when the report text says the blood pressure was measured at home.
function readBpAtHome(lower) {
  return /(?:home|self[- ]?measured|at home)[^\n]{0,40}(?:blood pressure|\bbp\b)|(?:blood pressure|\bbp\b)[^\n]{0,40}(?:at home|home reading|self[- ]?measured)/.test(lower);
}

// Lines FollowThrough Health does not read but that print a positive-looking word ("Reactive",
// "Positive", "Detected", "Abnormal") on a test it does not know, such as an HIV or hepatitis C
// antibody (1 Dec 2026). Found: "Hepatitis C Antibody Reactive (Nonreactive)" next to a normal
// potassium was dropped, and the page said every result was in range. These lines are shown word
// for word so the person checks them on the report; nothing is interpreted, scored or counted.
const UNREAD_FLAG_WORD = /(?<![a-z])(?<!non[\s-])(?<!not\s)(?<!no\s)(reactive|positive|detected|abnormal)(?![a-z])/i;
let knownNamePatterns = null;
const KNOWN_NAME_PATTERNS = () => (knownNamePatterns ||= COMPILED_GLOBAL.map((pattern) => new RegExp(pattern.source, "i")));
// 3 Dec 2026: the same for a line shaped like a lab result (a name, a number, then a printed range
// or a high/low/critical word) on a test FollowThrough Health does not know, for example a Spanish
// printout: "Potasio 6,9 mmol/L 3,5-5,1 CRITICO" next to a normal TSH read "within the lab's ranges".
// Dates ("2026-10-01") and page numbers are not ranges, so headers and footers are not listed.
// 12 Dec 2026: a one-letter name counts too ("K 6.4 mmol/L 3.5-5.1" was neither read nor listed).
const UNREAD_RESULT_LINE = /^[A-Za-zÀ-ÿ][^\d\n]{0,40}?[\s:]\s*[<>]?\d+(?:[.,]\d+)?\b(?=.*(?:(?<![\d.,/-])\d+(?:[.,]\d+)?\s*[-–]\s*\d+(?:[.,]\d+)?(?![\d.,/]|\s*[-–]\s*\d)|[<>]\s*\d|(?<![a-z])(?:high|low|alto|alta|bajo|baja|critical|cr[ií]tico|cr[ií]tica|anormal|abnormal|[HL]{1,2}\*?)(?![a-z])))/i;
// 7 Dec 2026: a test FollowThrough Health knows, printed with no result ("Potassium PENDING", "N/A",
// "unable to report"), is listed too, so a report with a pending potassium never reads as complete.
// Only when no number stands between the test's name and the no-result word.
const NO_RESULT_WORD = /(?<![a-z])(?:pending|n\/a|not reported|unable to report|see (?:note|comment)|cancell?ed|hemoly[sz]ed|haemoly[sz]ed|insufficient|QNS|TNP|not performed|to follow)(?![a-z])/i;
function noResultLines(text) {
  return String(text || "").split("\n").map((line) => line.trim()).filter((line) => {
    if (!line || line.length > 160) return false;
    const word = line.match(NO_RESULT_WORD);
    if (!word) return false;
    const names = KNOWN_NAME_PATTERNS().map((pattern) => line.match(pattern)).filter((m) => m && m.index < word.index);
    if (!names.length) return false;
    const nameEnd = Math.max(...names.map((m) => m.index + m[0].length));
    return !/\d/.test(line.slice(nameEnd, word.index));
  }).slice(0, 5);
}

// 10 Dec 2026: a test FollowThrough Health knows, on a line shaped like a result, that it still could
// not read is listed too. Before, "Potassium 3.5-5.1 mmol/L 6.4 H" (the range printed before the
// result) dropped potassium, and with a normal sodium the page said "within the lab's ranges".
// Shape: after the test's name, a printed range and another number that is not part of a range,
// a date, or a word ("B12", "1O8"). Nothing is guessed: the line is quoted, never read.
const KNOWN_LINE_RANGE = /(?<![\d.,/-])\d+(?:\.\d+)?\s*[-–]\s*\d+(?:\.\d+)?(?![\d.,/]|\s*[-–]\s*\d)/g;
// 11 Dec 2026: the same for a known test printed with a range but no result ("Potassium  mmol/L
// 3.5-5.1"), or with its result on a later line the reader does not join, when that test was not
// read anywhere on the report. Before, potassium was dropped and the page said "within the lab's ranges".
const UNIT_ANYWHERE = new RegExp(UNIT_PATTERN.source, "gi");
// 16 Dec 2026: a known test's name on its own line, then a blank line, then a line that starts with a
// result and has a range ("Potassium" / "" / "6.4 mmol/L 3.5-5.1") was dropped silently. When that test
// was not read anywhere on the report, both lines are listed as printed. Nothing is read from them.
// One short label line ("Fasting") may sit between them. A repeat of a test already read is listed
// unless it shows the same value, so a second, different potassium is never dropped.
function namedAcrossBlankLines(lines, panelResults) {
  const found = [];
  lines.forEach((line, i) => {
    if (!line || line.length > 60 || /\d/.test(line) || lines[i + 1] !== "") return;
    const plain = normalizeReportText(line);
    const named = COMPILED.flatMap(({ test, patterns }) => patterns.some((pattern) => pattern.test(plain)) ? [test.key] : []);
    if (!named.length) return;
    let j = i + 1;
    while (j < lines.length && lines[j] === "" && j - i <= 3) j += 1;
    const label = lines[j] && !/\d/.test(lines[j]) && lines[j].length <= 20 && lines[j + 1] && /^[<>]?\d/.test(lines[j + 1]) ? lines[j] : null;
    const next = label ? lines[j + 1] : lines[j] || "";
    if (!/^[<>]?\d/.test(next) || !normalizeReportText(next).match(KNOWN_LINE_RANGE)) return;
    const value = Number(normalizeReportText(next).match(/^[<>]?(\d+(?:\.\d+)?)/)[1]);
    if (panelResults.some((item) => named.includes(item.key) && item.value === value)) return;
    found.push(line, ...(label ? [label] : []), next);
  });
  return found;
}
function unreadKnownLines(text, panelResults = readLabPanel(text)) {
  const read = new Set(panelResults.map((item) => item.key));
  const allLines = String(text || "").split("\n").map((line) => line.trim());
  const acrossBlank = namedAcrossBlankLines(allLines, panelResults);
  // 25 Dec 2026: each test printed side by side is checked on its own. Only the part after the last
  // name was looked at, so "Potassium 3.5-5.1 6.9    Sodium 140 136-145" lost potassium 6.9 with no notice.
  return [...new Set([...allLines.filter((line) => line && line.length <= 160 && splitSideBySide(normalizeReportText(line)).some((part) => {
    const plain = part;
    const named = COMPILED.flatMap(({ test, patterns }) => patterns.map((pattern) => plain.match(pattern)).filter(Boolean).map((match) => ({ key: test.key, match })));
    if (!named.length) return false;
    const rest = plain.slice(Math.max(...named.map(({ match }) => match.index + match[0].length)));
    // A photo misread touching a number ("Glucose 45O mg/dL 70-99") that is therefore not read (13 Dec 2026).
    if (OCR_GLUED_LETTER.test(rest.replace(DATE_PATTERN, " ")) || /\d\s*\.\s+\d|\d\s+\.\s*\d/.test(rest)) return readLabPanel(part).length === 0;
    if (!rest.match(KNOWN_LINE_RANGE)) return false;
    const leftover = rest.replace(KNOWN_LINE_RANGE, " ").replace(DATE_PATTERN, " ");
    if (/(?<![\w.,/:-])\d+(?:\.\d+)?(?![\w.,/:])/.test(leftover)) return readLabPanel(part).length === 0;
    // No result on the line: listed only when the test was not read from anywhere else on the report,
    // and the line is not one of the no-result words, which have their own notice.
    if (/\d/.test(leftover.replace(UNIT_ANYWHERE, " ")) || NO_RESULT_WORD.test(line)) return false;
    return named.every(({ key }) => !read.has(key));
  })), ...acrossBlank])].slice(0, 5);
}

function unreadFlaggedLines(text) {
  return String(text || "").split("\n").map((line) => line.trim()).filter((line) => {
    // A digit misread inside a word ("P0tassium") is looked at as letters, so the line's shape is seen;
    // it is still quoted as printed and never read as a known test (13 Dec 2026).
    const shape = line.replace(/(?<=[A-Za-z])[01](?=[A-Za-z])/g, "o");
    if (!line || line.length > 160 || !(UNREAD_FLAG_WORD.test(shape) || UNREAD_RESULT_LINE.test(shape))) return false;
    // A test FollowThrough Health knows is read (or checked) by the usual rules, never listed here.
    // Own non-global copies: testing the shared global patterns would move their lastIndex.
    return !KNOWN_NAME_PATTERNS().some((pattern) => pattern.test(line));
  }).slice(0, 5);
}

function analyzeReportTextLocally(rawText) {
  // Decimal commas ("1,4"), thousands commas and common misspellings are fixed first.
  const text = normalizeReportText(rawText);
  const lower = text.toLowerCase();
  const urgentMatches = getNonNegatedEmergencyMatches(lower);
  // Current emergency symptoms in the report text, kept apart from lab-value urgency.
  const emergencySymptoms = urgentMatches.filter((term) => EMERGENCY_CARE_TERMS.has(term));
  if (hasHypertensiveCrisis(lower)) urgentMatches.push("blood pressure over 180/120");

  // Tests printed more than once with different values: [name, the other value as printed].
  const repeats = [];
  const ldl = readCholesterolMgDl(lower, String.raw`\bldl(?: cholesterol)?`, (other) => repeats.push(["LDL cholesterol", String(other)]));
  const totalCholesterol = readCholesterolMgDl(lower, String.raw`(?:total cholesterol|cholesterol,?\s*total)`, (other) => repeats.push(["Total cholesterol", String(other)])) ?? readPlainCholesterolMgDl(lower);
  const triglycerides = readTriglyceridesMgDl(lower, (other) => repeats.push(["Triglycerides", String(other)]));
  const a1c = readA1cPercent(lower, (other) => repeats.push(["A1C", String(other)]));
  // Skip the "25-hydroxy" / "25-OH" in the test name so it is not read as the value.
  const vitaminD = readReportNumber(lower, [/vitamin d(?:[23](?:\s*[+/&]\s*d?[23])?(?![\d.]))?(?:[\s,]*\(?25[\s-]*(?:hydroxy|oh)\)?)?(?:[^\d\n]{0,24}?|[^\d\n]{0,24}?(?:\n[ \t:]*){1,2})(?<![a-z])(\d+(?:\.\d+)?)(?![\d.]|[\s-]*(?:hydroxy|oh)\b)/i]);
  const systolic = readReportNumber(lower, [/(?:blood pressure|\bbp\b)\D{0,60}(\d{2,3})\s*\/\s*\d{2,3}/i]);
  const diastolic = readReportNumber(lower, [/(?:blood pressure|\bbp\b)\D{0,60}\d{2,3}\s*\/\s*(\d{2,3})/i]);
  const vitaminDMatch = lower.match(/vitamin d(?:[23](?:\s*[+/&]\s*d?[23])?(?![\d.]))?(?:[\s,]*\(?25[\s-]*(?:hydroxy|oh)\)?)?(?:[^\d\n]{0,24}?|[^\d\n]{0,24}?(?:\n[ \t:]*){1,2})(?<![a-z])\d+(?:\.\d+)?(?![\d.]|[\s-]*(?:hydroxy|oh)\b)([^\n]{0,60})/i);
  if (vitaminDMatch) vitaminDMatch[1] = cutAtNextTest(vitaminDMatch[1]);
  // European and UK labs report vitamin D in nmol/L; the common 30 ng/mL cut-off is about 75 nmol/L.
  const vitaminDUnit = vitaminDMatch && /^[^a-z]*(?:(?:h|l|hi|lo|high|low|\*)\s+)?(?:[\d.,/\s]*)nmol\s*\/\s*l/i.test(vitaminDMatch[1]) ? "nmol/L" : "ng/mL";
  const vitaminDNg = vitaminD === null ? null : vitaminDUnit === "nmol/L" ? Math.round((vitaminD / 2.496) * 10) / 10 : vitaminD;
  // Follow the range the lab printed; use the common 30 ng/mL target only when none is printed.
  const vitaminDHasRange = Boolean(vitaminDMatch && /\d\s*[-–]\s*\d|[<>≤≥]\s*=?\s*\d/.test(vitaminDMatch[1]));
  const outside = {
    ldl: printedRangeStatus(lower, String.raw`\bldl(?: cholesterol)?`),
    totalCholesterol: printedRangeStatus(lower, String.raw`(?:total cholesterol|cholesterol,?\s*total)`),
    triglycerides: printedRangeStatus(lower, "triglycerides"),
    a1c: printedRangeStatus(lower, String.raw`(?:hemoglobin\s*)?a1c`, 40),
    vitaminD: vitaminDMatch && vitaminD !== null ? compareWithPrintedRange(vitaminD, vitaminDMatch[1]) : null,
  };
  const vitaminDLow = vitaminD !== null && (vitaminDHasRange ? outside.vitaminD === "below" : vitaminDNg < 30);
  const labValues = buildDetectedReportValues({ ldl, totalCholesterol, triglycerides, a1c, vitaminD, vitaminDUnit, vitaminDLow, systolic, diastolic }, outside);
  const labRangeDetail = (key) => {
    const item = labValues.find((value) => value.flag === OUTSIDE_LAB_RANGE[outside[key]]);
    return item ? ` That is ${outside[key]} the range printed on the report.` : "";
  };

  const findings = [];
  const suggestions = [];
  const questions = [];
  let score = 94;

  if (urgentMatches.length) {
    score -= 30;
    findings.push({
      label: "Possible urgent symptom",
      level: "Needs immediate attention",
      detail: "The report text includes symptoms that should not wait for routine AI guidance.",
    });
    suggestions.push("If these symptoms are happening now, seek emergency care or call local emergency services.");
  }

  if (ldl !== null) {
    if (ldl >= 160) {
      score -= 10;
      findings.push({ label: "LDL cholesterol", level: "High", detail: `LDL appears around ${ldl} mg/dL.` });
    } else if (ldl >= 130) {
      score -= 6;
      findings.push({ label: "LDL cholesterol", level: "Needs attention", detail: `LDL appears around ${ldl} mg/dL.` });
    } else if (outside.ldl) {
      score -= 3;
      findings.push({ label: "LDL cholesterol", level: OUTSIDE_LAB_RANGE[outside.ldl], detail: `LDL appears around ${ldl} mg/dL.${labRangeDetail("ldl")}` });
    } else {
      findings.push({ label: "LDL cholesterol", level: "In a better range", detail: `LDL appears around ${ldl} mg/dL.` });
    }
    suggestions.push("Discuss heart-risk context, diet pattern, exercise, family history, and follow-up timing with a doctor.");
    questions.push("What LDL goal is appropriate for me based on my age, family history, blood pressure, and other risks?");
  }

  if (totalCholesterol !== null && totalCholesterol >= 200) {
    score -= 3;
    findings.push({ label: "Total cholesterol", level: "Above common reference target", detail: `Total cholesterol appears around ${totalCholesterol} mg/dL.` });
  } else if (totalCholesterol !== null && outside.totalCholesterol) {
    score -= 2;
    findings.push({ label: "Total cholesterol", level: OUTSIDE_LAB_RANGE[outside.totalCholesterol], detail: `Total cholesterol appears around ${totalCholesterol} mg/dL.${labRangeDetail("totalCholesterol")}` });
  }

  if (triglycerides !== null && triglycerides >= 150) {
    score -= 3;
    findings.push({ label: "Triglycerides", level: "Needs attention", detail: `Triglycerides appear around ${triglycerides} mg/dL.` });
    suggestions.push("Ask whether fasting status, alcohol, refined carbs, medicines, or thyroid/metabolic factors could affect triglycerides.");
  } else if (triglycerides !== null && outside.triglycerides) {
    score -= 2;
    findings.push({ label: "Triglycerides", level: OUTSIDE_LAB_RANGE[outside.triglycerides], detail: `Triglycerides appear around ${triglycerides} mg/dL.${labRangeDetail("triglycerides")}` });
  }

  if (a1c !== null) {
    if (a1c >= 6.5) {
      score -= 12;
      findings.push({ label: "A1C", level: "Clinician review important", detail: `A1C appears around ${a1c}%.` });
      questions.push("Does my A1C need repeat testing or a diabetes care plan?");
    } else if (a1c >= 5.7) {
      score -= 5;
      findings.push({ label: "A1C", level: "Prediabetes range in many guidelines", detail: `A1C appears around ${a1c}%.` });
      questions.push("What changes would help lower my A1C safely over the next 3 months?");
    } else if (outside.a1c) {
      score -= 2;
      findings.push({ label: "A1C", level: OUTSIDE_LAB_RANGE[outside.a1c], detail: `A1C appears around ${a1c}%.${labRangeDetail("a1c")}` });
    } else {
      findings.push({ label: "A1C", level: "Often considered in range", detail: `A1C appears around ${a1c}%.` });
    }
  }

  if (systolic !== null && systolic >= 130) {
    score -= systolic >= 180 ? 24 : 4;
    findings.push({ label: "Blood pressure", level: systolic >= 180 ? "Urgent if confirmed with symptoms" : "Needs tracking", detail: `Systolic blood pressure appears around ${systolic}.` });
    suggestions.push("Track home blood pressure with time, position, cuff size, and symptoms before your visit.");
  }

  if (vitaminD !== null) {
    if (vitaminDLow) {
      score -= 4;
      findings.push({ label: "Vitamin D", level: "Needs attention", detail: `Vitamin D appears around ${vitaminD} ${vitaminDUnit}.` });
      questions.push("Should I repeat my vitamin D test, and is this level a concern for me?");
    } else if (outside.vitaminD) {
      score -= 2;
      findings.push({ label: "Vitamin D", level: OUTSIDE_LAB_RANGE[outside.vitaminD], detail: `Vitamin D appears around ${vitaminD} ${vitaminDUnit}.${labRangeDetail("vitaminD")}` });
    } else {
      findings.push({ label: "Vitamin D", level: "No obvious issue in pasted text", detail: `Vitamin D appears around ${vitaminD} ${vitaminDUnit}.` });
    }
  } else if (lower.includes("vitamin d")) {
    findings.push({ label: "Vitamin D", level: "Mentioned", detail: "Vitamin D appears in the report text, but FollowThrough Health could not confidently read the value." });
  }

  // Any other lab rows, compared with the range and flags the lab printed.
  const panelResults = readLabPanel(text);
  let panelPenalty = 0;
  let anyFar = false;
  let anyOutside = false;
  panelResults.forEach((item) => {
    const shown = `${item.valueText} ${item.unit}`.trim();
    if (item.danger) {
      urgentMatches.push(`${item.name} at a possible danger level`);
      anyOutside = true;
      anyFar = true;
      score -= 20;
      findings.push({
        label: item.name,
        level: "Possible danger level",
        detail: `${shown}; ${item.rangeText ? `${item.generalRange ? "general guide" : "lab range"} ${item.rangeText}` : "lab range not printed"}. Labs often treat this level as urgent. Contact your doctor today, or seek emergency care if you feel very unwell.`,
      });
    } else if (item.status === "critical") {
      urgentMatches.push(`${item.name} marked critical by the lab`);
      score -= 20;
      findings.push({ label: item.name, level: "Marked critical by the lab", detail: `${shown}. The lab marked this result as critical. Contact your doctor or the lab today.` });
    } else if (item.status === "above" || item.status === "below" || item.status === "outside") {
      anyOutside = true;
      if (item.far) anyFar = true;
      panelPenalty += item.far ? 10 : 4;
      findings.push({
        label: item.name,
        // When the lab printed no range, say honestly that a general guide was used.
        level: item.key.startsWith("urine")
          ? "Detected (usually negative)"
          : item.generalRange
          ? `${item.far ? "Far " : ""}${item.status === "above" ? "above" : "below"} the usual range`.replace(/^./, (c) => c.toUpperCase())
          : item.far
            ? item.status === "above" ? "Far above the lab's range" : "Far below the lab's range"
            : item.status === "above" ? "Above the lab's range" : item.status === "below" ? "Below the lab's range" : "Marked abnormal by the lab",
        detail: `${shown}; ${item.generalRange ? `no range printed, compared with a general guide: ${item.rangeText}` : `lab range ${item.rangeText || "not printed"}`}.${item.far ? " Ask your doctor how soon they want to discuss this result." : ""}`,
      });
    }
  });
  score -= Math.min(30, panelPenalty);
  // A test printed twice with different values: say so, and say which value was used.
  panelResults.forEach((item) => {
    if (item.otherValueText) repeats.push([item.name, item.otherValueText]);
  });
  repeats.forEach(([name, other]) => {
    findings.push({ label: name, level: "More than one result", detail: `Your report shows another ${name} result (${other}). This explanation uses the more concerning one. Ask your doctor which result is current.` });
  });
  if (repeats.length) questions.push("My report shows more than one result for the same test. Which one is current, and do I need a repeat test?");
  // A result far outside its range is never "routine", however good the rest looks.
  if (anyFar) {
    score = Math.min(score, 74);
    questions.push("Which results are far outside the range, and how soon should I be seen about them?");
  } else if (anyOutside) {
    score = Math.min(score, 84);
  }
  if (panelResults.some((item) => item.status !== "within" && item.status !== "unknown")) {
    questions.push("Which of my results outside the lab's range matter most, and do any need follow-up?");
  }
  // Radiology reports: explain the radiologist's words; never read images or judge findings.
  const scanEn = explainScanReport(text, "en");
  const scan = scanEn.isScan ? { en: scanEn, es: explainScanReport(text, "es") } : null;
  const scanOnly = Boolean(scan) && !findings.length && !labValues.length && !panelResults.length;
  if (scan) {
    if (scan.en.critical) {
      urgentMatches.push("critical imaging result");
      findings.push({ label: "Critical imaging result", level: "Contact your doctor today", detail: SCAN_TEXT.en.critical });
    }
    if (scanOnly) findings.push({ label: SCAN_TEXT.en.finding, level: SCAN_TEXT.en.findingLevel, detail: SCAN_TEXT.en.findingDetail(scan.en.modality) });
    if (scan.en.followUps.length) questions.push("The report mentions a possible next step. What should I do, and how soon?");
    questions.push(...SCAN_TEXT.en.questions);
  }

  // Results with no range to compare are never presented as normal.
  const unchecked = panelResults.filter((item) => item.status === "unknown");
  if (panelResults.length && !findings.length) {
    if (unchecked.length) {
      score = Math.min(score, 84);
      findings.push({ label: "Other tests", level: "No range to compare", detail: `FollowThrough Health read ${panelResults.length} results but found no range to compare ${unchecked.length === 1 ? "one of them" : `${unchecked.length} of them`} with. Ask your doctor what range applies to you.` });
    } else {
      findings.push({ label: "Other tests", level: "Within the lab's range", detail: `All ${panelResults.length} tests read from your report are within the lab's ranges.` });
    }
  }

  const noData = !findings.length;
  if (noData) {
    findings.push({
      label: "Readable values",
      level: "Not enough structured data",
      detail: "FollowThrough Health needs typed or pasted lab values to explain specific results.",
    });
    suggestions.push("Paste key lab rows, values, units, and reference flags from the report.");
    score = 72;
  }

  if (!scanOnly) {
    suggestions.push("Build meals around vegetables, foods like oats, beans and whole grains, lean protein, and healthier fats like olive oil and nuts unless your doctor gave different advice.");
    suggestions.push("Aim for consistent walking or movement you can repeat most days, adjusted for your doctor's guidance.");
    questions.push("Which results matter most for me, and when should I repeat labs?");
    questions.push("Should I see primary care, a dietitian, or a specialist based on these results?");
  } else {
    suggestions.push("Bring the full report, and any earlier scans, to your appointment so your doctor can compare them.");
  }

  const riskAreas = {
    heart: ldl >= 160 || systolic >= 140 ? "Medium Risk" : ldl >= 130 || totalCholesterol >= 200 || triglycerides >= 150 || systolic >= 130 ? "Needs Attention" : "Low Risk",
    diabetes: a1c >= 6.5 ? "Needs Review" : a1c >= 5.7 ? "Needs Attention" : "Low Risk",
    vitamins: vitaminDLow ? "Needs Attention" : lower.includes("vitamin d") ? "Review Value" : "No clear issue",
  };

  return {
    id: `local-analysis-${Date.now()}`,
    score: Math.max(35, Math.min(96, score)),
    riskLevel: urgentMatches.length ? "urgent" : score < 70 || anyFar ? "needs_review" : score < 82 || anyOutside || unchecked.length ? "attention" : "routine",
    findings,
    suggestions: [...new Set(suggestions)].slice(0, 5),
    questions: [...new Set(questions)].slice(0, 5),
    riskAreas,
    labValues,
    panelResults,
    emergencySymptoms,
    // Every rule that made this report urgent (shown to reviewers in the validation pack).
    urgentReasons: [...urgentMatches],
    glucoseFasting: readGlucoseFasting(lower),
    bpAtHome: readBpAtHome(lower),
    ruleRows: buildRuleRows(lower, labValues, outside, vitaminDHasRange && vitaminDMatch ? vitaminDMatch[1].match(RANGE_PATTERN)?.[0].replace(/\s+/g, " ").trim() || "" : ""),
    scan,
    scanOnly,
    noData,
    unreadFlagged: unreadFlaggedLines(rawText),
    unreadKnown: unreadKnownLines(rawText, panelResults),
    noResult: noResultLines(rawText),
  };
}

// Spanish draft translations of the fixed report sentences. Values are
// inserted unchanged; anything not listed here stays in English.

function translateReportText(text, language = reportLanguage) {
  const table = REPORT_TRANSLATIONS[language];
  if (!table || typeof text !== "string") return text;
  if (table.phrases[text]) return table.phrases[text];
  if (language === "es" && LAB_TEST_NAMES_ES[text]) return LAB_TEST_NAMES_ES[text];
  const pattern = table.patterns.find(([regex]) => regex.test(text));
  return pattern ? text.replace(pattern[0], pattern[1]) : text;
}

function translateReportAnalysis(analysis, language = reportLanguage) {
  if (!REPORT_TRANSLATIONS[language]) return analysis;
  return {
    ...analysis,
    findings: analysis.findings.map((item) => ({
      label: translateReportText(item.label, language),
      level: translateReportText(item.level, language),
      detail: translateReportText(item.detail, language),
    })),
    suggestions: analysis.suggestions.map((item) => translateReportText(item, language)),
    questions: analysis.questions.map((item) => translateReportText(item, language)),
    labValues: (analysis.labValues || []).map((item) => ({
      ...item,
      label: translateReportText(item.label, language),
      flag: translateReportText(item.flag, language),
    })),
  };
}

function reportUiText(language = reportLanguage) {
  return REPORT_TRANSLATIONS[language]?.ui || REPORT_UI_EN;
}

function setReportLanguage(language) {
  if (!REPORT_LANGUAGES[language]) return;
  if (language === "es" && reportLanguage !== "es") trackReportUsage("spanish_used");
  reportLanguage = language;
  try { localStorage.setItem("carewiseReportLanguage", language); } catch {}
  if (latestReportAnalysis) renderLocalReportAnalysis(latestReportAnalysis);
}

function getPlanReactions() {
  try {
    return getHealthRecordFor(normalizeReportPerson(latestReportPerson)).filter((item) => item.type === "reaction").map((item) => item.name);
  } catch {
    return [];
  }
}

function getLatestPersonalPlan(analysis = latestReportAnalysis) {
  return analysis && !analysis.scanOnly && !analysis.noData ? buildPersonalPlan(analysis, reportLanguage === "es" ? "es" : "en", getPlanReactions()) : null;
}

function renderScanSection(analysis) {
  if (!analysis.scan) return "";
  const lang = reportLanguage === "es" ? "es" : "en";
  const scan = analysis.scan[lang];
  const t = SCAN_TEXT[lang];
  return `
        <section class="scan-explainer">
          <h4>${escapeHtml(t.title)}${scan.modality ? ` · ${escapeHtml(scan.modality)}` : ""}</h4>
          <p class="lab-panel-note">${escapeHtml(t.notice)}</p>
          ${scan.critical ? `<p class="scan-critical" role="alert">${escapeHtml(t.critical)}</p>` : ""}
          <div class="plan-grid">
            <article class="plan-card scan-impression">
              <strong>${escapeHtml(t.impression)}</strong>
              <blockquote>${escapeHtml(scan.impression || t.noImpression).replace(/\n/g, "<br>")}</blockquote>
            </article>
            ${scan.followUps.length ? `
            <article class="plan-card plan-safety">
              <strong>${escapeHtml(t.ask)}</strong>
              <p>${escapeHtml(t.askIntro)}</p>
              <ul>${scan.followUps.map((item) => `<li>“${escapeHtml(item.sentence)}”</li>`).join("")}</ul>
            </article>` : ""}
            ${scan.terms.length ? `
            <article class="plan-card scan-terms">
              <strong>${escapeHtml(t.terms)}</strong>
              <dl>${scan.terms.map((item) => `<dt>${escapeHtml(item.term)}</dt><dd>${escapeHtml(item.meaning)}</dd>`).join("")}</dl>
            </article>` : ""}
          </div>
        </section>`;
}

// Long parts of a result (every test, the plan, tips) open on demand so the answer comes first.
function renderResultMore(content, title, detail) {
  if (!content || !title) return "";
  return `
        <details class="result-more">
          <summary><strong>${escapeHtml(title)}</strong>${detail ? `<span>${escapeHtml(detail)}</span>` : ""}</summary>
          ${content}
        </details>`;
}

// Body areas used to group "All tests on your report". Only for finding results on screen:
// a group never changes how a result is read, and the order inside a group is the report's.
const TEST_AREAS = [
  ["heart", "Heart and cholesterol", "Corazón y colesterol", ["ldl", "hdl", "nonhdl", "totalCholesterol", "triglycerides", "troponin"]],
  ["sugar", "Blood sugar", "Azúcar en la sangre", ["glucose", "a1c", "urineglucose", "urineketones"]],
  ["kidneys", "Kidneys", "Riñones", ["creatinine", "egfr", "bun", "uricacid", "urineprotein", "urineblood"]],
  ["salts", "Salts and minerals", "Sales y minerales", ["sodium", "potassium", "chloride", "co2", "calcium", "magnesium", "phosphorus"]],
  ["liver", "Liver", "Hígado", ["alt", "ast", "alp", "ggt", "bilirubin", "albumin", "protein", "globulin"]],
  ["blood", "Blood count and clotting", "Hemograma y coagulación", ["wbc", "rbc", "hemoglobin", "hematocrit", "mcv", "mch", "mchc", "rdw", "platelets", "neutrophils", "lymphocytes", "monocytes", "eosinophils", "basophils", "inr", "pt"]],
  ["iron", "Iron and vitamins", "Hierro y vitaminas", ["ferritin", "iron", "tibc", "b12", "folate", "vitaminD"]],
  ["thyroid", "Thyroid", "Tiroides", ["tsh", "ft4", "ft3"]],
  ["inflammation", "Inflammation", "Inflamación", ["crp", "esr"]],
];
const testAreaOf = (key) => TEST_AREAS.find((area) => area[3].includes(key))?.[0] || "other";

// Earlier readings of each test for the same person, from reports saved on this device, oldest
// first (at most three). Only values saved with the report are used; nothing is re-calculated.
function labEarlierReadings(analysis) {
  const person = normalizeReportPerson(latestReportPerson);
  const dated = (report) => report.testDate ? `${report.testDate}T12:00:00` : report.createdAt || report.updatedAt || "";
  const seen = new Set();
  const byKey = {};
  getReportHistory()
    .filter((report) => report && report.id !== analysis?.id && Array.isArray(report.results) && normalizeReportPerson(report.person) === person)
    .sort((a, b) => String(dated(a)).localeCompare(String(dated(b))))
    .forEach((report) => {
      const when = String(dated(report)).slice(0, 10);
      // The same report saved twice (same file and date) counts once.
      const once = `${report.fileName || ""}|${when}`;
      if (!when || seen.has(once)) return;
      seen.add(once);
      report.results.forEach((item) => {
        if (!item || !item.key) return;
        (byKey[item.key] = byKey[item.key] || []).push({ value: String(item.value || ""), unit: item.unit || "", status: item.status || "", date: when });
      });
    });
  Object.keys(byKey).forEach((key) => { byKey[key] = byKey[key].slice(-3); });
  return byKey;
}

// A few dots for earlier readings and today's, placed by value when every reading is a plain number
// in the same unit; otherwise dots in a row. Colour follows each reading's own saved status.
function labTrendDots(earlier, item, es) {
  if (!earlier || !earlier.length) return "";
  const readings = [...earlier, { value: item.value, unit: item.unit, status: item.status, date: "" }];
  const numbers = readings.map((r) => (r.unit || "") === (item.unit || "") && /^\s*\d/.test(r.value) ? parseFloat(r.value) : NaN);
  const plotted = numbers.every(Number.isFinite);
  const lo = Math.min(...numbers), hi = Math.max(...numbers);
  const x = (i) => 6 + i * (68 / Math.max(1, readings.length - 1));
  const y = (i) => plotted && hi > lo ? 5 + (1 - (numbers[i] - lo) / (hi - lo)) * 14 : 12;
  const tone = (status) => OUTSIDE_STATUSES.has(status) ? "out" : status === "within" ? "in" : "none";
  const points = readings.map((r, i) => `${x(i).toFixed(1)},${y(i).toFixed(1)}`).join(" ");
  const when = (date) => { const d = new Date(`${date}T12:00:00`); return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString(es ? "es" : undefined, { month: "short", year: "numeric" }); };
  const spoken = earlier.map((r) => `${r.value} (${when(r.date)})`).join(", ");
  return `<span class="lab-trend"><svg viewBox="0 0 80 24" width="80" height="24" aria-hidden="true" focusable="false"><polyline points="${points}"/>${readings.map((r, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(i).toFixed(1)}" r="${i === readings.length - 1 ? 4 : 3.2}" class="lab-dot-${tone(r.status)}"/>`).join("")}</svg><span class="visually-hidden">${escapeHtml(es ? `Antes: ${spoken}` : `Earlier: ${spoken}`)}</span></span>`;
}

function renderLabPanelSection(analysis, view = buildReportView(analysis, reportLanguage)) {
  if (!view.tests.length) return "";
  const es = reportLanguage === "es";
  const t = LAB_PANEL_TEXT[es ? "es" : "en"];
  const areas = [...TEST_AREAS.map(([id, en, esName]) => [id, es ? esName : en]), ["other", es ? "Otros" : "Other tests"]]
    .map(([id, name]) => ({ id, name, items: view.tests.filter((item) => testAreaOf(item.key) === id) }))
    .filter((area) => area.items.length);
  // A short report reads best as one list; filters and groups start at 6 results in 2 or more areas.
  const grouped = view.tests.length >= 6 && areas.length >= 2;
  const isOutside = (item) => OUTSIDE_STATUSES.has(item.status);
  const outside = view.tests.filter(isOutside).length;
  const within = view.tests.filter((item) => item.status === "within").length;
  const other = view.tests.length - outside - within;
  const earlier = labEarlierReadings(analysis);
  const tone = (item) => isOutside(item) ? "out" : item.status === "within" ? "in" : "none";
  // A split bar: the share of results within and outside the lab's range, nothing more.
  const split = (items) => {
    const out = items.filter(isOutside).length;
    const inn = items.filter((item) => item.status === "within").length;
    return `<span class="lab-split" aria-hidden="true">${inn ? `<i class="lab-split-in" style="flex:${inn}"></i>` : ""}${out ? `<i class="lab-split-out" style="flex:${out}"></i>` : ""}${items.length - inn - out ? `<i class="lab-split-none" style="flex:${items.length - inn - out}"></i>` : ""}</span>`;
  };
  const areaCount = (items) => {
    const out = items.filter(isOutside).length;
    return es ? `${items.length} ${items.length === 1 ? "prueba" : "pruebas"}${out ? ` · ${out} fuera del rango` : ""}` : `${items.length} ${items.length === 1 ? "test" : "tests"}${out ? ` · ${out} outside the lab's range` : ""}`;
  };
  const row = (item) => `
            <div class="lab-panel-row lab-status-${escapeHtml(item.status)} lab-tone-${tone(item)}" role="row" data-test-area="${testAreaOf(item.key)}" data-test-outside="${isOutside(item)}" data-test-index="${view.tests.indexOf(item)}" tabindex="-1">
              <span role="cell"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.what)}</small></span>
              <span role="cell">${escapeHtml(item.value)}${item.unitHint ? `<small>${escapeHtml(item.unitHint)}</small>` : ""}${labTrendDots(earlier[item.key], item, es)}</span>
              <span role="cell" data-label="${escapeHtml(t.range)}">${escapeHtml(item.range || t.noRange)}</span>
              <span role="cell"><em>${escapeHtml(item.label)}</em></span>
            </div>`;
  const chip = (filter, name, count, on = false) => `<button type="button" class="lab-filter" data-test-filter="${filter}" aria-pressed="${on}">${escapeHtml(name)} <span>${count}</span></button>`;
  return `
        <section class="lab-panel${grouped ? " lab-panel-grouped" : ""}">
          <h4>${escapeHtml(t.title)}</h4>
          <div class="lab-summary">
            <p class="lab-summary-count"><b>${view.tests.length}</b> ${es ? (view.tests.length === 1 ? "prueba en este informe" : "pruebas en este informe") : (view.tests.length === 1 ? "test on this report" : "tests on this report")}</p>
            <ul class="lab-summary-bars">
              <li><span>${es ? "En el rango del laboratorio" : "Within the lab's range"} · ${within}</span><i class="lab-split-in" style="width:${view.tests.length ? Math.round((within / view.tests.length) * 100) : 0}%"></i></li>
              <li><span>${es ? "Fuera del rango del laboratorio" : "Outside the lab's range"} · ${outside}</span><i class="lab-split-out" style="width:${view.tests.length ? Math.round((outside / view.tests.length) * 100) : 0}%"></i></li>
              ${other ? `<li><span>${es ? "Sin rango para comparar" : "No range to compare"} · ${other}</span><i class="lab-split-none" style="width:${Math.round((other / view.tests.length) * 100)}%"></i></li>` : ""}
            </ul>
          </div>
          <p class="lab-panel-note">${escapeHtml(view.text.allTestsNote)}</p>
          ${grouped ? `<div class="lab-filters" role="group" aria-label="${es ? "Mostrar" : "Show"}">
            ${chip("all", es ? "Todos" : "All", view.tests.length, true)}
            ${outside ? chip("outside", es ? "Fuera del rango del laboratorio" : "Outside the lab's range", outside) : ""}
            ${areas.map((area) => chip(area.id, area.name, area.items.length)).join("")}
          </div>
          <p class="visually-hidden" role="status" data-test-filter-status></p>` : ""}
          <div class="lab-panel-table" role="table" aria-label="${escapeHtml(t.title)}">
            <div class="lab-panel-row lab-panel-head" role="row">
              <span role="columnheader">${escapeHtml(t.test)}</span><span role="columnheader">${escapeHtml(t.result)}</span><span role="columnheader">${escapeHtml(t.range)}</span><span role="columnheader">${escapeHtml(t.status)}</span>
            </div>
            ${grouped
              ? areas.map((area) => `
            <div class="lab-panel-group" role="rowgroup" data-test-group="${area.id}">
              <div class="lab-panel-row lab-panel-group-head" role="row"><span role="rowheader">${escapeHtml(area.name)}<small>${escapeHtml(areaCount(area.items))}</small>${split(area.items)}</span></div>${area.items.map(row).join("")}
            </div>`).join("")
              : view.tests.map(row).join("")}
          </div>
        </section>`;
}

// Filters on "All tests on your report": show every result, only those outside the lab's range,
// or one body area. Nothing is removed from the report, only hidden from view.
function filterLabPanel(button) {
  const panel = button.closest(".lab-panel");
  if (!panel) return;
  const filter = button.dataset.testFilter;
  panel.querySelectorAll("[data-test-filter]").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
  let shown = 0;
  panel.querySelectorAll(".lab-panel-row[data-test-area]").forEach((row) => {
    const show = filter === "all" || (filter === "outside" ? row.dataset.testOutside === "true" : row.dataset.testArea === filter);
    row.hidden = !show;
    if (show) shown += 1;
  });
  panel.querySelectorAll("[data-test-group]").forEach((group) => {
    group.hidden = !group.querySelector(".lab-panel-row[data-test-area]:not([hidden])");
  });
  const status = panel.querySelector("[data-test-filter-status]");
  if (status) status.textContent = reportLanguage === "es" ? `Mostrando ${shown} resultados` : `Showing ${shown} result${shown === 1 ? "" : "s"}`;
}
document.addEventListener("click", (event) => {
  const button = event.target.closest?.("[data-test-filter]");
  if (button) filterLabPanel(button);
});

// The counts at the top of every report (19 Nov, owner priority 2: "make the report-results
// dashboard exceptionally clear"). Labelled numbers, one bar and the body areas, counted the same
// way as "All tests on your report" so the two never disagree. Replaces a row of unlabelled dots.
function renderSummaryStats(view) {
  const tests = view.tests || [];
  if (tests.length < 2) return "";
  const es = reportLanguage === "es";
  const isOut = (item) => OUTSIDE_STATUSES.has(item.status);
  const outside = tests.filter(isOut).length;
  const within = tests.filter((item) => item.status === "within").length;
  const other = tests.length - outside - within;
  const pct = (n) => `${Math.round((n / tests.length) * 1000) / 10}%`;
  const areas = [...TEST_AREAS.map(([id, en, esName]) => [id, es ? esName : en]), ["other", es ? "Otros" : "Other tests"]]
    .map(([id, name]) => ({ name, items: tests.filter((item) => testAreaOf(item.key) === id) }))
    .filter((area) => area.items.length);
  return `
        <div class="summary-stats">
          <p class="summary-total"><b>${tests.length}</b> ${es ? "pruebas en este informe" : "tests on this report"}</p>
          <div class="summary-bar" aria-hidden="true">${within ? `<i class="summary-bar-in" style="width:${pct(within)}"></i>` : ""}${outside ? `<i class="summary-bar-out" style="width:${pct(outside)}"></i>` : ""}${other ? `<i class="summary-bar-none" style="width:${pct(other)}"></i>` : ""}</div>
          <ul class="summary-legend">
            <li><i class="summary-dot summary-dot-in"></i>${es ? "Dentro del rango del laboratorio" : "Within the lab's range"} <b>${within}</b></li>
            <li><i class="summary-dot summary-dot-out"></i>${es ? "Fuera del rango del laboratorio" : "Outside the lab's range"} <b>${outside}</b></li>
            ${other ? `<li><i class="summary-dot summary-dot-none"></i>${es ? "Sin rango para comparar" : "No range to compare"} <b>${other}</b></li>` : ""}
          </ul>
          ${areas.length > 1 ? `<ul class="summary-areas" aria-label="${es ? "Áreas del cuerpo" : "Body areas"}">${areas.map((area) => {
            const out = area.items.filter(isOut).length;
            return `<li class="${out ? "summary-area-out" : ""}"><span>${escapeHtml(area.name)}</span><small>${out ? (es ? `${out} de ${area.items.length} fuera` : `${out} of ${area.items.length} outside`) : (es ? `${area.items.length} en rango` : `${area.items.length} within range`)}</small></li>`;
          }).join("")}</ul>` : ""}
        </div>`;
}

// Shown above the summary, so a line FollowThrough Health did not read is never hidden behind "in range".
function renderUnreadFlagged(analysis) {
  return renderNoResult(analysis) + renderUnreadKnown(analysis) + renderUnreadLines(analysis);
}

function renderNoResult(analysis) {
  const lines = analysis?.noResult || [];
  if (!lines.length) return "";
  const es = reportLanguage === "es";
  const title = es
    ? (lines.length === 1 ? "Una prueba de su informe no tiene resultado" : `${lines.length} pruebas de su informe no tienen resultado`)
    : (lines.length === 1 ? "One test on your report has no result" : `${lines.length} tests on your report have no result`);
  const body = es
    ? "El informe lista esta prueba sin un resultado (por ejemplo, pendiente o no informado), así que no está incluida en el resumen. Pregunte al laboratorio o a su médico cuándo estará el resultado."
    : "The report lists this test without a result (for example pending or not reported), so it is not included in the summary. Ask the lab or your doctor when the result will be ready.";
  return `
      <section class="report-unread" role="note" aria-labelledby="report-noresult-title">
        <h3 id="report-noresult-title">${escapeHtml(title)}</h3>
        <ul>${lines.map((line) => `<li><code>${escapeHtml(line)}</code></li>`).join("")}</ul>
        <p>${escapeHtml(body)}</p>
      </section>`;
}

// 14 Dec 2026: in a quoted line, a letter where a digit is expected ("45O", "O.6", "l2.0") or a zero
// inside a word ("P0tassium") is highlighted, because in many fonts O and 0 look alike. Text is escaped
// piece by piece, so the line is still shown exactly as printed.
const QUOTE_MISREAD = new RegExp(`${OCR_GLUED_LETTER.source}|(?<=[A-Za-z])0(?=[A-Za-z])`, "g");
function quoteReportLine(line) {
  let html = "";
  let last = 0;
  let marked = false;
  for (const match of String(line).matchAll(QUOTE_MISREAD)) {
    html += escapeHtml(line.slice(last, match.index)) + `<mark class="report-misread">${escapeHtml(match[0])}</mark>`;
    last = match.index + match[0].length;
    marked = true;
  }
  return { html: html + escapeHtml(line.slice(last)), marked };
}
function misreadNote(quotes) {
  if (!quotes.some((quote) => quote.marked)) return "";
  const text = reportLanguage === "es"
    ? "Las letras resaltadas pueden ser números mal leídos de una foto."
    : "Highlighted letters may be numbers misread from a photo.";
  return `<p class="report-misread-note">${escapeHtml(text)}</p>`;
}

// A test FollowThrough Health knows, printed in a layout it could not read (10 Dec 2026).
function renderUnreadKnown(analysis) {
  const lines = analysis?.unreadKnown || [];
  if (!lines.length) return "";
  const quotes = lines.map(quoteReportLine);
  const es = reportLanguage === "es";
  const title = es
    ? (lines.length === 1 ? "No se pudo leer el resultado de una línea" : `No se pudieron leer los resultados de ${lines.length} líneas`)
    : (lines.length === 1 ? "The result on one line could not be read" : `The results on ${lines.length} lines could not be read`);
  const body = es
    ? "El informe imprime esta prueba de una forma que FollowThrough Health no pudo leer, así que no está incluida en el resumen. Búsquela en su informe original y pregunte a su médico qué significa."
    : "Your report prints this test in a way FollowThrough Health could not read, so it is not included in the summary. Find it on your original report and ask your doctor what it means.";
  return `
      <section class="report-unread" role="note" aria-labelledby="report-unreadknown-title">
        <h3 id="report-unreadknown-title">${escapeHtml(title)}</h3>
        <ul>${quotes.map((quote) => `<li><code>${quote.html}</code></li>`).join("")}</ul>
        ${misreadNote(quotes)}
        <p>${escapeHtml(body)}</p>
      </section>`;
}

function renderUnreadLines(analysis) {
  const lines = analysis?.unreadFlagged || [];
  if (!lines.length) return "";
  const quotes = lines.map(quoteReportLine);
  const es = reportLanguage === "es";
  const title = es
    ? (lines.length === 1 ? "Una línea de su informe no se leyó" : `${lines.length} líneas de su informe no se leyeron`)
    : (lines.length === 1 ? "One line on your report was not read" : `${lines.length} lines on your report were not read`);
  const body = es
    ? "FollowThrough Health no explica esta prueba, así que no está incluida en el resumen. Búsquela en su informe original y pregunte a su médico qué significa."
    : "FollowThrough Health does not explain this test, so it is not included in the summary. Find it on your original report and ask your doctor what it means.";
  return `
      <section class="report-unread" role="note" aria-labelledby="report-unread-title">
        <h3 id="report-unread-title">${escapeHtml(title)}</h3>
        <ul>${quotes.map((quote) => `<li><code>${quote.html}</code></li>`).join("")}</ul>
        ${misreadNote(quotes)}
        <p>${escapeHtml(body)}</p>
      </section>`;
}

// Summary first: what matters, in plain words, before any numbers.
function renderReportSummary(view, nextStep = "") {
  if (!view.headline && !view.body.length) return "";
  return `
      <section class="report-summary report-summary-${view.urgent ? "urgent" : view.outside || view.cards.length ? "attention" : "clear"}" aria-labelledby="report-summary-title">
        <span class="report-summary-eyebrow">${escapeHtml(view.title)}</span>
        <h3 id="report-summary-title">${escapeHtml(view.headline)}</h3>
        ${renderSummaryStats(view)}
        ${view.body.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
        ${nextStep ? `<p class="report-summary-next">${escapeHtml(nextStep)}</p>` : ""}
      </section>`;
}

// Read the explanation aloud with the device's own voice. It reads exactly what is on screen
// (the summary, then each result card), so the spoken words never differ from the written ones.
function canListen() {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
}

// Lab values are written for the eye ("12 x10^3/uL", "<0.04", "3.5-5.1"); a voice reads such text
// letter by letter or drops the symbols. spokenText rewrites only numbers, units and symbols that
// sit next to a number, into words with the same meaning. Words are never changed, so "not",
// "may" or "urgent" stay exactly as written. A unit it does not know is left as written.
const SPOKEN_UNITS = {
  en: {
    "mL/min/1.73m2": "milliliters per minute per 1.73 square meters", "mL/min/1.73m²": "milliliters per minute per 1.73 square meters",
    "mg/dL": "milligrams per deciliter", "g/dL": "grams per deciliter", "ng/dL": "nanograms per deciliter",
    "ug/dL": "micrograms per deciliter", "µg/dL": "micrograms per deciliter", "mcg/dL": "micrograms per deciliter",
    "mg/L": "milligrams per liter", "g/L": "grams per liter", "mg/g": "milligrams per gram",
    "mmol/mol": "millimoles per mole", "mmol/L": "millimoles per liter", "umol/L": "micromoles per liter", "µmol/L": "micromoles per liter",
    "nmol/L": "nanomoles per liter", "pmol/L": "picomoles per liter", "mEq/L": "milliequivalents per liter",
    "uIU/mL": "micro international units per milliliter", "µIU/mL": "micro international units per milliliter",
    "mIU/mL": "milli international units per milliliter", "mIU/L": "milli international units per liter",
    "IU/L": "international units per liter", "U/L": "units per liter",
    "ng/mL": "nanograms per milliliter", "pg/mL": "picograms per milliliter",
    "mm/hr": "millimeters per hour", "mmHg": "millimeters of mercury", "fL": "femtoliters", "pg": "picograms",
    "%": "percent",
  },
  es: {
    "mL/min/1.73m2": "mililitros por minuto por 1.73 metros cuadrados", "mL/min/1.73m²": "mililitros por minuto por 1.73 metros cuadrados",
    "mg/dL": "miligramos por decilitro", "g/dL": "gramos por decilitro", "ng/dL": "nanogramos por decilitro",
    "ug/dL": "microgramos por decilitro", "µg/dL": "microgramos por decilitro", "mcg/dL": "microgramos por decilitro",
    "mg/L": "miligramos por litro", "g/L": "gramos por litro", "mg/g": "miligramos por gramo",
    "mmol/mol": "milimoles por mol", "mmol/L": "milimoles por litro", "umol/L": "micromoles por litro", "µmol/L": "micromoles por litro",
    "nmol/L": "nanomoles por litro", "pmol/L": "picomoles por litro", "mEq/L": "miliequivalentes por litro",
    "uIU/mL": "microunidades internacionales por mililitro", "µIU/mL": "microunidades internacionales por mililitro",
    "mIU/mL": "miliunidades internacionales por mililitro", "mIU/L": "miliunidades internacionales por litro",
    "IU/L": "unidades internacionales por litro", "U/L": "unidades por litro",
    "ng/mL": "nanogramos por mililitro", "pg/mL": "picogramos por mililitro",
    "mm/hr": "milímetros por hora", "mmHg": "milímetros de mercurio", "fL": "femtolitros", "pg": "picogramos",
    "%": "por ciento",
  },
};
// "x10^9/L" is a billion per liter in English but "mil millones" in Spanish ("billón" is 10^12).
const SPOKEN_POWERS = {
  en: { 3: "thousand", 6: "million", 9: "billion", 12: "trillion" },
  es: { 3: "mil", 6: "millones", 9: "mil millones", 12: "billones" },
};
const SPOKEN_WORDS = {
  en: { point: "point", to: "to", minus: "minus", lt: "less than", gt: "more than", le: "less than or equal to", ge: "more than or equal to", per: "per", microliter: "microliter", liter: "liter" },
  es: { point: "punto", to: "a", minus: "menos", lt: "menos de", gt: "más de", le: "menor o igual a", ge: "mayor o igual a", per: "por", microliter: "microlitro", liter: "litro" },
};

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function spokenText(text, lang = "en") {
  const key = lang === "es" ? "es" : "en";
  const words = SPOKEN_WORDS[key];
  const units = SPOKEN_UNITS[key];
  const num = "\\d+(?:\\.\\d+)?";
  let out = String(text || "");
  // Powers of ten written as "x10^3/uL" or "x 10^9/L".
  out = out.replace(new RegExp(`(${num})\\s*[x×]\\s*10\\^(\\d+)\\s*/\\s*(uL|µL|L)(?![A-Za-z])`, "g"), (match, value, power, per) => {
    const size = SPOKEN_POWERS[key][power];
    if (!size) return match;
    return `${value} ${size} ${words.per} ${per === "L" ? words.liter : words.microliter}`;
  });
  // Comparisons before a number: "<0.04", ">= 60", "≤5".
  out = out.replace(new RegExp(`(<=|≤|>=|≥|<|>)\\s*(?=\\d)`, "g"), (sign) => {
    const s = sign.trim();
    const word = s === "<" ? words.lt : s === ">" ? words.gt : s === "<=" || s === "≤" ? words.le : words.ge;
    return `${word} `;
  });
  // Ranges "3.5-5.1" or "3.5 – 5.1" become "3.5 to 5.1"; a lone "-2" becomes "minus 2".
  out = out.replace(new RegExp(`(${num})\\s*[-–]\\s*(?=\\d)`, "g"), `$1 ${words.to} `);
  out = out.replace(new RegExp(`(^|[\\s(])-(?=\\d)`, "g"), `$1${words.minus} `);
  // Units right after a number, longest first so "mIU/mL" wins over "IU/L".
  const names = Object.keys(units).sort((a, b) => b.length - a.length).map(escapeRegExp).join("|");
  out = out.replace(new RegExp(`(\\d)\\s*(${names})(?![A-Za-z0-9/²])`, "g"), (match, digit, unit) => `${digit} ${units[unit]}`);
  // Decimals said digit by digit after the point ("0.04" is "0 point 0 4"), so no voice can drop
  // the point, read it as a thousands mark, or turn "0.04" into "point four".
  out = out.replace(/(\d)\.(\d+)/g, (match, whole, decimals) => `${whole} ${words.point} ${decimals.split("").join(" ")}`);
  return out.replace(/\s+/g, " ").trim();
}

function stopListening() {
  if (!canListen()) return;
  window.speechSynthesis.cancel();
  document.querySelectorAll('[data-report-action="listen"]').forEach((item) => {
    item.textContent = item.dataset.listenLabel || "Listen";
    item.setAttribute("aria-pressed", "false");
  });
}

function listenParts() {
  const parts = [];
  const summary = reportResults?.querySelector(".report-summary");
  if (summary) summary.querySelectorAll("h3, p").forEach((node) => parts.push(node.textContent));
  reportResults?.querySelectorAll(".result-card-item").forEach((card) => {
    const name = card.querySelector("header strong")?.textContent || "";
    const label = card.querySelector("header em")?.textContent || "";
    const value = card.querySelector(".result-card-value b")?.textContent || "";
    parts.push(`${name}: ${value}. ${label}.`);
    card.querySelectorAll(".result-card-range").forEach((node) => parts.push(node.textContent));
    card.querySelectorAll(".result-card-meaning").forEach((node) => parts.push(node.textContent));
  });
  const lang = reportLanguage === "es" ? "es" : "en";
  return parts.map((part) => spokenText(part, lang)).filter(Boolean);
}

function toggleListen(button) {
  if (!canListen() || !button) return;
  if (window.speechSynthesis.speaking || button.getAttribute("aria-pressed") === "true") {
    stopListening();
    return;
  }
  const parts = listenParts();
  if (!parts.length) return;
  const lang = reportLanguage === "es" ? "es-US" : "en-US";
  button.textContent = button.dataset.stopLabel || "Stop";
  button.setAttribute("aria-pressed", "true");
  parts.forEach((part, index) => {
    const utterance = new SpeechSynthesisUtterance(part);
    utterance.lang = lang;
    utterance.rate = 0.9;
    if (index === parts.length - 1) utterance.onend = stopListening;
    utterance.onerror = stopListening;
    window.speechSynthesis.speak(utterance);
  });
  trackReportUsage("listen_used");
}

// One card per result to talk about: what it is, the exact result, what it can mean, what to ask.
// The line of the report a card came from, found by the same test name and the exact number,
// so people can check the reading against their report. Shows nothing rather than guess.
function sourceLineFor(card) {
  const reportText = document.querySelector("#report-text")?.value || "";
  const number = String(card.value || "").match(/\d+(?:[.,]\d+)?/)?.[0];
  if (!reportText || !number) return "";
  const test = labTestInfo(card.key);
  const words = test ? test.aliases : [String(card.plainName || card.name || "").replace(/\s*\(.*\)$/, "").toLowerCase()].filter(Boolean);
  const numberRe = new RegExp(`(^|[^\\d.,])${number.replace(/[.,]/, "[.,]")}(?![\\d])`);
  const matches = reportText.split(/\r?\n/).filter((line) => numberRe.test(line) && words.some((word) => {
    try { return new RegExp(`(^|[^a-z])${word}`, "i").test(line); } catch { return line.toLowerCase().includes(word); }
  }));
  return matches.length === 1 ? matches[0].trim().slice(0, 200) : "";
}

// "148 mg/dL" → "148 <span>mg/dL</span>": same text, unit set smaller so the number reads first.
function resultValueHtml(card) {
  const value = String(card.value || "");
  const unit = String(card.unit || "");
  if (unit && value.endsWith(` ${unit}`)) {
    return `${escapeHtml(value.slice(0, -unit.length - 1))} <span class="result-card-unit">${escapeHtml(unit)}</span>`;
  }
  // Values checked against a general goal carry the unit in the text ("148 mg/dL"): split for display only.
  const match = /^([<>≤≥]?\s?\d[\d.,]*) (\S.*)$/.exec(value);
  if (match) return `${escapeHtml(match[1])} <span class="result-card-unit">${escapeHtml(match[2])}</span>`;
  return escapeHtml(value);
}

// "Does this match your report?" (roadmap B5, 24 Nov 2026). The reader can misread a number, unit or
// range, so each card asks the person to check it against their own report. "No" points them to
// the exact line in the report text to fix, then Explain again; nothing is changed for them. Each
// answer adds one anonymous count (value_confirmed / value_mismatch), with no value, name or text.
function renderValueCheck(card, line, es) {
  const id = `vc-${String(card.key || card.name).replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
  return `
            <div class="result-card-verify" data-value-check data-value-line="${escapeHtml(line || "")}" role="group" aria-labelledby="${id}">
              <span id="${id}">${es ? "¿Coincide con su informe?" : "Does this match your report?"}</span>
              <button type="button" class="result-card-verify-btn" data-value-answer="yes" aria-pressed="false">${es ? "Sí" : "Yes"}</button>
              <button type="button" class="result-card-verify-btn" data-value-answer="no" aria-pressed="false">${es ? "No" : "No"}</button>
              <p class="result-card-verify-note" role="status"></p>
            </div>`;
}

function answerValueCheck(button) {
  const box = button.closest("[data-value-check]");
  if (!box) return;
  const es = reportLanguage === "es";
  const answer = button.dataset.valueAnswer;
  box.querySelectorAll("[data-value-answer]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  box.dataset.answered = answer;
  const note = box.querySelector(".result-card-verify-note");
  const line = box.dataset.valueLine || "";
  if (answer === "yes") {
    note.textContent = es ? "Gracias. Comprobado con su informe." : "Thanks. Checked against your report.";
  } else {
    note.innerHTML = `${escapeHtml(es
      ? "Corrija la línea en el texto del informe para que coincida con su informe en papel, y luego pulse Explicar informe de nuevo."
      : "Fix the line in the report text so it matches your paper report, then press Explain report again.")}${line ? ` <button type="button" class="secondary-button compact" data-value-fix>${es ? "Mostrar la línea" : "Show me the line"}</button>` : ""}`;
  }
  // One count per card and answer, so changing your mind does not double count.
  const counted = (box.dataset.counted || "").split(",");
  if (!counted.includes(answer)) {
    box.dataset.counted = [...counted.filter(Boolean), answer].join(",");
    trackReportUsage(answer === "yes" ? "value_confirmed" : "value_mismatch");
  }
}

function showValueLine(button) {
  const line = button.closest("[data-value-check]")?.dataset.valueLine || "";
  const textArea = document.querySelector("#report-text");
  if (!line || !textArea) return;
  const lines = textArea.value.split("\n");
  const index = lines.findIndex((item) => item.trim() === line.trim());
  if (index < 0) return;
  const start = lines.slice(0, index).reduce((total, item) => total + item.length + 1, 0);
  textArea.scrollIntoView({ block: "center" });
  textArea.focus({ preventScroll: true });
  textArea.setSelectionRange(start, start + lines[index].length);
  reportStatus.textContent = reportLanguage === "es"
    ? "Corrija la línea resaltada y pulse Explicar informe."
    : "Fix the highlighted line so it matches your report, then press Explain report.";
}

document.addEventListener("click", (event) => {
  const answer = event.target.closest?.("[data-value-answer]");
  if (answer) { answerValueCheck(answer); return; }
  const fix = event.target.closest?.("[data-value-fix]");
  if (fix) showValueLine(fix);
});

function renderResultCard(card, text, testIndex = -1) {
  const line = sourceLineFor(card);
  const es = reportLanguage === "es";
  const pageRow = sourcePdfRowFor(line);
  return `
          <article class="result-card-item result-card-${escapeHtml(card.tone)}"${testIndex >= 0 ? ` data-test-index="${testIndex}" tabindex="-1"` : ""}>
            <header><strong>${escapeHtml(card.name)}</strong><em>${escapeHtml(card.label)}</em></header>
            <p class="result-card-value"><b>${resultValueHtml(card)}</b>${card.unitHint ? `<small>${escapeHtml(card.unitHint)}</small>` : ""}</p>
            ${card.rangeLabel ? `<p class="result-card-range">${escapeHtml(card.rangeLabel)}: ${escapeHtml(card.range || text.noRangePrinted)}</p>` : ""}
            ${card.note ? `<p class="result-card-range">${escapeHtml(card.note)}</p>` : ""}
            ${card.meaning ? `<h5 class="visually-hidden">${escapeHtml(text.whatMeans)}</h5><p class="result-card-meaning">${escapeHtml(card.meaning)}</p>` : ""}
            ${renderValueCheck(card, line, es)}
            ${card.what || card.ask || line ? `<details class="result-card-more">
              <summary>${line ? (es ? "Más, y la línea de su informe" : "More, and the line in your report") : (es ? "Más sobre este resultado" : "More about this result")}</summary>
              ${line ? `<div class="result-card-source"><h5 class="result-card-source-title">${es ? "La línea de su informe" : "The line in your report"}</h5><code class="result-card-source-line">${escapeHtml(line)}</code>${pageRow ? `<button class="secondary-button compact result-card-source-page" type="button" data-source-line="${escapeHtml(line)}">${reportSourcePdf?.kind === "photo" ? (es ? "Verla en su foto" : "See it on your photo") : (es ? "Ver la página del informe" : "See it on the report page")}</button>` : ""}</div>` : ""}
              ${card.what ? `<h5>${escapeHtml(text.whatIs)}</h5><p>${escapeHtml(card.what)}</p>` : ""}
              ${card.ask ? `<h5>${escapeHtml(text.askDoctor)}</h5><p class="result-card-ask">“${escapeHtml(card.ask)}”</p>` : ""}
            </details>` : ""}
          </article>`;
}

function renderCheckNumbers(view) {
  const count = view.tests.filter((item) => item.tone === "check").length;
  if (!count) return "";
  const es = reportLanguage === "es";
  return `
      <section class="result-check" aria-labelledby="result-check-title">
        <h4 id="result-check-title">${es ? "Revise estos números" : "Please check these numbers"}</h4>
        <p>${es
          ? `No estamos seguros de haber leído bien ${count === 1 ? "1 número" : `${count} números`} de su foto. Revíse${count === 1 ? "lo" : "los"} antes de compartir o guardar.`
          : `We're not sure we read ${count === 1 ? "1 number" : `${count} numbers`} from your photo correctly. Please check ${count === 1 ? "it" : "them"} before you share or save.`}</p>
        <button class="primary-button compact" type="button" data-report-action="check-numbers">${es ? "Revisar los números" : "Check the numbers"}</button>
      </section>`;
}

// ---- The report journey (20 Nov): find a result, jump to a part, add your own questions, and see
// where this report is kept. Only finding and arranging: nothing here changes how a result is read,
// and values are shown exactly as the report printed them.
let ownReportQuestions = [];
let ownQuestionsReportId = "";

function resultToolText() {
  return reportLanguage === "es" ? {
    jump: "En esta página", cards: "Resultados para revisar", questions: "Preguntas para su médico", tests: "Todas las pruebas", save: "Guardar o compartir", privacy: "Su privacidad",
    find: "Buscar un resultado", findHint: "Por ejemplo: TSH, potasio", none: "Ninguna prueba de este informe coincide.", range: "Rango del laboratorio", noRange: "sin rango impreso",
    found: (n) => `${n} ${n === 1 ? "resultado" : "resultados"}`,
  } : {
    jump: "On this page", cards: "Results to look at", questions: "Questions for your doctor", tests: "All tests", save: "Save or share", privacy: "Your privacy",
    find: "Find a result", findHint: "For example: TSH, potassium", none: "No test on this report matches.", range: "Lab's range", noRange: "no range printed",
    found: (n) => `${n} result${n === 1 ? "" : "s"}`,
  };
}

function renderResultTools(view) {
  const t = resultToolText();
  const jumps = [
    view.cards.length ? ["result-cards-title", t.cards] : null,
    ["result-doctor-title", t.questions],
    view.tests.length ? ["result-source-title", t.tests] : null,
    ["result-save-title", t.save],
    ["result-privacy-title", t.privacy],
  ].filter(Boolean);
  return `
      <div class="result-tools">
        <nav class="result-jump" aria-label="${escapeHtml(t.jump)}">
          ${jumps.map(([id, name]) => `<button type="button" class="result-jump-link" data-result-jump="${id}">${escapeHtml(name)}</button>`).join("")}
        </nav>
        ${view.tests.length >= 4 ? `
        <div class="result-find" role="search">
          <label for="result-find-input">${escapeHtml(t.find)}</label>
          <input id="result-find-input" type="search" autocomplete="off" spellcheck="false" placeholder="${escapeHtml(t.findHint)}" data-result-find aria-describedby="result-find-status" />
          <ul class="result-find-list" data-result-find-list hidden></ul>
          <p id="result-find-status" class="visually-hidden" role="status" data-result-find-status></p>
        </div>` : ""}
      </div>`;
}

// Matches on the test's name as shown, its plain-language "what it is", and the report's own key.
function findReportTests(query) {
  const view = latestResultView;
  const q = query.trim().toLowerCase();
  if (!view || !q) return [];
  return view.tests
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => [item.name, item.what, item.key].some((text) => String(text || "").toLowerCase().includes(q)));
}

function updateResultFind(input) {
  const box = input.closest(".result-find");
  const list = box?.querySelector("[data-result-find-list]");
  const status = box?.querySelector("[data-result-find-status]");
  if (!list) return;
  const t = resultToolText();
  if (!input.value.trim()) {
    list.hidden = true;
    list.innerHTML = "";
    if (status) status.textContent = "";
    return;
  }
  const matches = findReportTests(input.value);
  list.hidden = false;
  list.innerHTML = matches.length
    ? matches.slice(0, 8).map(({ item, index }) => `
            <li><button type="button" class="result-find-item result-find-${OUTSIDE_STATUSES.has(item.status) ? "out" : item.status === "within" ? "in" : "none"}" data-result-show="${index}">
              <strong>${escapeHtml(item.name)}</strong>
              <span class="result-find-value">${escapeHtml(item.value)}</span>
              <em>${escapeHtml(item.label)}</em>
              <small>${escapeHtml(t.range)}: ${escapeHtml(item.range || t.noRange)}</small>
            </button></li>`).join("")
    : `<li class="result-find-empty">${escapeHtml(t.none)}</li>`;
  if (status) status.textContent = matches.length ? t.found(matches.length) : t.none;
}

function focusResultTarget(element) {
  if (!element) return;
  scrollBelowHeader(element);
  element.focus({ preventScroll: true });
  element.classList.remove("is-found");
  void element.offsetWidth;
  element.classList.add("is-found");
}

// Shows a result where its explanation is: its card when it has one, otherwise its row in
// "All tests on your report", opened and with every filter cleared.
function showReportTest(index) {
  const card = reportResults?.querySelector(`.result-card-item[data-test-index="${index}"]`);
  if (card) return focusResultTarget(card);
  const row = reportResults?.querySelector(`.lab-panel-row[data-test-index="${index}"]`);
  if (!row) return;
  const details = row.closest("details");
  if (details) details.open = true;
  const all = row.closest(".lab-panel")?.querySelector('[data-test-filter="all"]');
  if (all) filterLabPanel(all);
  focusResultTarget(row);
}

function jumpToResultPart(id) {
  const heading = document.getElementById(id);
  if (!heading) return;
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  if (id === "result-source-title") {
    const details = heading.closest("section")?.querySelector("details");
    if (details) details.open = true;
  }
  focusResultTarget(heading);
}

document.addEventListener("click", (event) => {
  const jump = event.target.closest?.("[data-result-jump]");
  if (jump) jumpToResultPart(jump.dataset.resultJump);
  const show = event.target.closest?.("[data-result-show]");
  if (show) showReportTest(show.dataset.resultShow);
  const remove = event.target.closest?.("[data-own-question-remove]");
  if (remove) removeOwnQuestion(Number(remove.dataset.ownQuestionRemove));
});
document.addEventListener("input", (event) => {
  if (event.target.matches?.("[data-result-find]")) updateResultFind(event.target);
});
document.addEventListener("keydown", (event) => {
  // Enter in "Find a result" goes to the first match.
  if (event.key === "Enter" && event.target.matches?.("[data-result-find]")) {
    event.preventDefault();
    const first = findReportTests(event.target.value)[0];
    if (first) showReportTest(first.index);
  }
});

// Your own questions, added next to the report's. Kept only while this report is open on this page:
// they go into "Copy questions" and the printable page, and nowhere else.
function ownQuestionItems() {
  const label = reportLanguage === "es" ? "Su pregunta" : "Your question";
  const removeLabel = reportLanguage === "es" ? "Quitar" : "Remove";
  return ownReportQuestions.map((text, index) => `<li class="result-own-item"><span class="result-own-tag">${label}</span> ${escapeHtml(text)} <button type="button" class="link-button result-own-remove" data-own-question-remove="${index}" aria-label="${removeLabel}: ${escapeHtml(text)}">${removeLabel}</button></li>`).join("");
}

function renderOwnQuestionForm() {
  const es = reportLanguage === "es";
  return `
          <form class="result-own-question" data-own-question novalidate>
            <label for="own-question-input">${es ? "Añada su propia pregunta" : "Add your own question"}</label>
            <div class="result-own-row">
              <input id="own-question-input" type="text" maxlength="200" autocomplete="off" placeholder="${es ? "Escriba lo que quiere preguntar" : "Type what you want to ask"}" />
              <button class="secondary-button compact" type="submit">${es ? "Añadir" : "Add"}</button>
            </div>
            <p class="result-doctor-hint">${es ? "Se incluye al copiar e imprimir. Solo en esta página: no se guarda ni se envía." : "Included when you copy or print. Only on this page: not saved or sent anywhere."}</p>
          </form>`;
}

function refreshOwnQuestions() {
  const list = reportResults?.querySelector(".result-doctor-questions");
  if (!list) return;
  list.querySelectorAll(".result-own-item").forEach((item) => item.remove());
  list.insertAdjacentHTML("beforeend", ownQuestionItems());
  if (latestReportAnalysis) latestReportQuestionPack = buildReportQuestionPack(latestReportAnalysis);
}

function removeOwnQuestion(index) {
  if (!(index >= 0)) return;
  ownReportQuestions.splice(index, 1);
  refreshOwnQuestions();
  reportResults?.querySelector("#own-question-input")?.focus();
}

document.addEventListener("submit", (event) => {
  const form = event.target.closest?.("[data-own-question]");
  if (!form) return;
  event.preventDefault();
  const input = form.querySelector("input");
  const text = input.value.replace(/\s+/g, " ").trim().slice(0, 200);
  if (!text || ownReportQuestions.includes(text) || ownReportQuestions.length >= 10) return;
  ownReportQuestions.push(text);
  input.value = "";
  refreshOwnQuestions();
  const status = reportStatus;
  if (status) status.textContent = reportLanguage === "es" ? "Pregunta añadida a su lista." : "Question added to your list.";
});

// Where this report is kept, said plainly, with the controls one step away.
function renderResultPrivacy() {
  const es = reportLanguage === "es";
  const onAccount = Boolean(latestReportId) && !latestReportId.startsWith("local-");
  const inHistory = Boolean(latestReportAnalysis) && getReportHistory().some((report) => report.id === latestReportId);
  const facts = es ? [
    onAccount ? "Este informe está guardado en su cuenta, para verlo en otros dispositivos." : "Se leyó en este dispositivo. No se subió para explicarlo.",
    inHistory ? "Está en el Historial de este dispositivo, para abrirlo otra vez." : "No está en el Historial de este dispositivo.",
    "Solo se comparte si usted envía un enlace o un PDF.",
  ] : [
    onAccount ? "This report is saved to your account, so you can see it on other devices." : "Read on this device. It was not uploaded to explain it.",
    inHistory ? "It is in History on this device, so you can open it again." : "It is not in History on this device.",
    "It is only shared if you send a link or a PDF.",
  ];
  return `
        <section class="result-privacy" aria-labelledby="result-privacy-title">
          <h4 id="result-privacy-title" tabindex="-1">${es ? "Su privacidad" : "Your privacy"}</h4>
          <ul class="result-privacy-facts">${facts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join("")}</ul>
          <div class="result-privacy-actions">
            ${inHistory ? `<button class="secondary-button compact" type="button" data-report-forget>${es ? "Quitar de este dispositivo" : "Remove from this device"}</button>` : ""}
            <a class="secondary-button compact" href="#your-data">${es ? "Todos los controles de privacidad" : "All privacy controls"}</a>
          </div>
          ${onAccount ? `<p class="result-doctor-hint">${es ? "Para borrarlo de su cuenta, use Sus datos." : "To delete it from your account, use Your data."}</p>` : ""}
          <p class="status-line" role="status" data-privacy-status></p>
        </section>`;
}

// Removes this report from History on this device only. The explanation stays on screen until the
// page is left; nothing on the account changes.
function forgetReportOnDevice(button) {
  const es = reportLanguage === "es";
  if (!latestReportId) return;
  const ok = window.confirm(es ? "¿Quitar este informe del Historial de este dispositivo?" : "Remove this report from History on this device?");
  const status = button.closest(".result-privacy")?.querySelector("[data-privacy-status]");
  if (!ok) {
    if (status) status.textContent = es ? "No se quitó nada." : "Nothing was removed.";
    return;
  }
  const reports = getReportHistory().filter((report) => report.id !== latestReportId);
  localStorage.setItem("carewiseReports", JSON.stringify(reports));
  if (localStorage.getItem("carewiseLatestReportId") === latestReportId) localStorage.removeItem("carewiseLatestReportId");
  renderReportHistory();
  renderDashboardStats();
  renderHomeDashboard();
  if (typeof renderYourDataDevice === "function") renderYourDataDevice();
  const facts = button.closest(".result-privacy")?.querySelectorAll(".result-privacy-facts li");
  if (facts?.[1]) facts[1].textContent = es ? "Se quitó del Historial de este dispositivo." : "Removed from History on this device.";
  button.remove();
  if (status) status.textContent = es ? "Se quitó del Historial de este dispositivo. La explicación sigue en pantalla hasta que salga de esta página." : "Removed from History on this device. The explanation stays on screen until you leave this page.";
}
document.addEventListener("click", (event) => {
  const button = event.target.closest?.("[data-report-forget]");
  if (button) forgetReportOnDevice(button);
});

function renderResultCards(view) {
  if (!view.cards.length) return "";
  return `
      <section class="result-cards" aria-label="${escapeHtml(view.text.attentionTitle)}">
        <h4 id="result-cards-title" tabindex="-1">${escapeHtml(view.text.attentionTitle)} <span class="section-count">${view.cards.length}</span></h4>
        <div class="result-cards-grid">${view.cards.map((card) => renderResultCard(card, view.text, view.tests.indexOf(card))).join("")}</div>
      </section>`;
}

// Information that is not a lab result (for now, a blood pressure found in the report text).
function renderOtherInfo(view) {
  if (!view.other.length) return "";
  return `
      <section class="result-cards result-other" aria-label="${escapeHtml(view.text.otherTitle)}">
        <h4>${escapeHtml(view.text.otherTitle)}</h4>
        <div class="result-cards-grid">${view.other.map((card) => renderResultCard(card, view.text)).join("")}</div>
      </section>`;
}

function renderNextSteps(view) {
  const ui = reportUiText();
  return `
      <section class="next-steps">
        <div class="section-heading-action">
          <h4>${escapeHtml(view.text.stepsTitle)}</h4>
          ${view.more.length ? `<button class="secondary-button compact" type="button" data-report-action="copy-plan">${escapeHtml(ui.copyPlan || "Copy plan")}</button>` : ""}
        </div>
        <ol class="next-steps-list">${view.steps.map((step) => `<li><strong>${escapeHtml(step.title)}</strong><span>${escapeHtml(step.body)}</span></li>`).join("")}</ol>
        <p class="next-steps-note">${escapeHtml(view.text.stepsNote)}</p>
        ${view.more.length ? `<details class="next-steps-more"><summary><span class="more-open">${escapeHtml(view.text.moreIdeas)}</span><span class="more-close">${escapeHtml(view.text.showLess)}</span></summary>${view.more.map((group) => `<h5>${escapeHtml(group.title)}</h5><ul>${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`).join("")}</details>` : ""}
      </section>`;
}

// Questions from the result cards first, then the general ones, without repeats.
// Questions that fit any report. They only fill the list when the report gives few questions of
// its own, so each report's list is about its own results.
const GENERAL_REPORT_QUESTIONS = [
  "Which of my results outside the lab's range matter most, and do any need follow-up?",
  "Which results matter most for me, and when should I repeat labs?",
  "Should I see primary care, a dietitian, or a specialist based on these results?",
];

function reportQuestions(analysis, view, language = reportLanguage) {
  const general = translateReportAnalysis(analysis, language).questions || [];
  const all = [...view.questions, ...general].filter((item, index, list) => item && list.indexOf(item) === index);
  const generic = new Set(GENERAL_REPORT_QUESTIONS.flatMap((item) => [item, translateReportText(item, language)]));
  const own = all.filter((item) => !generic.has(item));
  const fill = own.length >= 3 ? 1 : own.length ? 2 : 3;
  return [...own.slice(0, 5), ...all.filter((item) => generic.has(item)).slice(0, fill)].slice(0, 6);
}

function renderPersonalPlanSection(analysis) {
  const plan = getLatestPersonalPlan(analysis);
  if (!plan) return "";
  const ui = reportUiText();
  return `
        <section class="personal-plan${plan.urgent ? " personal-plan-urgent" : ""}">
          <div class="section-heading-action">
            <h4>${escapeHtml(plan.title)}</h4>
            <button class="secondary-button compact" type="button" data-report-action="copy-plan">${escapeHtml(ui.copyPlan || "Copy plan")}</button>
          </div>
          <div class="plan-grid">
            ${plan.sections.map((section) => `
              <article class="plan-card plan-${escapeHtml(section.key)}">
                <strong>${escapeHtml(section.title)}</strong>
                <ul>${section.items.map((item, index) => {
                  // Show a reason and source only when they change, so a group of tips reads cleanly.
                  const previous = section.items[index + 1];
                  const note = previous && previous.why === item.why && previous.source === item.source ? "" : [item.why ? `${plan.whyLabel}: ${item.why}` : "", item.source ? `${plan.sourceLabel}: ${item.source}` : ""].filter(Boolean).join(" · ");
                  return `
                  <li>${escapeHtml(item.text)}${note ? `<small>${escapeHtml(note)}</small>` : ""}</li>`;
                }).join("")}
                </ul>
              </article>`).join("")}
          </div>
        </section>`;
}

function personalPlanText(plan) {
  return [
    plan.title,
    ...plan.sections.flatMap((section) => ["", section.title.toUpperCase(), ...section.items.map((item) => `- ${item.text}${item.why ? ` (${plan.whyLabel}: ${item.why})` : ""}${item.source ? ` [${plan.sourceLabel}: ${item.source}]` : ""}`)]),
  ].join("\n");
}

async function copyPersonalPlan() {
  const plan = getLatestPersonalPlan();
  if (!plan) return;
  try {
    await navigator.clipboard.writeText(personalPlanText(plan));
    reportStatus.textContent = reportLanguage === "es" ? "Plan copiado." : "Plan copied. Paste it into notes or share it with your care team.";
  } catch {
    reportStatus.textContent = "Could not copy automatically. Select the plan text and copy it.";
  }
}

// ----- What changed since the last report (stored on this device only) -----
const SNAPSHOT_KEY = "carewiseReportSnapshots";
const CHANGE_TEXT = {
  en: { title: "What changed since your last report", since: (d) => `Compared with your report from ${d}`, improved: "improved", worse: "need attention", same: "unchanged", improving: "improving", worsening: "moving away from the range", backIn: "back in range", stillOut: "still outside the range", newOut: "now outside the range", steady: "no change", unitsDiffer: "different units, so the numbers are not compared", notCompared: "not compared" },
  es: { title: "Qué cambió desde su último informe", since: (d) => `Comparado con su informe del ${d}`, improved: "mejoraron", worse: "requieren atención", same: "sin cambios", improving: "mejorando", worsening: "alejándose del rango", backIn: "de vuelta en el rango", stillOut: "todavía fuera del rango", newOut: "ahora fuera del rango", steady: "sin cambios", unitsDiffer: "unidades distintas, así que los números no se comparan", notCompared: "no comparados" },
};

// A plain count instead of a 0-100 score: how many results sit outside the lab's range.
// The headline count and "All tests on your report" use the same rows, so they always agree.
// Blood pressure is not a lab result and is not counted.
const OUTSIDE_STATUSES = new Set(["above", "below", "critical", "outside"]);
function allTestRows(analysis) {
  if (Array.isArray(analysis.ruleRows)) return [...analysis.ruleRows, ...(analysis.panelResults || [])];
  return null;
}
function outsideRangeCount(analysis) {
  const rows = allTestRows(analysis);
  if (rows) return { outside: rows.filter((row) => OUTSIDE_STATUSES.has(row.status) && !(row.generalRange && (row.status === "above" || row.status === "below"))).length, total: rows.length };
  const markers = reportMarkers(analysis).filter((m) => !/blood pressure/i.test(m.name));
  return { outside: markers.filter((m) => m.out).length, total: markers.length };
}

function outsideRangeText(analysis, language = "en") {
  const { outside, total } = outsideRangeCount(analysis);
  if (!total) return "";
  return language === "es"
    ? `${outside} de ${total} resultados fuera del rango del laboratorio`
    : `${outside} of ${total} results outside the lab's range`;
}

function reportMarkers(analysis) {
  const markers = [];
  (analysis.labValues || []).forEach((item) => {
    const out = !/in range|better range|within|normal/i.test(item.flag || "");
    markers.push({ name: item.label, value: String(item.value), unit: item.unit || "", out, direction: /hdl|vitamin d/i.test(item.label) ? "high-good" : "low-good" });
  });
  (analysis.panelResults || []).forEach((item) => {
    if (markers.some((m) => m.name.toLowerCase() === item.name.toLowerCase())) return;
    markers.push({ name: item.name, value: String(item.valueText), unit: item.unit || "", out: item.status === "above" || item.status === "below", direction: item.status === "below" ? "high-good" : item.status === "above" ? "low-good" : "" });
  });
  return markers;
}

function readSnapshots() {
  try {
    const list = JSON.parse(localStorage.getItem(SNAPSHOT_KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// Units are compared as printed, ignoring case and spaces ("mg/dL" = "mg/dl"). Nothing is converted:
// a value in mg/dL and one in mmol/L are never put on one scale (24 Nov 2026: 126 mg/dL then
// 7.2 mmol/L glucose was called "improving", although 7.2 mmol/L is the higher value).
const unitKey = (unit) => String(unit || "").toLowerCase().replace(/\s+/g, "");
function compareMarkers(before, now) {
  const previous = new Map(before.map((m) => [m.name.toLowerCase(), m]));
  return now.flatMap((m) => {
    const old = previous.get(m.name.toLowerCase());
    if (!old) return [];
    const a = parseFloat(String(old.value).replace(/[^\d.-]/g, ""));
    const b = parseFloat(String(m.value).replace(/[^\d.-]/g, ""));
    const sameUnit = unitKey(old.unit) === unitKey(m.unit);
    let kind = "same";
    // Back in range / now outside compare each report with its own lab's range, so they stay valid.
    if (old.out && !m.out) kind = "backIn";
    else if (!old.out && m.out) kind = "newOut";
    else if (!sameUnit) kind = "unitsDiffer";
    else if (Number.isFinite(a) && Number.isFinite(b) && a !== b && m.out) {
      const lowerIsBetter = (m.direction || old.direction) !== "high-good";
      kind = (lowerIsBetter ? b < a : b > a) ? "improving" : "worsening";
    } else if (String(old.value) !== String(m.value)) kind = "steady-changed";
    return [{ name: m.name, before: old.value, beforeUnit: old.unit || "", now: m.value, unit: m.unit, kind, out: m.out }];
  });
}

// Runs once per explained report: compares with the last different report for the same
// person, then remembers this one. The sample report and the demo tour are never stored.
function computeReportChanges(analysis) {
  if (analysis._changes !== undefined) return analysis._changes;
  analysis._changes = null;
  const text = document.querySelector("#report-text")?.value || "";
  if (analysis.noData || analysis.scanOnly || document.body.classList.contains("tour-active") || /^\s*Sample lab text for FollowThrough Health demo/i.test(text)) return null;
  // A report with numbers still to confirm is neither compared nor remembered, so a misread
  // value never becomes someone's "previous result".
  if (unsureOcrKeys().length) return null;
  const markers = reportMarkers(analysis);
  if (!markers.length) return null;
  const person = normalizeReportPerson(latestReportPerson);
  const signature = markers.map((m) => `${m.name}:${m.value}`).join("|");
  const snapshots = readSnapshots();
  const mine = snapshots.filter((snap) => snap.person === person);
  const previous = [...mine].reverse().find((snap) => snap.signature !== signature);
  if (previous) {
    const rows = compareMarkers(previous.markers, markers);
    if (rows.length) analysis._changes = { since: previous.date, rows };
  }
  if (!mine.length || mine[mine.length - 1].signature !== signature) {
    snapshots.push({ person, date: new Date().toISOString().slice(0, 10), signature, markers: markers.map(({ name, value, unit, out, direction }) => ({ name, value, unit, out, direction })) });
    try {
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshots.slice(-60)));
    } catch {
      // Storage full or blocked: the comparison still shows, it just won't be remembered.
    }
  }
  return analysis._changes;
}

// "126 → 110 mg/dL" when both reports used one unit; "126 mg/dL → 7.2 mmol/L" when they did not, so
// the earlier value never borrows the newer report's unit (27 Nov 2026: the doctor summary, the PDF and
// the shared link printed "126 → 7.2 mmol/L"). The values are shown exactly as printed.
function changeValues(row, arrow = "→") {
  const before = String(row.before ?? "");
  const now = String(row.now ?? "");
  const unit = row.unit || "";
  const beforeUnit = row.beforeUnit || "";
  if (beforeUnit && unitKey(beforeUnit) !== unitKey(unit)) {
    return `${before} ${beforeUnit} ${arrow} ${now}${unit ? ` ${unit}` : ""}`;
  }
  return `${before} ${arrow} ${now}${unit ? ` ${unit}` : ""}`;
}

function changeLabel(row, t) {
  if (row.kind === "backIn") return t.backIn;
  if (row.kind === "newOut") return t.newOut;
  if (row.kind === "improving") return `${t.improving}, ${t.stillOut}`;
  if (row.kind === "worsening") return `${t.worsening}, ${t.stillOut}`;
  if (row.kind === "unitsDiffer") return t.unitsDiffer;
  return t.steady;
}

function renderReportChanges(analysis) {
  const changes = analysis._changes;
  if (!changes || !changes.rows.length) return "";
  const t = CHANGE_TEXT[reportLanguage === "es" ? "es" : "en"];
  const improved = changes.rows.filter((r) => r.kind === "backIn" || r.kind === "improving").length;
  const worse = changes.rows.filter((r) => r.kind === "newOut" || r.kind === "worsening").length;
  const notCompared = changes.rows.filter((r) => r.kind === "unitsDiffer").length;
  const same = changes.rows.length - improved - worse - notCompared;
  const arrow = (r) => (r.kind === "backIn" || r.kind === "improving" ? "▲" : r.kind === "newOut" || r.kind === "worsening" ? "▼" : "•");
  const date = new Date(`${changes.since}T12:00:00`).toLocaleDateString(reportLanguage === "es" ? "es" : undefined, { day: "numeric", month: "long", year: "numeric" });
  return `<section class="report-changes">
    <div class="report-changes-head"><h4>${escapeHtml(t.title)}</h4><span>${escapeHtml(t.since(date))}</span></div>
    <p class="report-changes-counts"><b class="rc-good">${improved} ${escapeHtml(t.improved)}</b> · <b class="rc-bad">${worse} ${escapeHtml(t.worse)}</b> · <span>${same} ${escapeHtml(t.same)}</span>${notCompared ? ` · <span>${notCompared} ${escapeHtml(t.notCompared)}</span>` : ""}</p>
    <ul>${changes.rows.map((r) => `<li class="rc-${escapeHtml(r.kind)}"><span class="rc-arrow" aria-hidden="true">${arrow(r)}</span> <b>${escapeHtml(r.name)}</b> ${escapeHtml(changeValues(r))} · ${escapeHtml(changeLabel(r, t))}</li>`).join("")}</ul>
  </section>`;
}

// "Remind me about my next labs": a calendar file made on this device, nothing sent.
function downloadLabReminder(dateText) {
  const ics = globalThis.ftReminderCalendar?.buildLab(dateText, new Date());
  if (!ics) return;
  const [year, month, day] = dateText.split("-").map(Number);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  link.download = "followthrough-next-test.ics";
  document.body.appendChild(link);
  link.click();
  link.remove();
  reportStatus.textContent = `Reminder made for ${new Date(year, month - 1, day).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}. Open the file to save it in your calendar.`;
}

// Version of the interpretation rules and wording below. Change it whenever a rule, threshold or
// explanation changes, so every output can be traced to the rules that produced it.
const EXPLANATION_RULES_VERSION = "2026-10-20.8";

// Plain-language guide per test: what it is, what a high or low result can mean, and a
// question for the doctor. Educational wording only: no diagnosis, medicine names or doses.
// Tests not listed here use the LAB_TESTS name and description and the general wording.
const TEST_GUIDE = {
  ldl: { name: "LDL (bad cholesterol)", nameEs: "LDL (colesterol malo)", what: "A type of cholesterol that can build up in your blood vessels.", whatEs: "Un tipo de colesterol que se puede acumular en los vasos sanguíneos.", high: "Higher LDL can raise your risk of heart problems over time.", highEs: "Un LDL más alto puede aumentar con el tiempo el riesgo de problemas del corazón.", askHigh: "What should my LDL goal be, and what can I do to lower it?", askHighEs: "¿Cuál debería ser mi meta de LDL y qué puedo hacer para bajarlo?" },
  totalCholesterol: { name: "Total cholesterol", nameEs: "Colesterol total", what: "The overall amount of cholesterol in your blood.", whatEs: "La cantidad total de colesterol en la sangre.", high: "High total cholesterol can raise heart risk, depending on how much is LDL and how much is HDL.", highEs: "Un colesterol total alto puede aumentar el riesgo del corazón, según cuánto sea LDL y cuánto HDL.", askHigh: "How do my LDL and HDL change what my total cholesterol means?", askHighEs: "¿Cómo cambian mi LDL y mi HDL lo que significa mi colesterol total?" },
  triglycerides: { name: "Triglycerides (blood fats)", nameEs: "Triglicéridos (grasas en la sangre)", what: "A type of fat in your blood that comes from food and extra calories.", whatEs: "Un tipo de grasa en la sangre que viene de la comida y de las calorías de más.", high: "High triglycerides can add to heart risk. Sugary food, alcohol and not fasting before the test can raise them.", highEs: "Los triglicéridos altos pueden sumar riesgo para el corazón. El azúcar, el alcohol y no estar en ayunas antes del análisis pueden subirlos.", askHigh: "Was I supposed to fast for this test, and what would help bring my triglycerides down?", askHighEs: "¿Debía estar en ayunas para este análisis y qué me ayudaría a bajar los triglicéridos?" },
  a1c: { name: "A1C (average blood sugar)", nameEs: "A1C (azúcar promedio)", what: "Shows your average blood sugar over the past two to three months.", whatEs: "Muestra su nivel promedio de azúcar en la sangre de los últimos dos o tres meses.", high: "A higher A1C means your blood sugar has been running high. 5.7% to 6.4% is called the prediabetes range; 6.5% or higher is the diabetes range, which a doctor confirms with repeat testing.", highEs: "Un A1C más alto significa que el azúcar ha estado alto. De 5.7% a 6.4% se llama rango de prediabetes; 6.5% o más es el rango de diabetes, que el médico confirma repitiendo el análisis.", askHigh: "What does my A1C mean for me, and when should I test it again?", askHighEs: "¿Qué significa mi A1C para mí y cuándo debo repetirlo?" },
  vitaminD: { name: "Vitamin D", nameEs: "Vitamina D", what: "A vitamin your body needs for healthy bones and muscles.", whatEs: "Una vitamina que el cuerpo necesita para tener huesos y músculos sanos.", low: "Your result is below this lab's range. Guidelines don't all use the same cutoff for low vitamin D, so this result alone doesn't confirm a deficiency.", lowEs: "Su resultado está por debajo del rango de este laboratorio. Las guías no usan todas el mismo límite para la vitamina D baja, así que este resultado por sí solo no confirma una deficiencia.", high: "Very high vitamin D usually comes from taking a lot of supplements.", highEs: "La vitamina D muy alta suele venir de tomar muchos suplementos.", askLow: "Is my vitamin D level a concern for me, and should I do anything about it?", askLowEs: "¿Mi nivel de vitamina D es motivo de preocupación para mí y debo hacer algo al respecto?", askHigh: "Should I change the vitamin D I take?", askHighEs: "¿Debo cambiar la vitamina D que tomo?" },
  hdl: { name: "HDL (good cholesterol)", nameEs: "HDL (colesterol bueno)", what: "The type of cholesterol that helps remove other cholesterol from your blood.", whatEs: "El tipo de colesterol que ayuda a quitar otro colesterol de la sangre.", low: "Low HDL can add to heart risk. Activity and not smoking can help raise it.", lowEs: "Un HDL bajo puede sumar riesgo para el corazón. La actividad física y no fumar pueden ayudar a subirlo.", askLow: "What would help raise my HDL?", askLowEs: "¿Qué me ayudaría a subir el HDL?" },
  nonhdl: { high: "Higher non-HDL cholesterol can raise your risk of heart problems over time.", highEs: "Un colesterol no HDL más alto puede aumentar con el tiempo el riesgo de problemas del corazón.", askHigh: "What should my cholesterol goals be?", askHighEs: "¿Cuáles deberían ser mis metas de colesterol?" },
  glucose: { high: "Blood sugar can be high after eating, with stress or illness, or with diabetes. Whether you had fasted matters.", highEs: "El azúcar puede estar alto después de comer, con estrés o enfermedad, o con diabetes. Importa si estaba en ayunas.", low: "Low blood sugar can cause shakiness, sweating or confusion.", lowEs: "El azúcar bajo puede causar temblores, sudor o confusión.", askHigh: "Was this a fasting test, and do I need an A1C or a repeat test?", askHighEs: "¿Fue un análisis en ayunas y necesito un A1C o repetir la prueba?", askLow: "What could cause my low blood sugar, and what should I do if I feel shaky?", askLowEs: "¿Qué puede causar mi azúcar bajo y qué hago si me siento tembloroso?" },
  creatinine: { high: "Higher creatinine can mean the kidneys are filtering less well. Muscle mass, hydration and some medicines also affect it.", highEs: "Una creatinina más alta puede indicar que los riñones filtran menos. La masa muscular, la hidratación y algunos medicamentos también influyen.", low: "Low creatinine is usually not a concern and can reflect lower muscle mass.", lowEs: "La creatinina baja no suele preocupar y puede reflejar menos masa muscular.", askHigh: "How are my kidneys working, and do I need a repeat test?", askHighEs: "¿Cómo funcionan mis riñones y necesito repetir el análisis?" },
  egfr: { low: "A lower eGFR means the kidneys may be filtering less well. One result is not a diagnosis; doctors look at repeat tests.", lowEs: "Un TFGe más bajo indica que los riñones podrían filtrar menos. Un solo resultado no es un diagnóstico; el médico mira análisis repetidos.", askLow: "What does my eGFR mean for my kidneys, and when should it be checked again?", askLowEs: "¿Qué significa mi TFGe para mis riñones y cuándo debo repetirlo?" },
  bun: { high: "Higher BUN can come from dehydration, a high-protein diet or the kidneys filtering less well.", highEs: "Un BUN más alto puede deberse a deshidratación, mucha proteína en la dieta o a que los riñones filtran menos.", askHigh: "Could I have been dehydrated, and do my kidney tests look okay together?", askHighEs: "¿Podría haber estado deshidratado y cómo se ven juntos mis análisis de riñón?" },
  potassium: { high: "High potassium can affect heart rhythm. It can also read high if the blood sample was handled roughly.", highEs: "El potasio alto puede afectar el ritmo del corazón. También puede salir alto si la muestra se manipuló mal.", low: "Low potassium can cause weakness or cramps and can affect heart rhythm.", lowEs: "El potasio bajo puede causar debilidad o calambres y afectar el ritmo del corazón.", askHigh: "Does my potassium need a repeat test soon, and should I change what I eat?", askHighEs: "¿Debo repetir pronto el potasio y cambiar lo que como?", askLow: "What could be lowering my potassium, and does it need a repeat test?", askLowEs: "¿Qué podría estar bajando mi potasio y debo repetir el análisis?" },
  sodium: { high: "High sodium often means the body is low on water.", highEs: "El sodio alto a menudo indica falta de agua en el cuerpo.", low: "Low sodium can come from drinking a lot of water, some medicines or other conditions, and can cause tiredness or confusion.", lowEs: "El sodio bajo puede venir de tomar mucha agua, algunos medicamentos u otras condiciones, y puede causar cansancio o confusión.", askHigh: "Could I be dehydrated?", askHighEs: "¿Podría estar deshidratado?", askLow: "What could be lowering my sodium?", askLowEs: "¿Qué podría estar bajando mi sodio?" },
  calcium: { high: "High calcium can have several causes, including the glands that control calcium.", highEs: "El calcio alto puede tener varias causas, incluidas las glándulas que lo controlan.", low: "Low calcium can come from low vitamin D or low albumin.", lowEs: "El calcio bajo puede venir de vitamina D baja o albúmina baja.", askHigh: "What could be raising my calcium, and does it need more tests?", askHighEs: "¿Qué podría estar subiendo mi calcio y necesito más análisis?", askLow: "Could my vitamin D or albumin explain my calcium?", askLowEs: "¿Podrían mi vitamina D o mi albúmina explicar mi calcio?" },
  alt: { high: "Higher ALT can mean the liver is irritated, for example from fatty liver, alcohol, some medicines or an infection.", highEs: "Un ALT más alto puede indicar que el hígado está irritado, por ejemplo por hígado graso, alcohol, algunos medicamentos o una infección.", askHigh: "What could be irritating my liver, and should this be re-checked?", askHighEs: "¿Qué podría estar irritando mi hígado y debo repetir el análisis?" },
  ast: { high: "Higher AST can come from the liver or from muscles, for example after hard exercise.", highEs: "Un AST más alto puede venir del hígado o de los músculos, por ejemplo después de mucho ejercicio.", askHigh: "Is my AST from my liver or my muscles, and should it be re-checked?", askHighEs: "¿Mi AST viene del hígado o de los músculos, y debo repetirlo?" },
  alp: { high: "Higher alkaline phosphatase can come from the liver or the bones.", highEs: "Una fosfatasa alcalina más alta puede venir del hígado o de los huesos.", askHigh: "Is this coming from my liver or my bones?", askHighEs: "¿Esto viene del hígado o de los huesos?" },
  ggt: { high: "Higher GGT can come from the liver, alcohol or some medicines.", highEs: "Un GGT más alto puede venir del hígado, del alcohol o de algunos medicamentos.", askHigh: "What could be raising my GGT?", askHighEs: "¿Qué podría estar subiendo mi GGT?" },
  bilirubin: { high: "Higher bilirubin can come from the liver, from red blood cells breaking down, or from a common harmless condition called Gilbert's.", highEs: "Una bilirrubina más alta puede venir del hígado, de la ruptura de glóbulos rojos o de una condición común e inofensiva llamada Gilbert.", askHigh: "What could explain my bilirubin?", askHighEs: "¿Qué podría explicar mi bilirrubina?" },
  albumin: { low: "Low albumin can come from not eating enough protein, liver or kidney problems, or illness.", lowEs: "La albúmina baja puede venir de comer poca proteína, problemas del hígado o del riñón, o una enfermedad.", askLow: "What could be lowering my albumin?", askLowEs: "¿Qué podría estar bajando mi albúmina?" },
  hemoglobin: { low: "Low hemoglobin is called anemia. It can cause tiredness and has many causes, such as low iron.", lowEs: "La hemoglobina baja se llama anemia. Puede causar cansancio y tiene muchas causas, como el hierro bajo.", high: "High hemoglobin can come from dehydration, smoking, living at altitude or other conditions.", highEs: "La hemoglobina alta puede venir de deshidratación, fumar, vivir en altura u otras condiciones.", askLow: "Do I have anemia, and what could be causing it?", askLowEs: "¿Tengo anemia y qué podría estar causándola?", askHigh: "What could be raising my hemoglobin?", askHighEs: "¿Qué podría estar subiendo mi hemoglobina?" },
  hematocrit: { low: "A low hematocrit usually goes with low hemoglobin (anemia).", lowEs: "Un hematocrito bajo suele ir con hemoglobina baja (anemia).", high: "A high hematocrit can come from dehydration or other conditions.", highEs: "Un hematocrito alto puede venir de deshidratación u otras condiciones.", askLow: "Do my blood count results point to anemia?", askLowEs: "¿Mis resultados del hemograma indican anemia?" },
  wbc: { high: "A high white cell count often means the body is fighting an infection or inflammation. Stress and some medicines can raise it too.", highEs: "Un recuento alto de glóbulos blancos suele indicar que el cuerpo combate una infección o inflamación. El estrés y algunos medicamentos también lo suben.", low: "A low white cell count can make it harder to fight infections. It can come from viruses, medicines or other causes.", lowEs: "Un recuento bajo de glóbulos blancos puede dificultar combatir infecciones. Puede venir de virus, medicamentos u otras causas.", askHigh: "Could I have an infection, and should this be re-checked?", askHighEs: "¿Podría tener una infección y debo repetir el análisis?", askLow: "What could be lowering my white cells, and should this be re-checked?", askLowEs: "¿Qué podría estar bajando mis glóbulos blancos y debo repetirlo?" },
  platelets: { low: "Low platelets can make you bruise or bleed more easily.", lowEs: "Las plaquetas bajas pueden hacer que le salgan moretones o sangre con más facilidad.", high: "High platelets often follow infection, inflammation or low iron.", highEs: "Las plaquetas altas suelen aparecer tras una infección, inflamación o hierro bajo.", askLow: "Do I need to watch for bleeding, and should this be re-checked?", askLowEs: "¿Debo vigilar sangrados y repetir el análisis?", askHigh: "What could be raising my platelets?", askHighEs: "¿Qué podría estar subiendo mis plaquetas?" },
  tsh: { high: "A high TSH can mean the thyroid is underactive (working too slowly).", highEs: "Una TSH alta puede indicar que la tiroides trabaja muy despacio (hipotiroidismo).", low: "A low TSH can mean the thyroid is overactive (working too fast).", lowEs: "Una TSH baja puede indicar que la tiroides trabaja muy rápido (hipertiroidismo).", askHigh: "Is my thyroid underactive, and do I need more thyroid tests?", askHighEs: "¿Mi tiroides trabaja lento y necesito más análisis de tiroides?", askLow: "Is my thyroid overactive, and do I need more thyroid tests?", askLowEs: "¿Mi tiroides trabaja rápido y necesito más análisis de tiroides?" },
  ft4: { high: "A high free T4 can mean the thyroid is making too much hormone.", highEs: "Una T4 libre alta puede indicar que la tiroides produce demasiada hormona.", low: "A low free T4 can mean the thyroid is making too little hormone.", lowEs: "Una T4 libre baja puede indicar que la tiroides produce poca hormona.", askHigh: "What do my TSH and free T4 mean together?", askHighEs: "¿Qué significan juntas mi TSH y mi T4 libre?", askLow: "What do my TSH and free T4 mean together?", askLowEs: "¿Qué significan juntas mi TSH y mi T4 libre?" },
  ferritin: { low: "Low ferritin means your iron stores are low, a common cause of tiredness and anemia.", lowEs: "La ferritina baja indica que sus reservas de hierro están bajas, una causa común de cansancio y anemia.", high: "High ferritin can come from inflammation, liver problems or too much iron.", highEs: "La ferritina alta puede venir de inflamación, problemas del hígado o exceso de hierro.", askLow: "Why might my iron be low, and do I need iron?", askLowEs: "¿Por qué podría estar bajo mi hierro y necesito hierro?", askHigh: "What could be raising my ferritin?", askHighEs: "¿Qué podría estar subiendo mi ferritina?" },
  iron: { low: "Low iron can lead to anemia and tiredness.", lowEs: "El hierro bajo puede causar anemia y cansancio.", high: "High iron can come from supplements or conditions that store too much iron.", highEs: "El hierro alto puede venir de suplementos o de condiciones que acumulan demasiado hierro.", askLow: "Why might my iron be low?", askLowEs: "¿Por qué podría estar bajo mi hierro?" },
  b12: { low: "Low vitamin B12 can cause tiredness, numbness or memory problems.", lowEs: "La vitamina B12 baja puede causar cansancio, adormecimiento o problemas de memoria.", askLow: "Do I need vitamin B12, and how should I take it?", askLowEs: "¿Necesito vitamina B12 y cómo debo tomarla?" },
  uricacid: { high: "High uric acid can lead to gout (painful joints) or kidney stones in some people.", highEs: "El ácido úrico alto puede causar gota (articulaciones dolorosas) o cálculos renales en algunas personas.", askHigh: "Am I at risk of gout, and what can lower my uric acid?", askHighEs: "¿Tengo riesgo de gota y qué puede bajar mi ácido úrico?" },
  crp: { high: "A higher CRP means there is inflammation somewhere in the body, for example from an infection or injury.", highEs: "Una PCR más alta indica inflamación en alguna parte del cuerpo, por ejemplo por una infección o una lesión.", askHigh: "What could be causing inflammation, and should this be re-checked?", askHighEs: "¿Qué podría causar la inflamación y debo repetir el análisis?" },
  esr: { high: "A higher ESR is a general sign of inflammation; it rises with age and many conditions.", highEs: "Una VSG más alta es una señal general de inflamación; sube con la edad y con muchas condiciones.", askHigh: "What could be causing inflammation?", askHighEs: "¿Qué podría causar la inflamación?" },
  inr: { high: "A higher INR means the blood takes longer to clot. It is expected for people on some blood thinners.", highEs: "Un INR más alto significa que la sangre tarda más en coagular. Es esperado en personas que toman algunos anticoagulantes.", askHigh: "Is my INR where it should be for me?", askHighEs: "¿Mi INR está donde debería estar para mí?" },
  psa: { high: "A higher PSA can come from an enlarged prostate, inflammation or, less often, prostate cancer.", highEs: "Un PSA más alto puede venir de una próstata agrandada, inflamación o, con menos frecuencia, cáncer de próstata.", askHigh: "What could be raising my PSA, and what are the next steps?", askHighEs: "¿Qué podría estar subiendo mi PSA y cuáles son los siguientes pasos?" },
  troponin: { high: "Troponin rises when the heart muscle is stressed or damaged.", highEs: "La troponina sube cuando el músculo del corazón está bajo estrés o dañado.", askHigh: "Do I need to be seen today about my troponin?", askHighEs: "¿Necesito que me vean hoy por mi troponina?" },
};

// Spanish names for the emergency-care symptoms used in the emergency message.
const SYMPTOM_NAMES_ES = { "chest pain": "dolor de pecho", "trouble breathing": "dificultad para respirar", "shortness of breath": "falta de aire", "difficulty breathing": "dificultad para respirar", "stroke": "señales de derrame cerebral", "face droop": "la cara caída de un lado", "slurred speech": "dificultad para hablar", "arm weakness": "debilidad en un brazo", "weakness on one side": "debilidad en un lado del cuerpo", "sudden numbness": "adormecimiento repentino", "paralysis": "parálisis", "suicide": "pensamientos de suicidio", "overdose": "una sobredosis", "poison": "un envenenamiento", "severe bleeding": "sangrado fuerte", "loss of consciousness": "pérdida del conocimiento", "unconscious": "pérdida del conocimiento", "cannot wake": "dificultad para despertar", "seizure": "una convulsión", "anaphylaxis": "una reacción alérgica grave", "severe allergic reaction": "una reacción alérgica grave", "swelling of the face": "hinchazón de la cara", "swelling of the tongue": "hinchazón de la lengua", "blue lips": "labios azulados", "coughing blood": "tos con sangre", "coughing up blood": "tos con sangre", "blood in vomit": "vómito con sangre", "sudden severe headache": "un dolor de cabeza repentino y muy fuerte", "carbon monoxide": "exposición a monóxido de carbono", "severe burn": "una quemadura grave", "electric shock": "una descarga eléctrica", "near drowning": "casi ahogamiento", "head injury": "un golpe en la cabeza", "neck injury": "una lesión en el cuello", "spinal injury": "una lesión en la columna", "heat stroke": "un golpe de calor", "fever and confusion": "fiebre con confusión", "rash that does not fade": "un sarpullido que no se aclara al presionar", "confusion": "confusión", "severe testicular pain": "dolor testicular fuerte", "snake bite": "una mordedura de serpiente" };

// Groups used to say which results are worth discussing, in plain words.
const TEST_GROUPS = {
  cholesterol: { en: "cholesterol", es: "colesterol", keys: ["ldl", "totalCholesterol", "triglycerides", "hdl", "nonhdl"] },
  sugar: { en: "blood sugar", es: "azúcar en la sangre", keys: ["a1c", "glucose", "urineglucose"] },
  vitd: { en: "vitamin D", es: "vitamina D", keys: ["vitaminD"] },
  kidney: { en: "kidney", es: "riñón", keys: ["creatinine", "egfr", "bun", "urineprotein"] },
  salts: { en: "blood salts and minerals", es: "sales y minerales de la sangre", keys: ["sodium", "potassium", "chloride", "co2", "calcium", "magnesium", "phosphorus"] },
  liver: { en: "liver", es: "hígado", keys: ["alt", "ast", "alp", "ggt", "bilirubin", "albumin", "protein", "globulin"] },
  blood: { en: "blood count", es: "hemograma", keys: ["wbc", "rbc", "hemoglobin", "hematocrit", "mcv", "mch", "mchc", "rdw", "platelets", "neutrophils", "lymphocytes", "monocytes", "eosinophils", "basophils"] },
  thyroid: { en: "thyroid", es: "tiroides", keys: ["tsh", "ft4", "ft3"] },
  iron: { en: "iron", es: "hierro", keys: ["ferritin", "iron", "tibc"] },
  b12: { en: "vitamin B12", es: "vitamina B12", keys: ["b12"] },
  folate: { en: "folate", es: "folato", keys: ["folate"] },
  uric: { en: "uric acid", es: "ácido úrico", keys: ["uricacid"] },
  inflammation: { en: "inflammation", es: "inflamación", keys: ["crp", "esr"] },
  clotting: { en: "blood clotting", es: "coagulación", keys: ["inr", "pt"] },
  heart: { en: "heart (troponin)", es: "corazón (troponina)", keys: ["troponin"] },
  urine: { en: "urine", es: "orina", keys: ["urineblood", "urineketones"] },
  prostate: { en: "PSA (prostate)", es: "PSA (próstata)", keys: ["psa"] },
  bp: { en: "blood pressure", es: "presión arterial", keys: ["bp"] },
};
const GROUP_OF = Object.fromEntries(Object.entries(TEST_GROUPS).flatMap(([group, { keys }]) => keys.map((key) => [key, group])));

// Units printed as powers of ten, explained in words. The original unit is still shown.
function unitHint(unit, language = "en") {
  const u = String(unit || "").toLowerCase().replace(/\s/g, "");
  const es = language === "es";
  if (/(x10\^?e?3|10\^?3|thousand|k)\/[uµμ]l|10\^?9\/l/.test(u)) return es ? "miles de células por microlitro de sangre" : "thousands of cells per microliter of blood";
  if (/(x10\^?e?6|10\^?6|million|m)\/[uµμ]l|10\^?12\/l/.test(u)) return es ? "millones de células por microlitro de sangre" : "millions of cells per microliter of blood";
  if (/lakhs?\/cumm/.test(u)) return es ? "cientos de miles por microlitro de sangre" : "hundreds of thousands per microliter of blood";
  if (/\/cumm|cells\/[uµμ]l/.test(u)) return es ? "células por microlitro de sangre" : "cells per microliter of blood";
  return "";
}

const VIEW_TEXT = {
  en: {
    summaryTitle: "Your report in plain words",
    allInLabs: "Your lab results are within the lab's ranges",
    dangerLabel: (label) => `${label} — a level labs often treat as urgent`,
    dangerMeaning: "Labs often treat a result at this level as urgent, even when it is not flagged. Contact your doctor today, or get emergency care if you feel very unwell.",
    checkDanger: (name) => `If the ${name} number is right, it is at a level labs often treat as urgent: confirm it against your report now. If it matches, or you cannot check, contact your doctor today, and get emergency care if you feel very unwell.`,
    emergencyHeadline: "Your report mentions symptoms that may need emergency care",
    emergencyBody: (terms) => `If you have ${terms} now, call 911 or your local emergency number. Do not wait for a doctor's appointment.`,
    emergencyNext: "If these symptoms are happening now, call 911 or your local emergency number.",
    stepEmergency: "Get emergency help if this is happening now",
    guideMeaning: "Your report didn't print a range for this test, so it was compared with a common general guide. Your lab's own range may differ.",
    guideSentence: (names) => `${names} had no range on your report and ${names.includes(" and ") ? "are" : "is"} outside a common guide; ask your doctor what range applies to you.`,
    count: (o, t, c = 0) => `${o} of your ${t} lab results ${o === 1 ? "is" : "are"} outside the lab's ranges${c ? `, not counting ${c === 1 ? "1 number" : `${c} numbers`} still to confirm` : ""}.`,
    discussLabs: (groups) => `Your ${groups} results deserve a conversation with your doctor.`,
    othersLabs: "The other lab results are within the lab's ranges.",
    bpMention: (value, home) => `Your report also mentions ${home ? "home blood pressure readings" : "a blood pressure reading"} around ${value}, which ${home ? "are" : "is"} worth discussing.`,
    bpMentionOk: (value, home) => `Your report also mentions ${home ? "home blood pressure readings" : "a blood pressure reading"} around ${value}.`,
    otherTitle: "Other health information found in your report",
    bpTitle: (home) => home ? "Blood pressure (home readings in your report)" : "Blood pressure (mentioned in your report)",
    bpNotLab: "Not a lab test result.",
    bpCategory: { normal: "Normal range", elevated: "Elevated range", stage1: "Stage 1 high blood pressure range", stage2: "Stage 2 high blood pressure range", severe: "Very high — get medical care now" },
    bpMeaningCat: (category) => `Readings like this fall in the American Heart Association's "${category}" category when they are repeated and measured correctly. One reading is not a diagnosis; your doctor looks at several readings over time.`,
    bpAskLog: "Should I keep a log of my blood pressure, and how do I measure it correctly at home?",
    fasting: { yes: "Taken while fasting", no: "Not a fasting test", unknown: "Your report doesn't say if this was a fasting test" },
    glucoseMeaning: { yes: "This was a fasting test, so a result above the lab's range can be an early sign of high blood sugar. A doctor confirms it with repeat tests or an A1C.", no: "This was not a fasting test, and blood sugar rises after eating, so a result above a fasting range may not mean much on its own.", unknown: "Blood sugar depends on whether you had eaten. Your report doesn't say if this was a fasting test, so this result alone doesn't show prediabetes." },
    glucoseAsk: { withA1c: "Was this a fasting test, and how does my glucose fit with my A1C?", noA1cUnknown: "Was this a fasting test, and do I need an A1C test?", noA1c: "Do I need an A1C test to look at this further?", withA1cKnown: "How do my glucose and A1C fit together?" },
    totalAskAlone: "What does my total cholesterol mean for my heart, and do I need a full cholesterol test?",
    thyroidTogether: "What do my TSH and free T4 mean together?",
    ft4Alone: "What could explain my free T4 result, and do I need other thyroid tests?",
    moreGroups: { kidney: "Kidney and potassium", cholesterol: "Cholesterol", sugar: "Blood sugar", bp: "Blood pressure", vitd: "Vitamin D", habits: "Everyday habits" },
    reminderLabel: "Did your doctor give a date for your next test? Add it to your calendar (optional).",
    reminderNeedDate: "Enter the date your doctor gave you first.",
    allIn: "Your results are within the lab's ranges",
    allInBody: (n) => `All ${n} results are inside the ranges printed on your report. Bring the report to your next regular visit.`,
    few: "A few results need attention",
    several: "Several results need attention",
    prompt: "Some results need prompt attention",
    promptBody: (names) => `Contact your doctor today about ${names}. If you feel very unwell, get emergency care.`,
    discuss: (groups) => `Your ${groups} results are worth discussing with your doctor.`,
    others: "The other results are within the lab's ranges.",
    goal: (names) => `${names} ${names.includes(" and ") ? "are" : "is"} within the lab's range but above a common health goal.`,
    noRange: (n) => `${n === 1 ? "One result has" : `${n} results have`} no range printed; ask your doctor what ${n === 1 ? "it means" : "they mean"}.`,
    noneCompared: (n) => `We read ${n} result${n === 1 ? "" : "s"}, but your report printed no ranges to compare with. Ask your doctor what they mean for you.`,
    and: "and",
    attentionTitle: "Your results to look at",
    whatIs: "What is it?", whatMeans: "What does this mean?", askDoctor: "Ask your doctor", yourResult: "Your result",
    labRange: "Lab's range", noRangePrinted: "Not printed on your report", generalGuide: "Common guide (no range on your report)",
    labels: { guideHigh: "High compared with a common guide", guideLow: "Low compared with a common guide", lowLab: "Low — below this lab's range", farHigh: "Far above the lab's range", farLow: "Far below the lab's range", check: "Check this number", high: "High", low: "Low", in: "In range", none: "No range printed", critical: "Critical", abnormal: "Flagged by the lab", goalAbove: "In range, above a common goal", goalBelow: "In range, below a common goal", pre: "High — prediabetes range", diabetes: "High — diabetes range" },
    photoNote: "These numbers were read from a photo, which can misread a decimal point. Check each one against your report before relying on this summary.",
    checkMeaning: "This number may have been misread from the photo, for example a missing decimal point. Compare it with your report and confirm it in the box above the result.",
    checkFirst: (n) => `${n === 1 ? "One number" : `${n} numbers`} from your photo may be misread. Please confirm ${n === 1 ? "it" : "them"} against the report first.`,
    goalMeaning: "It is inside your lab's range, but many guidelines suggest a different goal for some people, depending on your other health risks. Your lab's range is not the same as your personal goal.",
    criticalMeaning: "Your lab marked this result as critical. Call your doctor today, or get urgent care if you feel unwell.",
    abnormalMeaning: "Your lab flagged this result as outside its usual values.",
    genericHigh: "A result above the lab's range can have many causes. Your doctor can tell you if it matters for you.",
    genericLow: "A result below the lab's range can have many causes. Your doctor can tell you if it matters for you.",
    genericAsk: (name) => `What could explain my ${name} result, and do I need any follow-up?`,
    goalAsk: (name) => `Is my ${name} where it should be for me, given my other health risks?`,
    bpName: "Blood pressure", bpWhat: "The force of blood against the walls of your arteries.", bpRangeLabel: "Usual goal", bpRange: "below 120/80", bpMeaning: "Higher blood pressure over time can strain the heart and blood vessels. One reading is not a diagnosis.", bpAsk: "Should I check my blood pressure at home, and what should my goal be?",
    stepsTitle: "Your next 3 steps", stepsNote: "General ideas based on your results, not a prescription. Check with your doctor first.",
    stepDoctor: "Talk to your doctor", stepDoctorBody: (groups) => `Ask about your ${groups} results.`,
    stepDoctorToday: "Contact your doctor today", stepDoctorTodayBody: (names) => `Your report has a result that needs prompt attention: ${names}.`,
    stepCheckup: "Keep your regular check-ups", stepCheckupBody: "Bring this report to your next visit.",
    stepWalk: "Take a daily walk", stepWalkBody: "Try a 15–20 minute walk if it is safe for you.",
    stepHold: "Hold off on new exercise", stepHoldBody: "Wait until your doctor has looked at these results.",
    stepFood: "Make one food change",
    food: { kidney: "Before changing what you eat, ask your doctor which fruits, vegetables and beans are right for you, because your potassium or kidney result is outside the range.", drinks: "Try replacing sugary drinks with water.", oil: "Try cooking with olive oil instead of butter.", salt: "Try cutting back on salty foods like chips, canned soups and processed meat.", vitd: "Try adding a food with vitamin D, like eggs, fatty fish or fortified milk.", veg: "Try adding vegetables to one meal each day." },
    moreIdeas: "More ideas", showLess: "Show less",
    repeatTest: "Ask your doctor whether you need a repeat blood test.",
    allTestsNote: "Compared with the range printed by your lab. Ranges differ by lab, age and sex.",
  },
  es: {
    summaryTitle: "Su informe en palabras sencillas",
    allInLabs: "Sus resultados de laboratorio están dentro de los rangos del laboratorio",
    dangerLabel: (label) => `${label} — un nivel que los laboratorios suelen tratar como urgente`,
    dangerMeaning: "Los laboratorios suelen tratar un resultado a este nivel como urgente, aunque no esté marcado. Comuníquese hoy con su médico o busque atención de emergencia si se siente muy mal.",
    checkDanger: (name) => `Si el número de ${name} es correcto, está a un nivel que los laboratorios suelen tratar como urgente: compárelo ahora con su informe. Si coincide, o no puede comprobarlo, comuníquese hoy con su médico y busque atención de emergencia si se siente muy mal.`,
    emergencyHeadline: "Su informe menciona síntomas que podrían necesitar atención de emergencia",
    emergencyBody: (terms) => `Si tiene ${terms} ahora, llame al 911 o al número de emergencias local. No espere a una cita médica.`,
    emergencyNext: "Si estos síntomas están ocurriendo ahora, llame al 911 o al número de emergencias local.",
    stepEmergency: "Busque ayuda de emergencia si esto ocurre ahora",
    guideMeaning: "Su informe no trae un rango para esta prueba, así que se comparó con una guía general común. El rango de su laboratorio puede ser distinto.",
    guideSentence: (names) => `${names} no ${names.includes(" y ") ? "tienen" : "tiene"} rango en su informe y ${names.includes(" y ") ? "están" : "está"} fuera de una guía común; pregunte a su médico qué rango le corresponde.`,
    count: (o, t, c = 0) => `${o} de sus ${t} resultados de laboratorio ${o === 1 ? "está" : "están"} fuera de los rangos del laboratorio${c ? `, sin contar ${c === 1 ? "1 número" : `${c} números`} por confirmar` : ""}.`,
    discussLabs: (groups) => `Conviene hablar con su médico sobre sus resultados de ${groups}.`,
    othersLabs: "Los demás resultados de laboratorio están dentro de los rangos del laboratorio.",
    bpMention: (value, home) => `Su informe también menciona ${home ? "mediciones de presión arterial en casa" : "una presión arterial"} de alrededor de ${value}, que conviene comentar.`,
    bpMentionOk: (value, home) => `Su informe también menciona ${home ? "mediciones de presión arterial en casa" : "una presión arterial"} de alrededor de ${value}.`,
    otherTitle: "Otra información de salud en su informe",
    bpTitle: (home) => home ? "Presión arterial (mediciones en casa de su informe)" : "Presión arterial (mencionada en su informe)",
    bpNotLab: "No es un resultado de laboratorio.",
    bpCategory: { normal: "Rango normal", elevated: "Rango elevado", stage1: "Rango de presión alta en etapa 1", stage2: "Rango de presión alta en etapa 2", severe: "Muy alta: busque atención médica ahora" },
    bpMeaningCat: (category) => `Mediciones así están en la categoría "${category}" de la Asociación Americana del Corazón cuando se repiten y se toman correctamente. Una sola medición no es un diagnóstico; su médico mira varias mediciones con el tiempo.`,
    bpAskLog: "¿Debo llevar un registro de mi presión arterial y cómo la mido correctamente en casa?",
    fasting: { yes: "Tomada en ayunas", no: "No fue en ayunas", unknown: "Su informe no dice si fue en ayunas" },
    glucoseMeaning: { yes: "Fue un análisis en ayunas, así que un resultado por encima del rango puede ser una señal temprana de azúcar alto. El médico lo confirma repitiendo el análisis o con un A1C.", no: "No fue en ayunas, y el azúcar sube después de comer, así que un resultado por encima de un rango en ayunas puede no significar mucho por sí solo.", unknown: "El azúcar depende de si había comido. Su informe no dice si fue en ayunas, así que este resultado por sí solo no indica prediabetes." },
    glucoseAsk: { withA1c: "¿Fue un análisis en ayunas y cómo encaja mi glucosa con mi A1C?", noA1cUnknown: "¿Fue un análisis en ayunas y necesito un A1C?", noA1c: "¿Necesito un A1C para revisar esto mejor?", withA1cKnown: "¿Cómo encajan mi glucosa y mi A1C?" },
    totalAskAlone: "¿Qué significa mi colesterol total para mi corazón y necesito un análisis completo de colesterol?",
    thyroidTogether: "¿Qué significan juntas mi TSH y mi T4 libre?",
    ft4Alone: "¿Qué podría explicar mi resultado de T4 libre y necesito otros análisis de tiroides?",
    moreGroups: { kidney: "Riñón y potasio", cholesterol: "Colesterol", sugar: "Azúcar en la sangre", bp: "Presión arterial", vitd: "Vitamina D", habits: "Hábitos diarios" },
    reminderLabel: "¿Su médico le dio una fecha para el próximo análisis? Añádala a su calendario (opcional).",
    reminderNeedDate: "Primero escriba la fecha que le dio su médico.",
    allIn: "Sus resultados están dentro de los rangos del laboratorio",
    allInBody: (n) => `Los ${n} resultados están dentro de los rangos impresos en su informe. Lleve el informe a su próxima consulta de rutina.`,
    few: "Algunos resultados necesitan atención",
    several: "Varios resultados necesitan atención",
    prompt: "Algunos resultados necesitan atención pronto",
    promptBody: (names) => `Comuníquese hoy con su médico sobre ${names}. Si se siente muy mal, busque atención de emergencia.`,
    discuss: (groups) => `Conviene hablar con su médico sobre sus resultados de ${groups}.`,
    others: "Los demás resultados están dentro de los rangos del laboratorio.",
    goal: (names) => `${names} ${names.includes(" y ") ? "están" : "está"} dentro del rango del laboratorio, pero por encima de una meta de salud común.`,
    noRange: (n) => `${n === 1 ? "Un resultado no tiene" : `${n} resultados no tienen`} rango impreso; pregunte a su médico qué ${n === 1 ? "significa" : "significan"}.`,
    noneCompared: (n) => `Leímos ${n} resultado${n === 1 ? "" : "s"}, pero su informe no trae rangos para comparar. Pregunte a su médico qué significan para usted.`,
    and: "y",
    attentionTitle: "Sus resultados para revisar",
    whatIs: "¿Qué es?", whatMeans: "¿Qué significa?", askDoctor: "Pregunte a su médico", yourResult: "Su resultado",
    labRange: "Rango del laboratorio", noRangePrinted: "No aparece en su informe", generalGuide: "Guía común (su informe no trae rango)",
    labels: { guideHigh: "Alto según una guía común", guideLow: "Bajo según una guía común", lowLab: "Bajo — por debajo del rango de este laboratorio", farHigh: "Muy por encima del rango del laboratorio", farLow: "Muy por debajo del rango del laboratorio", check: "Revise este número", high: "Alto", low: "Bajo", in: "En rango", none: "Sin rango impreso", critical: "Crítico", abnormal: "Marcado por el laboratorio", goalAbove: "En rango, por encima de una meta común", goalBelow: "En rango, por debajo de una meta común", pre: "Alto — rango de prediabetes", diabetes: "Alto — rango de diabetes" },
    photoNote: "Estos números se leyeron de una foto, que puede confundir el punto decimal. Compare cada uno con su informe antes de confiar en este resumen.",
    checkMeaning: "Es posible que este número se haya leído mal en la foto, por ejemplo sin el punto decimal. Compárelo con su informe y confírmelo en el recuadro de arriba.",
    checkFirst: (n) => `${n === 1 ? "Un número" : `${n} números`} de su foto ${n === 1 ? "podría estar mal leído" : "podrían estar mal leídos"}. Confírme${n === 1 ? "lo" : "los"} primero con el informe.`,
    goalMeaning: "Está dentro del rango de su laboratorio, pero muchas guías sugieren otra meta para algunas personas, según sus otros riesgos de salud. El rango del laboratorio no es lo mismo que su meta personal.",
    criticalMeaning: "Su laboratorio marcó este resultado como crítico. Llame hoy a su médico o busque atención urgente si se siente mal.",
    abnormalMeaning: "Su laboratorio marcó este resultado como fuera de sus valores habituales.",
    genericHigh: "Un resultado por encima del rango puede tener muchas causas. Su médico puede decirle si es importante para usted.",
    genericLow: "Un resultado por debajo del rango puede tener muchas causas. Su médico puede decirle si es importante para usted.",
    genericAsk: (name) => `¿Qué podría explicar mi resultado de ${name} y necesito algún seguimiento?`,
    goalAsk: (name) => `¿Mi ${name} está donde debería estar para mí, según mis otros riesgos de salud?`,
    bpName: "Presión arterial", bpWhat: "La fuerza de la sangre contra las paredes de las arterias.", bpRangeLabel: "Meta habitual", bpRange: "menos de 120/80", bpMeaning: "Una presión más alta con el tiempo puede forzar el corazón y los vasos sanguíneos. Una sola medición no es un diagnóstico.", bpAsk: "¿Debo medirme la presión en casa y cuál debería ser mi meta?",
    stepsTitle: "Sus próximos 3 pasos", stepsNote: "Ideas generales según sus resultados, no una receta. Consulte primero con su médico.",
    stepDoctor: "Hable con su médico", stepDoctorBody: (groups) => `Pregunte por sus resultados de ${groups}.`,
    stepDoctorToday: "Comuníquese hoy con su médico", stepDoctorTodayBody: (names) => `Su informe tiene un resultado que necesita atención pronto: ${names}.`,
    stepCheckup: "Siga con sus chequeos de rutina", stepCheckupBody: "Lleve este informe a su próxima consulta.",
    stepWalk: "Camine todos los días", stepWalkBody: "Intente caminar de 15 a 20 minutos si es seguro para usted.",
    stepHold: "Espere antes de empezar ejercicio nuevo", stepHoldBody: "Espere a que su médico revise estos resultados.",
    stepFood: "Haga un cambio en su comida",
    food: { kidney: "Antes de cambiar lo que come, pregunte a su médico qué frutas, verduras y frijoles le convienen, porque su resultado de potasio o de riñón está fuera del rango.", drinks: "Cambie las bebidas azucaradas por agua.", oil: "Cocine con aceite de oliva en lugar de mantequilla.", salt: "Coma menos alimentos salados, como papitas, sopas enlatadas y carnes procesadas.", vitd: "Agregue un alimento con vitamina D, como huevos, pescado graso o leche fortificada.", veg: "Agregue verduras a una comida cada día." },
    moreIdeas: "Más ideas", showLess: "Mostrar menos",
    repeatTest: "Pregunte a su médico si necesita repetir el análisis de sangre.",
    allTestsNote: "Comparado con el rango impreso por su laboratorio. Los rangos cambian según el laboratorio, la edad y el sexo.",
  },
};

function listWords(items, language) {
  const and = VIEW_TEXT[language].and;
  return items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

// The one place that decides how each test row is named, labelled and explained.
// The summary, cards, "All tests", doctor brief and phone app all read from this.
function describeTestRow(row, language, a1cPercent) {
  const es = language === "es";
  const t = VIEW_TEXT[es ? "es" : "en"];
  const guide = TEST_GUIDE[row.key] || {};
  const info = labTestInfo(row.key);
  const name = (es ? guide.nameEs : guide.name) || (info ? (es ? info.es : info.name) : row.name);
  const what = (es ? guide.whatEs : guide.what) || (info ? (es ? info.whatEs : info.what) : "");
  const dir = row.status === "above" || row.status === "target_above" ? "high" : row.status === "below" || row.status === "target_below" ? "low" : "";
  let label = row.status === "above" ? t.labels.high : row.status === "below" ? t.labels.low : row.status === "within" ? t.labels.in : row.status === "critical" ? t.labels.critical : row.status === "outside" ? t.labels.abnormal : row.status === "target_above" ? t.labels.goalAbove : row.status === "target_below" ? t.labels.goalBelow : t.labels.none;
  if (row.key === "a1c" && row.status === "above" && a1cPercent !== null) label = a1cPercent >= 6.5 ? t.labels.diabetes : a1cPercent >= 5.7 ? t.labels.pre : label;
  if (row.status === "check") label = t.labels.check;
  if (row.key === "vitaminD" && row.status === "below") label = t.labels.lowLab;
  // Well beyond the lab's printed range (rule 3): say so, without claiming urgency.
  const a1cBand = row.key === "a1c" && a1cPercent !== null && a1cPercent >= 5.7;
  if (row.far && !row.danger && !row.generalRange && !a1cBand && (row.status === "above" || row.status === "below")) label = row.status === "above" ? t.labels.farHigh : t.labels.farLow;
  // No range printed: compared with a common guide, which is not the lab's own range.
  const byGuide = Boolean(row.generalRange) && (row.status === "above" || row.status === "below");
  if (byGuide) label = row.status === "above" ? t.labels.guideHigh : t.labels.guideLow;
  const goal = row.status === "target_above" || row.status === "target_below";
  const meaning = row.status === "check" ? t.checkMeaning : row.status === "critical" ? t.criticalMeaning : row.status === "outside" ? t.abnormalMeaning : goal ? t.goalMeaning
    : dir === "high" ? (es ? guide.highEs : guide.high) || t.genericHigh : dir === "low" ? (es ? guide.lowEs : guide.low) || t.genericLow : "";
  const plainName = name.replace(/\s*\(.*\)$/, "");
  const ask = row.status === "check" ? "" : goal ? t.goalAsk(plainName) : dir === "high" || row.status === "critical" ? (es ? guide.askHighEs : guide.askHigh) || t.genericAsk(plainName)
    : dir === "low" ? (es ? guide.askLowEs : guide.askLow) || t.genericAsk(plainName) : row.status === "outside" ? t.genericAsk(plainName) : "";
  // A value at a level labs often phone through as critical, whether or not the lab flagged it.
  const danger = Boolean(row.danger) && row.status !== "check";
  if (danger) label = t.dangerLabel(label);
  const shownMeaning = danger ? t.dangerMeaning : byGuide && meaning ? `${t.guideMeaning} ${meaning}` : meaning;
  const value = (row.rule ? String(row.valueText) : `${row.valueText} ${row.unit || ""}`.trim()).replace("(about ", es ? "(unos " : "(about ");
  return {
    key: row.key, name, plainName, what, label, meaning: shownMeaning, ask, value, note: "", guide: Boolean(row.generalRange),
    unit: row.rule ? "" : row.unit || "", unitHint: unitHint(row.rule ? "" : row.unit, language),
    range: row.rangeText || "", rangeLabel: row.generalRange ? t.generalGuide : t.labRange,
    status: row.status, attention: row.status !== "within" && row.status !== "unknown",
    tone: row.status === "check" ? "check" : row.status === "critical" || danger ? "critical" : byGuide ? "guide" : goal ? "goal" : row.status === "within" ? "in" : row.status === "unknown" ? "none" : "out",
  };
}

// Everything the result screen shows, built from the analysis rows only.
// American Heart Association blood pressure categories, for a reading found in the report text.
function bloodPressureCategory(systolic, diastolic) {
  if (systolic > 180 || diastolic > 120) return "severe";
  if (systolic >= 140 || diastolic >= 90) return "stage2";
  if (systolic >= 130 || diastolic >= 80) return "stage1";
  if (systolic >= 120) return "elevated";
  return "normal";
}

// Plan tips shown under "More ideas", grouped and limited so the list stays short.
const MORE_IDEA_GROUPS = [
  ["kidney", ["kidneyPotassium"]],
  ["cholesterol", ["heartFat", "heartFiber", "trigSugar", "trigAlcohol"]],
  ["sugar", ["a1cPlate", "a1cDrinks", "a1cWeight", "moveMeals"]],
  ["bp", ["bpSalt", "bpDash", "trackBp"]],
  ["vitd", ["vitdFood", "safetyVitd"]],
];
const FOOD_STEP_TIP = { drinks: "a1cDrinks", oil: "heartFat", salt: "bpSalt", vitd: "vitdFood", kidney: "kidneyPotassium" };

// Everything the result screen shows, built from the analysis rows only.
function buildReportView(analysis, language = "en", plan = null, unsure = [], fromPhoto = false) {
  const es = language === "es";
  const lang = es ? "es" : "en";
  const t = VIEW_TEXT[lang];
  const rows = allTestRows(analysis) || analysis.panelResults || [];
  const present = new Set(rows.map((row) => row.key));
  const a1cValue = (analysis.labValues || []).find((item) => item.label === "A1C");
  const a1cPercent = a1cValue ? Number(a1cValue.value) : null;
  // A number read from a photo that may be misread is shown as "check this number" until confirmed.
  const tests = rows.map((row) => describeTestRow(unsure.includes(row.key) ? { ...row, status: "check" } : row, lang, Number.isFinite(a1cPercent) ? a1cPercent : null));
  // Questions and meanings that depend on what else is on the report.
  const fasting = analysis.glucoseFasting === true ? "yes" : analysis.glucoseFasting === false ? "no" : "unknown";
  tests.forEach((item) => {
    if (item.key === "glucose") {
      item.note = t.fasting[fasting];
      if (item.status === "above" || item.status === "target_above") {
        item.meaning = t.glucoseMeaning[fasting];
        item.ask = present.has("a1c") ? (fasting === "unknown" ? t.glucoseAsk.withA1c : t.glucoseAsk.withA1cKnown) : fasting === "unknown" ? t.glucoseAsk.noA1cUnknown : t.glucoseAsk.noA1c;
      }
    }
    if (item.key === "totalCholesterol" && item.ask && !present.has("ldl") && !present.has("hdl")) item.ask = t.totalAskAlone;
    if (item.key === "tsh" && item.ask && present.has("ft4")) item.ask = t.thyroidTogether;
    if (item.key === "ft4" && item.ask) item.ask = present.has("tsh") ? t.thyroidTogether : t.ft4Alone;
  });
  const order = { check: 0, critical: 1, out: 2, guide: 3, goal: 4 };
  const cards = tests.filter((item) => item.attention && item.tone !== "none").sort((a, b) => order[a.tone] - order[b.tone]);

  // Blood pressure is not a lab result: it goes in its own section, labelled by its source.
  const bpValue = (analysis.labValues || []).find((item) => item.label === "Blood pressure");
  const [sys, dia] = String(bpValue?.value || "").split("/").map(Number);
  const bpKnown = Number.isFinite(sys) && Number.isFinite(dia);
  const bpCategory = bpKnown ? bloodPressureCategory(sys, dia) : "";
  const bpHigh = bpKnown && (bpCategory === "stage1" || bpCategory === "stage2" || bpCategory === "severe");
  const home = Boolean(analysis.bpAtHome);
  const other = bpKnown ? [{
    key: "bp", name: t.bpTitle(home), value: `${bpValue?.value} mmHg`, label: t.bpCategory[bpCategory], note: t.bpNotLab,
    what: t.bpWhat, meaning: bpCategory === "normal" ? "" : t.bpMeaningCat(t.bpCategory[bpCategory]), ask: bpHigh ? t.bpAskLog : "",
    tone: bpCategory === "severe" ? "critical" : bpHigh ? "out" : "in",
  }] : [];

  // Only results judged against the lab's own printed range count as "outside the lab's ranges".
  const outside = tests.filter((item) => (item.tone === "out" || item.tone === "critical") && !item.guide).length;
  const noRange = tests.filter((item) => item.tone === "none").length;
  const goals = tests.filter((item) => item.tone === "goal");
  const guided = tests.filter((item) => item.tone === "guide");
  const critical = tests.filter((item) => item.tone === "critical");
  const urgent = analysis.riskLevel === "urgent" || critical.length > 0 || (analysis.emergencySymptoms || []).length > 0;
  const groupNames = [...new Set(cards.filter((item) => item.tone !== "goal" && item.tone !== "check").map((item) => GROUP_OF[item.key] || item.key))]
    .map((group) => TEST_GROUPS[group]?.[lang] || cards.find((item) => item.key === group)?.plainName || group);
  const groupText = listWords(groupNames, lang);
  const criticalNames = listWords(critical.map((item) => item.plainName), lang);
  // 15 Dec 2026: an urgent result still waiting for "Check this number" is named too. Before, with only
  // such a result ("Glucose 4 50" from a photo), the step fell back to "blood pressure", which was not on the report.
  const checkNames = listWords(cards.filter((item) => item.tone === "check").map((item) => item.plainName), lang);
  const goalNames = listWords(goals.map((item) => item.plainName), lang);
  const bpSentence = bpKnown ? (bpHigh ? t.bpMention(String(bpValue?.value), home) : "") : "";

  // Numbers waiting to be confirmed are never counted as in range or outside it.
  const toCheck = tests.filter((item) => item.tone === "check").length;
  let headline = ""; const body = [];
  if (!tests.length) {
    headline = urgent ? t.prompt : bpHigh ? t.few : "";
    if (bpSentence) body.push(bpSentence);
  } else if (!outside && !goals.length && noRange + guided.length === tests.length && !guided.length) {
    headline = urgent ? t.prompt : t.few;
    body.push(t.noneCompared(tests.length));
    if (bpSentence) body.push(bpSentence);
  } else if (!urgent && !outside && !goals.length && !guided.length && !toCheck) {
    headline = t.allInLabs;
    body.push(t.allInBody(tests.length - noRange));
    if (bpSentence) body.push(bpSentence);
  } else {
    headline = urgent ? t.prompt : outside > tests.length / 2 ? t.several : t.few;
    if (critical.length) body.push(t.promptBody(criticalNames));
    body.push(t.count(outside, tests.length, toCheck));
    if (groupNames.length) body.push(t.discussLabs(groupText));
    if (goals.length) body.push(t.goal(goalNames));
    if (guided.length) body.push(t.guideSentence(listWords(guided.map((item) => item.plainName), lang)));
    if (bpSentence) body.push(bpSentence);
    if (outside + noRange + goals.length + guided.length + toCheck < tests.length) body.push(t.othersLabs);
  }
  if (noRange && noRange < tests.length) body.push(t.noRange(noRange));
  if (toCheck) body.unshift(t.checkFirst(toCheck));
  rows.filter((row) => row.danger && unsure.includes(row.key)).forEach((row) => {
    const item = tests.find((test) => test.key === row.key);
    body.unshift(t.checkDanger(item ? item.plainName : row.name));
  });
  if (fromPhoto && tests.length) body.push(t.photoNote);
  // Current emergency symptoms in the report text come first and point to emergency care.
  const symptoms = analysis.emergencySymptoms || [];
  const emergency = symptoms.length > 0;
  if (emergency) {
    headline = t.emergencyHeadline;
    body.unshift(t.emergencyBody(listWords(symptoms.map((term) => (es ? SYMPTOM_NAMES_ES[term] || term : term)), lang)));
  }

  // Three steps first; a short, grouped list of other ideas under "More ideas".
  const kidney = (analysis.panelResults || []).some((item) => (item.key === "potassium" && (item.status === "above" || item.status === "critical")) || (item.key === "creatinine" && (item.status === "above" || item.status === "critical")) || (item.key === "egfr" && (item.status === "below" || item.status === "critical")));
  const has = (key, statuses) => tests.some((item) => item.key === key && statuses.includes(item.status));
  const foodKey = kidney ? "kidney"
    : has("triglycerides", ["above", "target_above"]) || has("a1c", ["above", "target_above"]) || has("glucose", ["above"]) ? "drinks"
    : has("ldl", ["above", "target_above"]) || has("totalCholesterol", ["above", "target_above"]) ? "oil"
    : bpHigh ? "salt"
    : has("vitaminD", ["below", "target_below"]) ? "vitd" : "veg";
  const discussText = [...(groupNames.length ? groupNames : goals.map((item) => item.plainName)), ...(bpHigh ? [TEST_GROUPS.bp[lang]] : [])];
  const steps = [
    emergency ? { title: t.stepEmergency, body: t.emergencyNext } : urgent ? { title: t.stepDoctorToday, body: t.stepDoctorTodayBody(criticalNames || groupText || checkNames || TEST_GROUPS.bp[lang]) }
      : discussText.length ? { title: t.stepDoctor, body: t.stepDoctorBody(listWords(discussText, lang)) }
      : { title: t.stepCheckup, body: t.stepCheckupBody },
    urgent ? { title: t.stepHold, body: t.stepHoldBody } : { title: t.stepWalk, body: t.stepWalkBody },
    { title: t.stepFood, body: t.food[foodKey] },
  ];
  const planText = PLAN_TEXT[lang] || PLAN_TEXT.en;
  const inPlan = new Set(plan ? plan.sections.flatMap((section) => section.items.map((item) => item.text)) : []);
  const more = [];
  let count = 0;
  MORE_IDEA_GROUPS.forEach(([group, keys]) => {
    const items = keys.filter((key) => key !== FOOD_STEP_TIP[foodKey] && inPlan.has(planText[key])).map((key) => planText[key]).slice(0, 2);
    const room = Math.max(0, 6 - count);
    if (items.length && room) { more.push({ title: t.moreGroups[group], items: items.slice(0, room) }); count += Math.min(items.length, room); }
  });
  if (plan) more.push({ title: t.moreGroups.habits, items: [planText.safetyAsk, cards.length ? t.repeatTest : planText.move150].filter((text) => text && (text === t.repeatTest || inPlan.has(text))) });

  const questions = [...new Set([...cards, ...other].map((item) => item.ask).filter(Boolean))];
  return {
    title: t.summaryTitle, headline, body, urgent,
    count: tests.length ? t.count(outside, tests.length) : "",
    outside, total: tests.length, cards, other, tests, steps, more: more.filter((group) => group.items.length), questions, text: t,
    rulesVersion: EXPLANATION_RULES_VERSION,
    emergency, urgentReasons: analysis.urgentReasons || [],
  };
}

function renderLocalReportAnalysis(analysis) {
  if (!reportResults) return;
  latestReportQuestionPack = buildReportQuestionPack(analysis);
  latestReportSummaryPack = buildReportSummaryPack(analysis);
  latestReportAnalysis = analysis;
  computeReportChanges(analysis);
  const view = translateReportAnalysis(analysis);
  const ui = reportUiText();
  const riskLabel = analysis.noData
    ? "No results found"
    : analysis.riskLevel === "urgent"
    ? "Urgent review"
    : analysis.riskLevel === "needs_review"
      ? "Clinician review"
      : analysis.riskLevel === "attention"
        ? "Needs attention"
        : "Routine follow-up";
  const riskLabelText = translateReportText(riskLabel);

  // Safety switch: the team can pause explanations from the server if a problem is found.
  if (typeof backendFeatures === "object" && backendFeatures && backendFeatures.report_explanations === false) {
    reportResults.innerHTML = `<article class="saved-plan-row v1-result-card"><div class="report-summary report-summary-attention"><h3>${escapeHtml(reportLanguage === "es" ? "Las explicaciones están en pausa" : "Explanations are paused")}</h3><p>${escapeHtml(reportLanguage === "es" ? "Pausamos las explicaciones mientras revisamos un problema. Su informe sigue en el cuadro de texto. Hable con su médico sobre sus resultados." : "We have paused explanations while we check a problem. Your report text is still in the box above. Please talk to your doctor about your results.")}</p></div></article>`;
    return;
  }
  const plan = analysis.noData || analysis.scanOnly ? null : getLatestPersonalPlan(analysis);
  const reportView = buildReportView(analysis, reportLanguage, plan, unsureOcrKeys(), reportFromPhoto);
  latestResultView = reportView;
  if (ownQuestionsReportId !== analysis.id) {
    ownReportQuestions = [];
    ownQuestionsReportId = analysis.id;
  }
  const questions = reportQuestions(analysis, reportView);
  const showFindings = !reportView.tests.length && !reportView.cards.length && !analysis.scanOnly;
  stopListening();
  reportResults.innerHTML = `
    <article class="saved-plan-row v1-result-card">
      <div class="result-hero">
        <div>
          <span>${escapeHtml(ui.eyebrow)}</span>
          <div class="section-heading-action">
            <strong id="result-ready-title" role="heading" aria-level="3" tabindex="-1">${escapeHtml(ui.title)}</strong>
            <label class="result-language"><span class="visually-hidden">${reportLanguage === "es" ? "Idioma del informe" : "Report language"}</span>
            <select data-report-language aria-label="${reportLanguage === "es" ? "Idioma del informe" : "Report language"}">${Object.entries(REPORT_LANGUAGES).map(([code, name]) => `<option value="${code}"${code === reportLanguage ? " selected" : ""}>${escapeHtml(name)}</option>`).join("")}</select>
            </label>
            ${canListen() && !analysis.noData ? `<button class="secondary-button compact result-listen" type="button" data-report-action="listen" data-listen-label="${escapeHtml(ui.listen)}" data-stop-label="${escapeHtml(ui.stopListening)}" aria-pressed="false">${escapeHtml(ui.listen)}</button>` : ""}
          </div>
          ${ui.draftNotice ? `<p class="status-line" role="note">${escapeHtml(ui.draftNotice)}</p>` : ""}
        </div>
        ${analysis.scanOnly || analysis.noData ? `<div class="result-score"><strong>${escapeHtml(analysis.noData ? "—" : SCAN_TEXT[reportLanguage === "es" ? "es" : "en"].scoreLabel)}</strong><small>${escapeHtml(riskLabelText)}</small></div>` : ""}
      </div>
      ${renderUnreadFlagged(analysis)}
      ${(() => {
        // One clear line on when to contact the doctor: inside the summary when there is one.
        const nextStep = analysis.noData ? "" : reportView.emergency ? reportView.text.emergencyNext : analysis.riskLevel === "urgent" ? ui.nextUrgent : analysis.riskLevel === "needs_review" ? ui.nextReview : analysis.riskLevel === "attention" ? ui.nextAttention : ui.nextRoutine;
        const summary = analysis.noData || analysis.scanOnly ? "" : renderReportSummary(reportView, nextStep);
        return summary || (nextStep ? `<p class="result-next result-next-${escapeHtml(analysis.riskLevel)}">${escapeHtml(nextStep)}</p>` : "");
      })()}
      ${analysis.noData ? "" : renderCheckNumbers(reportView)}
      ${renderReportChanges(analysis)}
      ${analysis.noData || analysis.scanOnly ? "" : renderResultTools(reportView)}
      <div class="result-sections">
        ${analysis.noData || analysis.scanOnly ? "" : renderResultCards(reportView)}
        ${analysis.noData || analysis.scanOnly ? "" : renderOtherInfo(reportView)}
        ${showFindings ? `
        <section>
          <h4>${escapeHtml(ui.keyFindings)}</h4>
          <ul>${view.findings.map((item) => `<li><strong>${escapeHtml(item.label)}</strong><span>${escapeHtml(item.level)}. ${escapeHtml(item.detail)}</span></li>`).join("")}</ul>
        </section>` : ""}
        ${renderScanSection(analysis)}
        ${analysis.noData ? "" : `
        <section class="result-doctor" aria-labelledby="result-doctor-title">
          <h4 id="result-doctor-title">${escapeHtml(ui.questions)}</h4>
          <ol class="result-doctor-questions">${questions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}${ownQuestionItems()}</ol>
          ${renderOwnQuestionForm()}
          <div class="result-doctor-actions">
            <button class="primary-button" type="button" data-report-action="doctor-brief">${escapeHtml(ui.doctorBrief)}</button>
            <button class="secondary-button compact" type="button" data-report-action="copy-questions">${escapeHtml(ui.copyQuestions)}</button>
          </div>
          <p class="result-doctor-hint">${reportLanguage === "es" ? "Una página con sus resultados y estas preguntas, para imprimir o guardar como PDF." : "One page with your results and these questions, to print or save as a PDF."}</p>
        </section>`}
        ${plan ? renderNextSteps(reportView) : ""}
        ${analysis.noData ? "" : `
        <section class="result-source" aria-labelledby="result-source-title">
          <h4 id="result-source-title">${reportLanguage === "es" ? "Su informe original" : "Your original report"}</h4>
          ${renderResultMore(renderLabPanelSection(analysis, reportView), LAB_PANEL_TEXT[reportLanguage === "es" ? "es" : "en"].title, reportView.tests.length ? ui.allTests(reportView.tests.length, reportView.outside) : "")}
          ${view.labValues?.length ? renderResultMore(`
          <div class="detected-values-grid">
            ${view.labValues.map((item) => `
              <article>
                <strong>${escapeHtml(item.label)}</strong>
                <span>${escapeHtml(String(item.value))} ${escapeHtml(item.unit)}</span>
              </article>
            `).join("")}
          </div>`, ui.detectedValues, "") : ""}
        </section>
        <section class="result-save" aria-labelledby="result-save-title">
          <h4 id="result-save-title">${reportLanguage === "es" ? "Guardar o compartir" : "Save or share"}</h4>
          <div class="result-save-actions">
            <button class="secondary-button compact" type="button" data-report-action="packet-pdf">${escapeHtml(ui.packetPdf)}</button>
            <button class="secondary-button compact" type="button" data-report-action="share-doctor">${escapeHtml(ui.shareDoctor)}</button>
            ${view.labValues?.length ? `<button class="secondary-button compact" type="button" data-report-action="save-detected-values">${escapeHtml(ui.saveToTrends)}</button>` : ""}
            ${navigator.share ? `<button class="secondary-button compact" type="button" data-report-action="share-summary">${escapeHtml(ui.shareSummary)}</button>` : `<button class="secondary-button compact" type="button" data-report-action="copy-summary">${escapeHtml(ui.copySummary)}</button>`}
          </div>
          ${view.labValues?.length ? `<label class="trend-date" for="trend-date">${reportLanguage === "es" ? "Fecha del análisis (de su informe), para el registro de análisis" : "Date of the test (from your report), for the lab tracker"}<input id="trend-date" type="date" data-trend-date value="${escapeHtml(reportTestDate(getLocalReportText()))}" max="${new Date().toISOString().slice(0, 10)}" /></label>` : ""}
          ${renderResultMore(`<div class="lab-reminder"><label for="lab-reminder-date">${escapeHtml(reportView.text.reminderLabel)}</label><input id="lab-reminder-date" type="date" data-lab-reminder min="${new Date().toISOString().slice(0, 10)}" /><button class="secondary-button compact" type="button" data-report-action="lab-reminder">${reportLanguage === "es" ? "Añadir al calendario" : "Add to calendar"}</button></div>`, reportLanguage === "es" ? "Añadir la próxima prueba al calendario" : "Add your next test to your calendar", "")}
        </section>
        ${renderResultPrivacy()}`}
      </div>
      <div class="safety-note"><strong>${escapeHtml(ui.safetyTitle)}</strong><span>${escapeHtml(ui.safetyText)}</span></div>
      ${analysis.noData ? "" : renderFeedbackBox(ui)}
    </article>
  `;

  document.querySelector(".report-panel")?.classList.add("has-result");
  syncWhoseChips();
  const scoreCard = document.querySelector(".health-score-card strong");
  if (scoreCard) scoreCard.textContent = outsideRangeText(analysis);
  const dashboardCards = document.querySelectorAll(".v1-report-dashboard article");
  if (dashboardCards[1]) dashboardCards[1].querySelector("strong").textContent = analysis.riskAreas.heart;
  if (dashboardCards[2]) dashboardCards[2].querySelector("strong").textContent = analysis.riskAreas.diabetes;
  if (dashboardCards[3]) dashboardCards[3].querySelector("strong").textContent = analysis.riskAreas.vitamins;
}

function buildBackendReportDisplayAnalysis(response, reportText) {
  if (reportText?.trim()) {
    const localAnalysis = analyzeReportTextLocally(reportText);
    return {
      ...localAnalysis,
      id: response.id || localAnalysis.id,
      riskLevel: response.risk_level === "emergency" ? "urgent" : localAnalysis.riskLevel,
      // The server's next steps are the same for every report: the report's own suggestions come
      // first, and only an emergency step goes ahead of them.
      suggestions: [
        ...(response.risk_level === "emergency" ? response.recommendations?.next_steps || [] : []),
        ...localAnalysis.suggestions,
        ...(response.recommendations?.next_steps || []),
      ].filter(Boolean).filter((item, index, list) => list.indexOf(item) === index).slice(0, 5),
    };
  }

  return {
    id: response.id || `backend-analysis-${Date.now()}`,
    score: 68,
    riskLevel: "needs_review",
    findings: [
      {
        label: "Readable report text",
        level: "Needed",
        detail: response.summary?.message || "FollowThrough Health stored the report but needs readable values before explaining it.",
      },
    ],
    suggestions: response.recommendations?.next_steps || [
      "Type or paste your lab results first, or press Try sample report.",
      "Ask a licensed professional to review the original report.",
    ],
    questions: [
      "Which values from my original report should I focus on first?",
      "Should any lab values be repeated or reviewed with more health history?",
      "Would primary care, a dietitian, pharmacist, or specialist be the right next step?",
    ],
    riskAreas: {
      heart: "Needs readable values",
      diabetes: "Needs readable values",
      vitamins: "Needs readable values",
    },
  };
}

// A one-page, printable summary a patient can hand to their clinician.
// Where the report text came from, for the brief's source line. Never guesses a lab name.
function briefSourceText() {
  const name = (document.querySelector("#report-name")?.value || "").trim();
  const how = reportFromPhoto ? "read from a photo on the patient's device" : /\.pdf$/i.test(name) ? "read from a PDF on the patient's device" : "report text entered by the patient";
  return name && !/^sample|^maria-/i.test(name) ? `${how} (file: ${name})` : how;
}

function buildDoctorBriefHtml(analysis, person = "Me") {
  const today = new Date().toLocaleDateString();
  const rows = (analysis.labValues || []).map((item) => `
    <tr><td>${escapeHtml(item.label)}</td><td>${escapeHtml(String(item.value))} ${escapeHtml(item.unit)}</td><td>${escapeHtml(item.flag)}</td></tr>`).join("");
  const view = buildReportView(analysis, "en");
  const findings = analysis.findings.map((item) => `<li><b>${escapeHtml(item.label)}:</b> ${escapeHtml(item.level)}. ${escapeHtml(item.detail)}</li>`).join("");
  const own = ownQuestionsReportId === analysis.id ? ownReportQuestions : [];
  const questions = [...reportQuestions(analysis, view, "en"), ...own].map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>FollowThrough Health doctor brief</title>
<style>
  body { font-family: "Helvetica Neue", Arial, sans-serif; color: #292929; background: #fffdf8; max-width: 760px; margin: 32px auto; padding: 0 20px; line-height: 1.5; }
  header { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; border-bottom: 1px solid #b85c38; padding-bottom: 10px; }
  h1 { font-family: "Newsreader", Georgia, "Times New Roman", serif; font-weight: 400; font-size: 26px; line-height: 1.15; margin: 0; }
  h2 { font-family: "Newsreader", Georgia, "Times New Roman", serif; font-weight: 400; font-size: 19px; margin: 26px 0 8px; color: #292929; }
  header span { font-size: 13px; color: #66625c; white-space: nowrap; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; } td, th { border-bottom: 1px solid #e6ddce; padding: 8px 10px; text-align: left; vertical-align: top; }
  th { background: #f3ede2; font-weight: 600; font-size: 13px; color: #4a4743; } ul, ol { margin: 0; padding-left: 20px; font-size: 14px; } li { margin: 3px 0; }
  .note { margin-top: 26px; font-size: 12px; color: #4a4743; border-top: 1px solid #e6ddce; padding-top: 10px; }
  .notes-box { border: 1px solid #e6ddce; border-radius: 6px; min-height: 80px; margin-top: 6px; }
  .verify { margin: 0 0 16px; padding: 10px 12px; border: 1.5px solid #a14e2e; border-radius: 8px; background: #f4e4d8; font-weight: bold; font-size: 14px; }
  .source { font-size: 13px; color: #4a4743; margin: 10px 0 0; }
  button { margin-top: 18px; padding: 10px 20px; background: #a14e2e; color: #fff; border: 0; border-radius: 999px; font-size: 14px; font-weight: 600; cursor: pointer; }
  @media print { button { display: none; } body { margin: 0 auto; } }
</style></head><body>
<p class="verify">Patient-generated educational summary. Verify against the original laboratory report.</p>
<header><h1>${person === "Me" ? "Patient lab summary for clinician review" : `Lab summary for clinician review: ${escapeHtml(person)}`}</h1><span>Prepared ${escapeHtml(today)}</span></header>
<p class="source">Source: ${escapeHtml(briefSourceText())}. Bring or attach the original report; this summary does not replace it.</p>
<p>${person === "Me" ? "Prepared by the patient with FollowThrough Health from their own report text." : `Prepared by a family caregiver for ${escapeHtml(person)} with FollowThrough Health from the report text.`}${analysis.scanOnly || analysis.noData || !outsideRangeCount(analysis).total ? "" : ` ${escapeHtml(outsideRangeText(analysis))}.`}</p>
${view.headline ? `<h2>Summary</h2><p><b>${escapeHtml(view.headline)}.</b> ${escapeHtml(view.body.join(" "))}</p>` : ""}
${view.tests.length ? `<h2>Tests on the report (compared with the lab's printed range)</h2><table><tr><th>Test</th><th>Result</th><th>Lab range</th><th>Status</th></tr>${view.tests.map((item) => `<tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.value)}</td><td>${escapeHtml(item.range || "not printed")}</td><td>${escapeHtml(item.label)}</td></tr>`).join("")}</table>` : rows ? `<h2>Values detected in the report</h2><table><tr><th>Test</th><th>Value</th><th>FollowThrough Health note</th></tr>${rows}</table>` : ""}
${analysis.scan ? `<h2>Imaging report (${escapeHtml(analysis.scan.en.modality || "imaging")}), explained from the radiologist's text only</h2>${analysis.scan.en.followUps.length ? `<p>Lines the patient would like to discuss:</p><ul>${analysis.scan.en.followUps.map((item) => `<li>“${escapeHtml(item.sentence)}”</li>`).join("")}</ul>` : "<p>No follow-up lines were flagged in the report text.</p>"}` : ""}
${view.tests.length ? "" : `<h2>Discussion points</h2><ul>${findings}</ul>`}
${analysis._changes?.rows?.length ? `<h2>Changes since the previous report (${escapeHtml(analysis._changes.since)})</h2><ul>${analysis._changes.rows.map((r) => `<li>${escapeHtml(r.name)}: ${escapeHtml(changeValues(r))} (${escapeHtml(changeLabel(r, CHANGE_TEXT.en))})</li>`).join("")}</ul>` : ""}
${ocrReviewed.length ? `<h2>Numbers read from a photo and checked by the patient</h2><ul>${ocrReviewed.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
${buildHealthHistoryBriefSection(person)}
<h2>Patient questions</h2><ol>${questions}</ol>
<h2>Clinician notes</h2><div class="notes-box"></div>
<p class="note">Educational summary only, not a diagnosis. Values were read automatically from the report; please confirm them against the original report. Explanation rules version ${escapeHtml(view.rulesVersion)}.</p>
<button type="button" data-brief-print>Print or save as PDF</button>
</body></html>`;
}

// A real PDF of the share packet (labs, summary, top 3 questions), built on the device: no
// library, no upload, nothing extra loaded. Text-only PDF with the standard Helvetica fonts.
const PDF_HELVETICA_WIDTHS = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const PDF_WINANSI_EXTRA = { "€": 0x80, "…": 0x85, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97 };
const PDF_ASCII_FALLBACK = { "→": "->", "←": "<-", "≥": ">=", "≤": "<=", "×": "x", "·": "-", "−": "-", " ": " " };

function pdfTextWidth(text, size, bold) {
  let units = 0;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    units += code >= 32 && code <= 126 ? PDF_HELVETICA_WIDTHS[code - 32] : 556;
  }
  return (units * size * (bold ? 1.07 : 1)) / 1000;
}

function pdfSafeText(text) {
  let out = "";
  for (const ch of String(text ?? "").normalize("NFC")) {
    if (PDF_ASCII_FALLBACK[ch]) out += PDF_ASCII_FALLBACK[ch];
    else if (PDF_WINANSI_EXTRA[ch] || (ch.charCodeAt(0) >= 32 && ch.charCodeAt(0) <= 255)) out += ch;
    else if (ch === "\n" || ch === "\t") out += " ";
    else out += "?";
  }
  return out;
}

function pdfString(text) {
  let out = "(";
  for (const ch of text) {
    const code = PDF_WINANSI_EXTRA[ch] || ch.charCodeAt(0);
    if (ch === "(" || ch === ")" || ch === "\\") out += `\\${ch}`;
    else if (code > 126 || code < 32) out += `\\${code.toString(8).padStart(3, "0")}`;
    else out += ch;
  }
  return `${out})`;
}

function pdfWrap(text, size, width, bold) {
  const lines = [];
  let line = "";
  for (const word of pdfSafeText(text).split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && pdfTextWidth(next, size, bold) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function buildPdfDocument(blocks) {
  const pageW = 612;
  const pageH = 792;
  const margin = 54;
  const width = pageW - margin * 2;
  const pages = [];
  let ops = [];
  let y = pageH - margin;
  const newPage = () => { if (ops.length) pages.push(ops.join("\n")); ops = []; y = pageH - margin; };
  const ensure = (h) => { if (y - h < margin + 24) newPage(); };
  const text = (x, str, size, bold, gray = false) => {
    ops.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${gray ? "0.25 0.33 0.31" : "0.08 0.19 0.17"} rg ${x.toFixed(1)} ${y.toFixed(1)} Td ${pdfString(str)} Tj ET`);
  };
  const rule = (thick = 0.6) => { ops.push(`${thick} w 0.06 0.46 0.43 RG ${margin} ${y.toFixed(1)} m ${pageW - margin} ${y.toFixed(1)} l S`); };
  for (const block of blocks) {
    if (block.type === "title") {
      const lines = pdfWrap(block.text, 18, width, true);
      ensure(lines.length * 22 + 18);
      lines.forEach((line, i) => { if (i) y -= 22; text(margin, line, 18, true); });
      y -= 10; rule(2); y -= 16;
    } else if (block.type === "heading") {
      ensure(36);
      y -= 6; text(margin, pdfSafeText(block.text), 12.5, true); y -= 16;
    } else if (block.type === "para" || block.type === "note") {
      const size = block.type === "note" ? 9 : 10.5;
      for (const line of pdfWrap(block.text, size, width - (block.indent || 0), block.bold)) {
        ensure(size + 4);
        text(margin + (block.indent || 0), line, size, block.bold, block.type === "note");
        y -= size + 4;
      }
      y -= 4;
    } else if (block.type === "table") {
      const cols = block.columns;
      const sizes = 9.5;
      const drawRow = (cells, bold) => {
        const wrapped = cells.map((cell, i) => pdfWrap(cell, sizes, cols[i] - 6, bold));
        const h = Math.max(...wrapped.map((w) => w.length)) * (sizes + 3) + 4;
        ensure(h);
        wrapped.forEach((lines, i) => {
          const x = margin + cols.slice(0, i).reduce((a, b) => a + b, 0);
          const top = y;
          lines.forEach((line, j) => { y = top - j * (sizes + 3); text(x, line, sizes, bold); });
          y = top;
        });
        y -= h;
        ops.push(`0.4 w 0.84 0.9 0.88 RG ${margin} ${(y + sizes - 1).toFixed(1)} m ${pageW - margin} ${(y + sizes - 1).toFixed(1)} l S`);
      };
      drawRow(block.header, true);
      block.rows.forEach((row) => drawRow(row, false));
      y -= 6;
    } else if (block.type === "list") {
      block.items.forEach((item, index) => {
        const lines = pdfWrap(item, 10.5, width - 18, false);
        lines.forEach((line, j) => {
          ensure(15);
          if (j === 0) text(margin, `${block.ordered ? `${index + 1}.` : "-"}`, 10.5, false);
          text(margin + 18, line, 10.5, false);
          y -= 14.5;
        });
      });
      y -= 4;
    }
  }
  newPage();
  // Footer with page numbers on every page.
  const total = pages.length;
  const pageStreams = pages.map((content, i) => `${content}\nBT /F1 8 Tf 0.25 0.33 0.31 rg ${margin} 30 Td ${pdfString(`FollowThrough Health share packet - page ${i + 1} of ${total} - educational summary, not a diagnosis`)} Tj ET`);
  const objects = [];
  const add = (body) => { objects.push(body); return objects.length; };
  const catalog = add(null);
  const pagesObj = add(null);
  const f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const kids = [];
  for (const stream of pageStreams) {
    const bytes = new TextEncoder().encode(stream).length;
    const content = add(`<< /Length ${bytes} >>\nstream\n${stream}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${content} 0 R >>`));
  }
  objects[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  objects[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;
  const info = add(`<< /Title ${pdfString("FollowThrough Health share packet")} /Producer ${pdfString("FollowThrough Health")} >>`);
  // Content streams are ASCII only (non-ASCII is octal-escaped), so string length equals byte length.
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${body}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}

function buildSharePacketPdf(analysis, person = "Me") {
  const view = buildReportView(analysis, "en");
  const questions = reportQuestions(analysis, view, "en").slice(0, 3);
  const blocks = [
    { type: "title", text: person === "Me" ? "Lab summary for clinician review" : `Lab summary for clinician review: ${person}` },
    { type: "para", bold: true, text: "Patient-generated educational summary. Verify every value against the original laboratory report." },
    { type: "note", text: `Prepared ${new Date().toLocaleDateString()}. Source: ${briefSourceText()}. Explanation rules version ${view.rulesVersion}.` },
  ];
  if (view.headline) {
    blocks.push({ type: "heading", text: "Summary" }, { type: "para", text: `${view.headline}. ${view.body.join(" ")}` });
  }
  if (view.tests.length) {
    blocks.push({ type: "heading", text: "Tests on the report (compared with the lab's printed range)" });
    blocks.push({ type: "table", columns: [170, 110, 110, 114], header: ["Test", "Result", "Lab range", "Status"], rows: view.tests.map((t) => [t.name, t.value, t.range || "not printed", t.label]) });
  } else if ((analysis.labValues || []).length) {
    blocks.push({ type: "heading", text: "Values found in the report" });
    blocks.push({ type: "table", columns: [200, 150, 154], header: ["Test", "Value", "Note"], rows: analysis.labValues.map((v) => [v.label, `${v.value} ${v.unit}`.trim(), v.flag]) });
  }
  if (analysis.scan) {
    blocks.push({ type: "heading", text: `Imaging report (${analysis.scan.en.modality || "imaging"}), from the radiologist's text only` });
    blocks.push(analysis.scan.en.followUps.length
      ? { type: "list", items: analysis.scan.en.followUps.map((f) => `"${f.sentence}"`) }
      : { type: "para", text: "No follow-up lines were flagged in the report text." });
  }
  if (analysis._changes?.rows?.length) {
    blocks.push({ type: "heading", text: `Changes since the previous report (${analysis._changes.since})` });
    blocks.push({ type: "list", items: analysis._changes.rows.map((r) => `${r.name}: ${changeValues(r, "->")} (${changeLabel(r, CHANGE_TEXT.en)})`) });
  }
  if (ocrReviewed.length) {
    blocks.push({ type: "heading", text: "Numbers read from a photo and checked by the patient" }, { type: "list", items: ocrReviewed });
  }
  blocks.push({ type: "heading", text: "Top questions for the visit" });
  blocks.push(questions.length ? { type: "list", ordered: true, items: questions } : { type: "para", text: "None prepared." });
  blocks.push({ type: "note", text: "Educational summary only, not a diagnosis or treatment advice. Values were read automatically from the report; please confirm them against the original report." });
  return buildPdfDocument(blocks);
}

async function downloadSharePacketPdf() {
  trackReportUsage("share_packet_pdf");
  if (!latestReportAnalysis) {
    reportStatus.textContent = "Analyze a report first, then save the PDF.";
    return;
  }
  const bytes = buildSharePacketPdf(latestReportAnalysis, latestReportPerson);
  const stamp = new Date().toISOString().slice(0, 10);
  const name = `followthrough-lab-summary-${stamp}.pdf`;
  const file = typeof File === "function" ? new File([bytes], name, { type: "application/pdf" }) : null;
  // On phones, the share sheet lets the person email it to their doctor in one tap.
  if (file && navigator.canShare?.({ files: [file] }) && matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share({ files: [file], title: "Lab summary for my doctor" });
      reportStatus.textContent = "PDF ready. Choose Mail or another app to send it to your doctor.";
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  reportStatus.textContent = `Saved ${name}. Attach it to an email or bring it to the visit, with the original report.`;
}

// The doctor brief opens in a dialog on this page, not a new tab: phone browsers can block a tab opened
// this way, and the content is the same either way. The brief is shown in a same-origin frame so its own
// print styles apply; printing prints only the frame, and a print rule on this page covers browsers
// that print the whole page instead.
function briefDialogElements() {
  let dialog = document.querySelector("#doctor-brief-dialog");
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = "doctor-brief-dialog";
    dialog.className = "brief-dialog";
    dialog.setAttribute("aria-labelledby", "doctor-brief-dialog-title");
    dialog.innerHTML = `
      <div class="brief-dialog-bar">
        <h2 id="doctor-brief-dialog-title" tabindex="-1"></h2>
        <div class="brief-dialog-actions">
          <button type="button" class="brief-dialog-print" data-brief-dialog-print></button>
          <button type="button" class="brief-dialog-close" data-brief-dialog-close></button>
        </div>
      </div>
      <iframe class="brief-dialog-frame" title=""></iframe>`;
    document.body.appendChild(dialog);
    dialog.querySelector("[data-brief-dialog-close]").addEventListener("click", () => dialog.close());
    dialog.querySelector("[data-brief-dialog-print]").addEventListener("click", () => printDoctorBrief(dialog));
    dialog.addEventListener("close", () => {
      document.documentElement.classList.remove("brief-open");
      // "Doctor brief open" no longer applies once it is closed.
      const local = dialog.returnFocusTo?.closest?.("section")?.querySelector(":scope > .result-local-status");
      if (local) local.textContent = "";
      dialog.returnFocusTo?.focus?.();
    });
  }
  return { dialog, frame: dialog.querySelector("iframe") };
}

function printDoctorBrief(dialog) {
  const frameWindow = dialog.querySelector("iframe")?.contentWindow;
  try {
    frameWindow.focus();
    frameWindow.print();
  } catch {
    window.print();
  }
}

function openDoctorBrief() {
  trackReportUsage("doctor_brief_opened");
  if (!latestReportAnalysis) {
    reportStatus.textContent = "Analyze a report first, then open the doctor brief.";
    return;
  }
  const { dialog, frame } = briefDialogElements();
  const spanish = reportLanguage === "es";
  dialog.querySelector("h2").textContent = spanish ? "Preguntas para su consulta" : "Questions for your visit";
  dialog.querySelector("[data-brief-dialog-print]").textContent = spanish ? "Imprimir o guardar como PDF" : "Print or save as PDF";
  dialog.querySelector("[data-brief-dialog-close]").textContent = spanish ? "Cerrar" : "Close";
  frame.title = spanish ? "Resumen para su médico" : "Doctor brief";
  dialog.returnFocusTo = document.activeElement;
  frame.addEventListener("load", () => {
    const doc = frame.contentDocument;
    if (!doc) return;
    // The dialog bar has the print button, so the brief's own button is not shown twice.
    // Attached here rather than inline: the site's Content-Security-Policy blocks inline handlers.
    const inner = doc.querySelector("[data-brief-print]");
    if (inner) {
      inner.addEventListener("click", () => printDoctorBrief(dialog));
      inner.hidden = true;
    }
    // Keys pressed inside the frame do not reach the dialog, so Escape is handled here too.
    doc.addEventListener("keydown", (event) => { if (event.key === "Escape") dialog.close(); });
    // The frame is as tall as the brief, so the dialog scrolls and a whole-page print shows all of it.
    frame.style.height = `${Math.ceil(doc.documentElement.scrollHeight) + 8}px`;
  }, { once: true });
  frame.srcdoc = buildDoctorBriefHtml(latestReportAnalysis, latestReportPerson);
  document.documentElement.classList.add("brief-open");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector("h2").focus();
  reportStatus.textContent = spanish
    ? "El resumen para su médico está abierto. Imprímalo o guárdelo como PDF para su consulta."
    : "Doctor brief open. Print it or save it as a PDF for your visit.";
}

function buildReportSummaryPack(analysis) {
  const plan = analysis.noData || analysis.scanOnly ? null : getLatestPersonalPlan(analysis);
  const view = buildReportView(analysis, "en", plan);
  return [
    "FollowThrough Health report summary",
    "Educational prep only. This is not a diagnosis or treatment plan.",
    "",
    ...(view.headline ? [view.headline.toUpperCase(), ...view.body, ""] : [outsideRangeText(analysis) || "No lab values read", ""]),
    ...(view.cards.length ? [
      "Results to talk about:",
      ...view.cards.map((card) => `- ${card.name}: ${card.value} (${card.label}; ${card.rangeLabel.toLowerCase()} ${card.range || "not printed"})`),
      "",
    ] : []),
    ...(view.other.length ? ["Other health information:", ...view.other.map((item) => `- ${item.name}: ${item.value} (${item.label}; ${item.note})`), ""] : []),
    ...(plan ? ["Next 3 steps:", ...view.steps.map((step, index) => `${index + 1}. ${step.title}: ${step.body}`), ""] : []),
    ...(view.tests.length ? ["All tests:", ...view.tests.map((item) => `- ${item.name}: ${item.value} (${item.label}${item.range ? `; lab range ${item.range}` : ""})`), ""] : []),
    "Questions to ask your doctor:",
    ...reportQuestions(analysis, view, "en").map((item, index) => `${index + 1}. ${item}`),
    "",
    "Review the original report with a doctor before making care decisions.",
    `Explanation rules version ${view.rulesVersion}.`,
  ].filter((line) => line !== undefined).join("\n");
}

function normalizeDetectedValueFlag(flag) {
  if (flag === "High" || flag === "Urgent if confirmed" || flag === "Clinician review") return "Needs clinician review";
  if (flag === "Needs attention" || flag === "Needs tracking" || flag === "Above common target") return "High";
  if (flag === "In range discussion") return "In range";
  if (flag === OUTSIDE_LAB_RANGE.above) return "High";
  if (flag === OUTSIDE_LAB_RANGE.below) return "Low";
  return "Not sure";
}

async function saveDetectedValuesToTrends() {
  const report = getReportHistory().find((item) => item.id === latestReportId);
  let labValues = report?.labValues || [];
  if (!labValues.length && getLocalReportText()) labValues = analyzeReportTextLocally(getLocalReportText()).labValues || [];
  if (!labValues.length) {
    reportStatus.textContent = "No detected values are ready to save. Paste readable lab values and analyze first.";
    return;
  }
  // Each value is dated by the test, not by today, so older reports land in the right place.
  const dateInput = reportResults.querySelector("[data-trend-date]");
  const testDate = dateInput?.value || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(testDate)) {
    reportStatus.textContent = reportLanguage === "es"
      ? "Escriba la fecha del análisis que aparece en su informe y luego guarde."
      : "Enter the date of the test from your report, then save.";
    dateInput?.focus();
    return;
  }
  const saved = new Set(getLabTrends().map(labTrendKey));
  const entries = labValues.map((item, index) => ({
    id: `lab-${Date.now()}-${index}`,
    test: item.label,
    value: String(item.value),
    unit: item.unit,
    date: testDate,
    flag: normalizeDetectedValueFlag(item.flag),
    notes: "Saved from FollowThrough Health detected report values. Verify against the original report and reference range.",
    source: "detected_report_value",
    createdAt: new Date().toISOString(),
  })).filter((entry) => {
    const key = labTrendKey(entry);
    if (saved.has(key)) return false;
    saved.add(key);
    return true;
  });
  const already = labValues.length - entries.length;
  if (!entries.length) {
    reportStatus.textContent = `These ${labValues.length} value${labValues.length === 1 ? " is" : "s are"} already in your lab tracker for ${testDate}. Nothing was added twice.`;
    return;
  }
  let dropped = 0;
  entries.slice().reverse().forEach((entry) => { dropped += addLabTrendEntry(entry); });
  let syncedCount = 0;
  const patientId = authToken ? (report?.patientId || backendPatientId || await ensureBackendPatient(false)) : "";
  if (patientId) {
    const reportId = report?.id || latestReportId;
    const results = await Promise.all(entries.map((entry) => syncLabTrendToBackend(entry, patientId, reportId)));
    syncedCount = results.filter(Boolean).length;
    if (syncedCount) {
      const syncedById = new Map(entries.map((entry) => [entry.id, entry]));
      storeLabTrends(getLabTrends().map((item) => syncedById.get(item.id) || item));
    }
  }
  renderLabTrends();
  renderVisitBriefs();
  addAuditEvent("detected_report_values_saved", `${entries.length} detected report value${entries.length === 1 ? "" : "s"} saved to lab trends${syncedCount ? `; ${syncedCount} synced to backend` : ""}.`);
  renderAuditTrail();
  reportStatus.textContent = [
    `${entries.length} value${entries.length === 1 ? "" : "s"} saved to your lab tracker for ${testDate}${syncedCount ? ` and ${syncedCount} saved to your account` : ""}.`,
    already ? `${already} ${already === 1 ? "was" : "were"} already there and not added twice.` : "",
    dropped ? `Your tracker on this device is full, so the ${dropped} oldest value${dropped === 1 ? " was" : "s were"} removed; values saved to your account are kept there.` : "",
    "Verify with the original report.",
  ].filter(Boolean).join(" ");
}

function buildReportQuestionPack(analysis) {
  return [
    "FollowThrough Health report questions",
    "Educational prep only. Review the original report with a licensed professional.",
    "",
    ...reportQuestions(analysis, buildReportView(analysis, "en"), "en").map((question, index) => `${index + 1}. ${question}`),
    ...(ownQuestionsReportId === analysis.id && ownReportQuestions.length ? ["", "My own questions:", ...ownReportQuestions.map((question) => `- ${question}`)] : []),
  ].join("\n");
}

function copyReportSummary() {
  if (!latestReportSummaryPack) {
    const text = getLocalReportText();
    if (text) latestReportSummaryPack = buildReportSummaryPack(analyzeReportTextLocally(text));
  }
  if (!latestReportSummaryPack) {
    reportStatus.textContent = "Analyze or reopen a report before copying the summary.";
    return;
  }
  if (!navigator.clipboard) {
    if (reportAnswer) reportAnswer.textContent = latestReportSummaryPack;
    reportStatus.textContent = "Copy unavailable. Summary is shown in the report answer box.";
    return;
  }
  navigator.clipboard.writeText(latestReportSummaryPack)
    .then(() => {
      reportStatus.textContent = "Report summary copied. Review it with the original report before sharing.";
      if (reportAnswer) reportAnswer.textContent = "Report summary copied for your visit prep.";
    })
    .catch(() => {
      if (reportAnswer) reportAnswer.textContent = latestReportSummaryPack;
      reportStatus.textContent = "Copy unavailable. Summary is shown in the report answer box.";
    });
}

async function shareReportSummary() {
  if (!latestReportSummaryPack) {
    const text = getLocalReportText();
    if (text) latestReportSummaryPack = buildReportSummaryPack(analyzeReportTextLocally(text));
  }
  if (!latestReportSummaryPack) {
    reportStatus.textContent = "Analyze or reopen a report before sharing the summary.";
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({
        title: "FollowThrough Health report summary",
        text: latestReportSummaryPack,
      });
      reportStatus.textContent = "Report summary shared. Review it with the original report before relying on it.";
      return;
    } catch {
      reportStatus.textContent = "Share cancelled. You can still copy the summary.";
      return;
    }
  }
  copyReportSummary();
}

function copyReportQuestions() {
  if (!latestReportQuestionPack) {
    const text = getLocalReportText();
    if (text) latestReportQuestionPack = buildReportQuestionPack(analyzeReportTextLocally(text));
  }
  if (!latestReportQuestionPack) {
    reportStatus.textContent = "Analyze a report before copying doctor questions.";
    return;
  }
  if (!navigator.clipboard) {
    if (reportAnswer) reportAnswer.textContent = latestReportQuestionPack;
    reportStatus.textContent = "Copy unavailable. Questions are shown in the report answer box.";
    return;
  }
  navigator.clipboard.writeText(latestReportQuestionPack)
    .then(() => {
      reportStatus.textContent = "Doctor questions copied. Review them with your original report before sharing.";
      if (reportAnswer) reportAnswer.textContent = "Questions copied for your clinician visit.";
    })
    .catch(() => {
      if (reportAnswer) reportAnswer.textContent = latestReportQuestionPack;
      reportStatus.textContent = "Copy unavailable. Questions are shown in the report answer box.";
    });
}

function runLocalReportAnalysis() {
  const text = getLocalReportText();
  if (!text) {
    reportStatus.textContent = "Paste report text or use the sample report before analysis.";
    return null;
  }
  const analysis = analyzeReportTextLocally(text);
  latestReportPerson = normalizeReportPerson(document.querySelector("#report-person")?.value);
  if (analysis.noData) {
    // Nothing to explain: no score, nothing saved to History.
    renderLocalReportAnalysis(analysis);
    reportStatus.textContent = 'FollowThrough Health could not find any results in that text. Type the test names and numbers, for example "LDL 148, HbA1c 6.1, fasting sugar 110".';
    return analysis;
  }
  latestReportId = analysis.id;
  localStorage.setItem("carewiseLatestReportId", latestReportId);
  const historyView = buildReportView(analysis, "en");
  saveReportHistory({
    id: analysis.id,
    person: latestReportPerson,
    fileName: document.querySelector("#report-name")?.value.trim() || "Local report analysis",
    status: "analyzed locally",
    riskLevel: analysis.riskLevel,
    score: analysis.score,
    message: `${outsideRangeText(analysis) || "Report text reviewed"}. ${analysis.findings[0]?.label || ""}`.trim(),
    nextSteps: analysis.questions.slice(0, 3),
    questions: reportQuestions(analysis, historyView, "en"),
    labValues: analysis.labValues,
    // Every result as shown (exact text, unit, lab range, label) and the test date printed on the
    // report, so History can compare saved reports without re-reading or re-calculating anything.
    results: historyView.tests.map((test) => ({ key: test.key, name: test.name, value: test.value, unit: test.unit, range: test.range, rangeLabel: test.rangeLabel, label: test.label, status: test.status })),
    testDate: reportTestDate(getLocalReportText()),
    createdAt: new Date().toISOString(),
  });
  renderLocalReportAnalysis(analysis);
  trackReportUsage("report_explained");
  reportStatus.textContent = "Analysis complete. Review what needs attention, the questions for your doctor and every test below.";
  if (reportAnswer) reportAnswer.textContent = 'Ask a question about this report, such as "Why is my LDL high?"';
  return analysis;
}

function answerReportQuestion() {
  const question = reportQuestion?.value.trim() || "";
  const text = getLocalReportText();
  if (!question) {
    reportAnswer.textContent = "Type a question about the report first.";
    return;
  }
  if (!text) {
    reportAnswer.textContent = "Paste report text or use the sample report first so FollowThrough Health has context.";
    return;
  }
  const analysis = analyzeReportTextLocally(text);
  const lowerQuestion = question.toLowerCase();
  if (lowerQuestion.includes("ldl") || lowerQuestion.includes("cholesterol")) {
    reportAnswer.textContent = "LDL cholesterol is often discussed because higher levels can raise cardiovascular risk over time. Ask your clinician what LDL goal fits your personal risk and whether food pattern, activity, medicines, or follow-up labs are appropriate.";
  } else if (lowerQuestion.includes("a1c") || lowerQuestion.includes("diabetes") || lowerQuestion.includes("sugar")) {
    reportAnswer.textContent = "A1C reflects average blood sugar over roughly the past few months. Ask whether your value needs repeat testing and what nutrition, activity, sleep, or medication steps are safe for you.";
  } else if (lowerQuestion.includes("doctor") || lowerQuestion.includes("ask")) {
    reportAnswer.textContent = `Good questions: ${analysis.questions.slice(0, 3).join(" ")}`;
  } else if (lowerQuestion.includes("diet") || lowerQuestion.includes("food")) {
    reportAnswer.textContent = "A generally heart-supportive pattern includes vegetables, beans/lentils, whole grains, nuts/seeds, fish or other lean proteins if you eat them, and unsaturated fats. Ask a clinician or dietitian how this should change for allergies, kidney disease, pregnancy, diabetes, or medicines.";
  } else {
    reportAnswer.textContent = `FollowThrough Health found ${analysis.findings.length} discussion point${analysis.findings.length === 1 ? "" : "s"}. The safest next step is to ask a licensed professional which result matters most, whether any repeat testing is needed, and what changes are appropriate for your history.`;
  }
}

async function uploadReport() {
  if (unsureOcrKeys().length) {
    reportStatus.textContent = "Confirm the numbers marked \"Check this number\" first; then you can save the report.";
    return;
  }
  try {
    if (!authToken) {
      reportStatus.textContent = "Sign in before uploading a report.";
      return;
    }
    const patientId = await ensureBackendPatient(false);
    if (!patientId) {
      reportStatus.textContent = "Sync profile before uploading a report.";
      return;
    }
    const file = document.querySelector("#report-file").files?.[0];
    const fileName = document.querySelector("#report-name").value.trim() || file?.name || "carewise-report.txt";
    const reportText = document.querySelector("#report-text").value.trim();
    if (!file && !reportText) {
      reportStatus.textContent = "Choose a report file or paste report text before uploading.";
      return;
    }
    reportStatus.textContent = file ? "Saving the report file to your account." : "Saving the report to your account.";
    const response = file
      ? await uploadReportFile(patientId, file, reportText)
      : await apiPost("/reports/upload", {
          patient_id: patientId,
          file_name: fileName,
          content_type: "text/plain",
          report_text: reportText,
          storage_url: "",
        });
    latestReportId = response.id;
    localStorage.setItem("carewiseLatestReportId", latestReportId);
    trackReportUsage("report_saved");
    saveReportHistory({
      id: response.id,
      patientId: response.patient_id,
      fileName: response.file_name,
      status: response.status,
      storageUrl: response.storage_url,
      fileSizeBytes: response.file_size_bytes,
      createdAt: new Date().toISOString(),
    });
    addAuditEvent("report_uploaded", `${response.file_name} uploaded to backend as ${response.id}.`);
    renderAuditTrail();
    reportStatus.textContent = `Report uploaded securely: ${response.id}. Run analysis next.`;
  } catch (error) {
    reportStatus.textContent = error.message.includes("401") ? "Report upload needs login again." : serverBusy(error) ? `${SERVER_BUSY_MESSAGE} Your report was not saved yet.` : "Saving the report failed. Check your connection and try again.";
  }
}

async function uploadReportFile(patientId, file, reportText) {
  const formData = new FormData();
  formData.append("patient_id", patientId);
  formData.append("report_text", reportText || "");
  formData.append("file", file);
  return apiPost("/reports/upload-file", formData);
}

async function analyzeLatestReport() {
  try {
    if (!authToken) {
      runLocalReportAnalysis();
      return;
    }
    // Reports read on this device (sample, PDF, typed text) are explained right here;
    // only a report uploaded to the server is analyzed there.
    if (!latestReportId || latestReportId.startsWith("local-")) {
      runLocalReportAnalysis();
      return;
    }
    const reportText = document.querySelector("#report-text").value.trim();
    if (reportText) {
      reportStatus.textContent = "Saving readable report text before analysis.";
      await apiPut(`/reports/${latestReportId}/text`, { report_text: reportText });
    }
    reportStatus.textContent = "Explaining your report.";
    const response = await apiPost(`/reports/${latestReportId}/analyze`, {});
    const displayAnalysis = buildBackendReportDisplayAnalysis(response, reportText);
    const message = response.summary?.message || "Report education summary generated.";
    const nextSteps = response.recommendations?.next_steps || [];
    const existingReport = getReportHistory().find((report) => report.id === response.report_id);
    saveReportHistory({
      id: response.report_id,
      analysisId: response.id,
      patientId: response.patient_id,
      fileName: existingReport?.fileName || `Analysis ${response.report_id}`,
      storageUrl: existingReport?.storageUrl || "",
      fileSizeBytes: existingReport?.fileSizeBytes || 0,
      status: response.status,
      riskLevel: response.risk_level,
      score: displayAnalysis.score,
      message,
      nextSteps,
      questions: displayAnalysis.questions,
      labValues: displayAnalysis.labValues,
      createdAt: existingReport?.createdAt || new Date().toISOString(),
    });
    if (response.recommendations?.requires_clinician_review) {
      addReviewQueueItem({
        profile: getProfile(),
        risk: {
          label: "Report review needed",
          reasons: [`Report analysis risk level: ${response.risk_level}`],
        },
        symptoms: document.querySelector("#report-text").value.trim().slice(0, 900),
        reportId: response.report_id,
      });
    }
    addAuditEvent("report_analyzed", `Report ${response.report_id} analyzed with ${response.risk_level} risk.`);
    renderAuditTrail();
    renderLocalReportAnalysis(displayAnalysis);
    reportStatus.textContent = response.status === "needs_readable_text"
      ? "Report stored securely. Type or paste the lab values here, then click Analyze report again."
      : `Analysis complete: ${response.risk_level}.`;
  } catch (error) {
    if (getLocalReportText()) {
      runLocalReportAnalysis();
      reportStatus.textContent = "Explained on this device.";
      return;
    }
    reportStatus.textContent = error.message.includes("404") ? "Report not found. Upload again." : serverBusy(error) ? SERVER_BUSY_MESSAGE : "Report analysis failed. Please try again in a minute.";
  }
}

async function loadReports() {
  try {
    const patientId = backendPatientId || await ensureBackendPatient(false);
    if (!authToken || !patientId) {
      reportStatus.textContent = "Sign in and sync profile before loading reports.";
      return;
    }
    const reports = await apiGet(`/reports?patient_id=${encodeURIComponent(patientId)}`);
    const enrichedReports = await Promise.all(reports.map(async (report) => {
      let latestAnalysis = null;
      try {
        const analyses = await apiGet(`/reports/${report.id}/analyses`);
        latestAnalysis = analyses[0] || null;
      } catch {
        latestAnalysis = null;
      }
      return {
        id: report.id,
        analysisId: latestAnalysis?.id || "",
        patientId: report.patient_id,
        fileName: report.file_name,
        status: latestAnalysis?.status || report.status,
        riskLevel: latestAnalysis?.risk_level || "",
        message: latestAnalysis?.summary?.message || "",
        nextSteps: latestAnalysis?.recommendations?.next_steps || [],
        storageUrl: report.storage_url,
        fileSizeBytes: report.file_size_bytes,
        createdAt: new Date().toISOString(),
      };
    }));
    localStorage.setItem("carewiseReports", JSON.stringify(enrichedReports));
    renderReportHistory();
    const analyzedCount = enrichedReports.filter((report) => report.analysisId).length;
    reportStatus.textContent = `Loaded ${reports.length} report${reports.length === 1 ? "" : "s"} with ${analyzedCount} saved explanation${analyzedCount === 1 ? "" : "s"}.`;
  } catch {
    reportStatus.textContent = "Could not load reports from backend.";
  }
}

async function loadBackendReviewQueue() {
  try {
    if (!authToken) {
      reviewStatus.textContent = "Sign in as clinician or admin to load the backend review queue.";
      return;
    }
    const response = await apiGet("/clinical-review/queue");
    const items = response.items || [];
    localStorage.setItem("carewiseBackendReviewCount", String(items.length));
    if (!items.length) {
      reviewStatus.textContent = "Backend queue is empty or your role has no visible items.";
      renderDashboardStats();
      return;
    }
    const queue = items.map((item) => ({
      id: item.id || `backend-review-${Date.now()}`,
      createdAt: item.created_at || new Date().toISOString(),
      patientName: item.patient_id || "Backend patient",
      risk: item.risk_level || "Review",
      status: normalizeReviewStatusLabel(item.status || "Pending review"),
      reviewerNote: "",
      source: "Backend",
      backendCarePlanId: item.id,
      backendSynced: true,
      nextAction: "Open the backend clinical review record, confirm risk, then approve or request changes.",
      reasons: item.emergency_flags || item.matched_conditions || ["Backend review item"],
      symptoms: item.symptom_text || "",
      summary: JSON.stringify(item, null, 2),
    }));
    localStorage.setItem("carewiseReviewQueue", JSON.stringify(queue.slice(0, 20)));
    renderReviewQueue();
    renderDashboardStats();
    reviewStatus.textContent = `Loaded ${items.length} backend review item${items.length === 1 ? "" : "s"}.`;
  } catch (error) {
    reviewStatus.textContent = error.message.includes("403")
      ? "Backend review queue requires clinician or admin role."
      : "Could not load backend review queue.";
  }
}

async function loadAdminSummary() {
  try {
    if (!authToken) {
      reviewStatus.textContent = "Sign in as admin to load product summary.";
      return;
    }
    const response = await apiGet("/admin/summary");
    localStorage.setItem("carewiseAdminSummary", JSON.stringify(response));
    renderDashboardStats();
    reviewStatus.textContent = `Admin summary loaded: ${response.users} users, ${response.patients} patients, ${response.reports} reports.`;
  } catch (error) {
    reviewStatus.textContent = error.message.includes("403")
      ? "Admin summary requires admin role."
      : "Could not load admin summary.";
  }
}

function renderDashboardStats() {
  const summary = (() => {
    try {
      return JSON.parse(localStorage.getItem("carewiseAdminSummary") || "{}");
    } catch {
      return {};
    }
  })();
  const backendItems = Number(localStorage.getItem("carewiseBackendReviewCount") || 0);
  const localItems = getReviewQueue().length;
  const reports = summary.reports ?? getReportHistory().length;
  const consentRecords = summary.consent_records ?? getAuditEvents().filter((event) => event.action.includes("consent")).length;
  dashboardStats.innerHTML = `
    <article><strong>${backendItems}</strong><span>Backend items</span></article>
    <article><strong>${localItems}</strong><span>Local review items</span></article>
    <article><strong>${reports}</strong><span>Reports</span></article>
    <article><strong>${consentRecords}</strong><span>Consent records</span></article>
  `;
  renderReviewSyncSummary();
  renderReviewDemoChecklist();
}

function renderReviewSyncSummary() {
  if (!reviewSyncSummary) return;
  const queue = getReviewQueue();
  const backendSynced = queue.filter((item) => item.backendSynced || item.backendCarePlanId).length;
  const pending = queue.filter((item) => matchesReviewFilter(item, "pending")).length;
  const selectedRole = authRole || document.querySelector("#auth-role")?.value || "patient";
  const roleLabel = authToken ? authRole || "signed in" : `${selectedRole} selected`;
  reviewSyncSummary.innerHTML = `
    <article><strong>Local</strong><span>${queue.length} queued, ${pending} pending</span></article>
    <article><strong>Backend</strong><span>${backendSynced} synced</span></article>
    <article><strong>Role</strong><span>${escapeHtml(roleLabel)}</span></article>
  `;
}

function renderReviewDemoChecklist() {
  if (!reviewDemoChecklist) return;
  const queue = getReviewQueue();
  const selectedRole = authRole || document.querySelector("#auth-role")?.value || "patient";
  const hasTeamRole = ["clinician", "admin"].includes(selectedRole);
  const hasReviewPlan = queue.some((item) => item.symptoms || (item.source || "").includes("Care plan") || (item.source || "").includes("Backend") || item.risk === "Clinician review soon" || item.risk === "Emergency");
  const hasBackendId = queue.some((item) => item.backendCarePlanId || item.backendSynced) || Boolean(lastGeneratedPlan?.backendCarePlanId);
  const backendItems = Number(localStorage.getItem("carewiseBackendReviewCount") || 0);
  const reviewDecisionSynced = localStorage.getItem("carewiseReviewDecisionSynced") === "true" || queue.some((item) => ["Approved", "Needs changes", "Closed"].includes(item.status) && item.backendSynced);
  const steps = [
    [1, "Choose team role", hasTeamRole, hasTeamRole ? `${selectedRole} selected` : "Use Team role"],
    [2, "Create/Login", Boolean(authToken), authToken ? "Backend session ready" : "Use Create/Login"],
    [3, "Sync profile", Boolean(backendPatientId), backendPatientId ? "Patient record linked" : "Use Sync profile"],
    [4, "Generate review plan", hasReviewPlan, hasReviewPlan ? "Review item ready" : "Use High-risk plan"],
    [5, "Sync backend ID", hasBackendId, hasBackendId ? "Backend ID linked" : "Use Sync plan"],
    [6, "Load clinician queue", backendItems > 0, backendItems > 0 ? `${backendItems} backend item${backendItems === 1 ? "" : "s"}` : "Use Load queue"],
    [7, "Approve review", reviewDecisionSynced, reviewDecisionSynced ? "Decision synced" : "Use Approve demo"],
  ];
  reviewDemoChecklist.innerHTML = steps.map(([number, label, done, detail]) => `
    <article class="${done ? "complete" : "pending"}">
      <strong>${number}</strong>
      <span>${escapeHtml(label)}</span>
      <small>${escapeHtml(detail)}</small>
    </article>
  `).join("");
  renderReviewDemoGuidance();
}

function renderReviewDemoGuidance() {
  if (!reviewDemoGuidance) return;
  const queue = getReviewQueue();
  const selectedRole = authRole || document.querySelector("#auth-role")?.value || "patient";
  const hasTeamRole = ["clinician", "admin"].includes(selectedRole);
  const hasReviewPlan = queue.some((item) => item.symptoms);
  const hasBackendId = queue.some((item) => item.backendCarePlanId || item.backendSynced) || Boolean(lastGeneratedPlan?.backendCarePlanId);
  const backendItems = Number(localStorage.getItem("carewiseBackendReviewCount") || 0);
  const reviewDecisionSynced = localStorage.getItem("carewiseReviewDecisionSynced") === "true" || queue.some((item) => ["Approved", "Needs changes", "Closed"].includes(item.status) && item.backendSynced);
  let message = "Use the buttons above from left to right.";
  if (!hasTeamRole) {
    message = "Click Team role first so the demo uses clinician/admin review permissions.";
  } else if (!authToken) {
    message = "Click Create/Login to start a real clinician/admin backend session.";
  } else if (!backendPatientId) {
    message = "Click Sync profile so the backend has a patient record for the care plan.";
  } else if (!hasReviewPlan) {
    message = "Generate the high-risk sample plan to create a review item.";
  } else if (!hasBackendId) {
    message = "Click Sync plan to attach a backend care-plan ID to the review item.";
  } else if (!backendItems) {
    message = "Click Load queue with a clinician/admin login to prove the backend review queue.";
  } else if (!reviewDecisionSynced) {
    message = "Click Approve demo to sync a clinician decision and remove one item from the pending queue.";
  } else {
    message = "Review demo is ready. Open a review item, add a note, then approve or request changes.";
  }
  reviewDemoGuidance.innerHTML = `
    <strong>Next required step</strong>
    <span>${escapeHtml(message)}</span>
  `;
}

function renderReviewDemoOutcome() {
  if (!reviewDemoOutcome) return;
  let outcome = null;
  try {
    outcome = JSON.parse(localStorage.getItem("carewiseReviewDemoOutcome") || "null");
  } catch {
    outcome = null;
  }
  if (!outcome) {
    reviewDemoOutcome.innerHTML = `
      <strong>Demo outcome</strong>
      <span>Run or approve a review to see the backend decision receipt.</span>
    `;
    return;
  }
  reviewDemoOutcome.innerHTML = `
    <strong>Demo outcome</strong>
    <span>${escapeHtml(outcome.status)} synced for ${escapeHtml(outcome.carePlanId)} at ${escapeHtml(new Date(outcome.reviewedAt || outcome.createdAt).toLocaleString())}.</span>
    <div class="review-demo-outcome-actions">
      <button class="secondary-button compact" type="button" data-demo-outcome-action="copy">Copy receipt</button>
      <button class="secondary-button compact" type="button" data-demo-outcome-action="reset">Reset receipt</button>
    </div>
  `;
}

function renderReviewDemoTimeline() {
  if (!reviewDemoTimeline) return;
  let outcome = null;
  try {
    outcome = JSON.parse(localStorage.getItem("carewiseReviewDemoOutcome") || "null");
  } catch {
    outcome = null;
  }
  const queue = getReviewQueue();
  const hasBackendId = queue.some((item) => item.backendCarePlanId || item.backendSynced) || Boolean(lastGeneratedPlan?.backendCarePlanId);
  const items = [
    ["Account", authToken ? `${authRole || "user"} signed in` : "Not signed in", Boolean(authToken)],
    ["Patient", backendPatientId ? "Profile synced" : "No backend patient", Boolean(backendPatientId)],
    ["Plan", hasBackendId ? "Backend plan linked" : queue.length ? "Local review item" : "No review plan", Boolean(hasBackendId || queue.length)],
    ["Decision", outcome ? `${outcome.status} synced` : "No decision yet", Boolean(outcome)],
  ];
  reviewDemoTimeline.innerHTML = items.map(([label, detail, done]) => `
    <article class="${done ? "complete" : "pending"}">
      <strong>${escapeHtml(label)}</strong>
      <span>${escapeHtml(detail)}</span>
    </article>
  `).join("");
}

function refreshReviewDemoProof() {
  renderReviewSyncSummary();
  renderReviewDemoChecklist();
  renderReviewDemoGuidance();
  renderReviewDemoOutcome();
  renderReviewDemoTimeline();
  renderLaunchProof();
}

function getReviewDemoReceiptText() {
  try {
    const outcome = JSON.parse(localStorage.getItem("carewiseReviewDemoOutcome") || "null");
    if (!outcome) return "";
    return [
      "FollowThrough Health clinical review demo receipt",
      `Decision: ${outcome.status}`,
      `Backend care plan: ${outcome.carePlanId}`,
      `Reviewed at: ${new Date(outcome.reviewedAt || outcome.createdAt).toLocaleString()}`,
      `Role: ${authRole || document.querySelector("#auth-role")?.value || "not signed in"}`,
      `Pending backend queue count: ${localStorage.getItem("carewiseBackendReviewCount") || "0"}`,
      "Safety: FollowThrough Health provides educational care planning support and routes high-risk items to clinician review.",
    ].join("\n");
  } catch {
    return "";
  }
}

function copyReviewDemoReceipt() {
  const receipt = getReviewDemoReceiptText();
  if (!receipt) {
    reviewDemoStatus.textContent = "No demo receipt is ready to copy.";
    return;
  }
  navigator.clipboard?.writeText(receipt)
    .then(() => {
      reviewDemoStatus.textContent = "Demo receipt copied.";
    })
    .catch(() => {
      reviewDemoStatus.textContent = receipt;
    });
}

function resetReviewDemoReceipt() {
  localStorage.removeItem("carewiseReviewDecisionSynced");
  localStorage.removeItem("carewiseReviewDemoOutcome");
  reviewDemoStatus.textContent = "Demo receipt reset. Run or approve another review to create a new receipt.";
  renderReviewDemoChecklist();
  renderReviewDemoGuidance();
  renderReviewDemoOutcome();
}

async function createCheckout() {
  try {
    if (!authToken) {
      paymentStatus.textContent = "Sign in before creating checkout.";
      return;
    }
    const planCode = document.querySelector("input[name='plan']:checked")?.value || "basic";
    paymentStatus.textContent = "Creating manual checkout record.";
    const response = await apiPost("/subscriptions/checkout", {
      plan_code: planCode,
      payment_provider: "manual",
    });
    latestCheckoutUrl = response.checkout_url;
    localStorage.setItem("carewiseCheckoutUrl", latestCheckoutUrl);
    paymentBadge.textContent = "Checkout ready";
    paymentBadge.className = "sync-badge online";
    if (latestCheckoutUrl.startsWith("https://checkout.stripe.com/")) {
      paymentStatus.textContent = "Redirecting to Stripe Checkout.";
      window.location.assign(latestCheckoutUrl);
      return;
    }
    paymentStatus.textContent = `${response.plan_code} checkout record created. Stripe keys can replace this manual URL later.`;
    addAuditEvent("checkout_created", `${response.plan_code} checkout created as ${response.id}.`);
    renderAuditTrail();
  } catch {
    paymentStatus.textContent = "Checkout creation failed. Sign in with a patient account and check backend.";
  }
}

function copyCheckoutLink() {
  if (!latestCheckoutUrl) {
    paymentStatus.textContent = "Create checkout first.";
    return;
  }
  navigator.clipboard?.writeText(latestCheckoutUrl)
    .then(() => {
      paymentStatus.textContent = "Checkout link copied.";
    })
    .catch(() => {
      paymentStatus.textContent = latestCheckoutUrl;
    });
}

function createSavedPlan(context, planLabel) {
  return {
    id: `plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    patientName: context.profile.name || "Unnamed patient",
    planLabel,
    symptoms: context.symptoms,
    location: context.location,
    goals: context.goals,
    dietStyle: context.dietStyle,
    priority: context.priority,
    activityLevel: context.activityLevel,
    exerciseGoal: context.exerciseGoal,
    prepTime: context.prepTime,
    calorieGoal: context.calorieGoal,
    urgent: context.urgentMatches.length > 0,
    urgentMatches: context.urgentMatches,
    carePath: context.urgentMatches.length ? "Emergency routing" : context.rules[0].label,
    diseasePlans: context.diseasePlans.map((plan) => plan.name),
    doctorSummary: buildDoctorSummary(context),
  };
}

function saveCurrentPlan() {
  const status = document.querySelector("#save-status");
  if (!lastGeneratedPlan) {
    if (status) status.textContent = "Generate a plan first.";
    return;
  }
  const plans = getSavedPlans();
  plans.unshift({ ...lastGeneratedPlan, id: `plan-${Date.now()}`, createdAt: new Date().toISOString() });
  localStorage.setItem("carewiseSavedPlans", JSON.stringify(plans.slice(0, 12)));
  addAuditEvent("care_plan_saved", `${lastGeneratedPlan.patientName} care plan saved locally.`);
  renderSavedPlans();
  renderAuditTrail();
  if (status) status.textContent = "Plan saved on this device.";
  window.showCareWiseSection?.("saved-title");
  updateProgressRail();
}

function getSavedPlans() {
  try {
    return JSON.parse(localStorage.getItem("carewiseSavedPlans") || "[]");
  } catch {
    return [];
  }
}

function renderSavedPlans() {
  const plans = getSavedPlans();
  if (!plans.length) {
    savedPlans.innerHTML = "";
    return;
  }
  savedPlans.innerHTML = plans.map((plan) => {
    const date = new Date(plan.createdAt).toLocaleDateString();
    const urgentLabel = plan.urgent ? "Emergency flagged" : "Routine plan";
    const diseaseLabels = plan.diseasePlans?.length ? plan.diseasePlans.join(", ") : "General care planning";
    return `
      <article class="saved-plan-row">
        <div class="saved-plan-top">
          <div>
            <strong>${escapeHtml(plan.patientName)}</strong>
            <span>${escapeHtml(date)} · ${escapeHtml(urgentLabel)}</span>
          </div>
          <b>${escapeHtml(plan.planLabel)}</b>
        </div>
        <p>${escapeHtml(plan.carePath)}</p>
        <div class="saved-plan-meta">
          <span>${escapeHtml(diseaseLabels)}</span>
          <span>${escapeHtml(plan.dietStyle || "Diet style not set")}</span>
          <span>${escapeHtml(plan.location || "Location not set")}</span>
        </div>
        <details class="saved-plan-summary">
          <summary>Doctor visit summary</summary>
          <pre>${escapeHtml(plan.doctorSummary || "No summary saved.")}</pre>
        </details>
      </article>
    `;
  }).join("");
}

function getMealPlans() {
  try {
    return JSON.parse(localStorage.getItem("carewiseMealPlans") || "[]");
  } catch {
    return [];
  }
}

function getLatestMealPlan() {
  return getMealPlans()[0] || null;
}

function getMealPreferences() {
  return {
    dietStyle: document.querySelector("#meal-diet-style")?.value || document.querySelector("#diet-style")?.value || "flexible",
    priority: document.querySelector("#meal-priority")?.value || document.querySelector("#priority")?.value || "balanced",
    prepTime: document.querySelector("#meal-prep-time")?.value || document.querySelector("#prep-time")?.value || "ten",
    budget: document.querySelector("#meal-budget")?.value || document.querySelector("#budget")?.value || "mid",
    calorieGoal: document.querySelector("#meal-calorie-goal")?.value || document.querySelector("#calorie-goal")?.value || "maintain",
    notes: document.querySelector("#meal-notes")?.value.trim() || "",
  };
}

function fillSampleMealPlanPreferences() {
  document.querySelector("#meal-diet-style").value = document.querySelector("#diet-style")?.value || "flexible";
  document.querySelector("#meal-priority").value = document.querySelector("#priority")?.value || "heart";
  document.querySelector("#meal-prep-time").value = document.querySelector("#prep-time")?.value || "twenty";
  document.querySelector("#meal-budget").value = document.querySelector("#budget")?.value || "mid";
  document.querySelector("#meal-calorie-goal").value = document.querySelector("#calorie-goal")?.value || "maintain";
  document.querySelector("#meal-notes").value = "Busy weekdays, needs quick lunches, wants variety, no emergency nutrition needs in this sample.";
  mealPlannerStatus.textContent = "Sample meal preferences filled. Build the meal plan when ready.";
}

function getMealProteinSet(dietStyle) {
  return {
    flexible: ["beans or lentils", "eggs or Greek yogurt if tolerated", "fish or lean poultry", "tofu or tempeh"],
    vegetarian: ["lentils or beans", "tofu or tempeh", "Greek yogurt or cottage cheese if eaten", "eggs if eaten"],
    vegan: ["lentils or beans", "tofu or tempeh", "edamame", "soy yogurt or fortified plant milk"],
    pescatarian: ["salmon, tuna, or sardines", "beans or lentils", "eggs or yogurt if eaten", "tofu or tempeh"],
    non_vegetarian: ["lean poultry", "fish", "beans or lentils", "eggs or yogurt if tolerated"],
  }[dietStyle] || ["beans or lentils", "tofu", "eggs if eaten"];
}

function getMealBaseSet(priority) {
  if (priority === "diabetes") return ["beans", "lentils", "oats", "brown rice in measured portions", "vegetables"];
  if (priority === "heart") return ["oats", "barley", "beans", "brown rice", "sweet potato"];
  if (priority === "low_cost") return ["rice", "oats", "beans", "lentils", "frozen vegetables"];
  if (priority === "weight") return ["large salad base", "vegetable soup", "roasted vegetables", "beans", "fruit"];
  return ["brown rice", "whole-grain wrap", "oats", "potatoes", "vegetable soup"];
}

function getMealBudgetNotes(budget) {
  return {
    low: ["Use beans, lentils, oats, frozen vegetables, eggs if eaten, canned fish if eaten, and bulk grains.", "Choose two repeatable meals and one flexible leftover meal to reduce waste."],
    mid: ["Use a mix of fresh and frozen produce, simple proteins, and ready sauces with lower sodium when possible.", "Batch one grain and one protein twice weekly."],
    high: ["Use convenience helpers like washed greens, pre-cut vegetables, prepared grains, and ready protein options when needed.", "Pay for convenience only where it protects consistency."],
  }[budget] || [];
}

function buildMealPlanText(plan) {
  return [
    "FollowThrough Health meal and grocery plan",
    `Generated: ${new Date(plan.createdAt).toLocaleString()}`,
    "Safety scope: food planning support only. This is not diagnosis, treatment, a prescription, or a replacement for a clinician or dietitian.",
    "",
    `Eating style: ${getDietStyleLabel(plan.preferences.dietStyle)}`,
    `Health focus: ${plan.preferences.priority}`,
    `Prep time: ${plan.preferences.prepTime}`,
    `Calorie direction: ${plan.preferences.calorieGoal}`,
    `Preferences/barriers: ${plan.preferences.notes || "None saved"}`,
    "",
    "Meal rotation:",
    ...plan.meals.map((meal) => `- ${meal}`),
    "",
    "Grocery list:",
    ...plan.groceries.map((item) => `- ${item}`),
    "",
    "Prep steps:",
    ...plan.prepSteps.map((item) => `- ${item}`),
    "",
    "Variety ideas:",
    ...plan.variety.map((item) => `- ${item}`),
    "",
    "Safety notes:",
    ...plan.safetyNotes.map((item) => `- ${item}`),
  ].join("\n");
}

function createMealPlan(preferences) {
  const proteins = getMealProteinSet(preferences.dietStyle);
  const bases = getMealBaseSet(preferences.priority);
  const prep = getMealPrepPlan(preferences.dietStyle, preferences.priority, preferences.prepTime, preferences.calorieGoal);
  const rotation = getVarietyRotation(preferences.dietStyle, preferences.priority);
  const meals = [
    `Breakfast: ${bases[2] || "oats"} with fruit plus ${proteins[1] || proteins[0]}.`,
    `Lunch: bowl or wrap with ${proteins[0]}, vegetables, and ${bases[0]}.`,
    `Dinner: ${preferences.prepTime === "batch" ? "batch-cooked" : "quick"} plate with ${proteins[2] || proteins[0]}, two vegetables, and ${bases[1] || bases[0]}.`,
    "Snack option: fruit, nuts/seeds if safe, yogurt/soy yogurt, hummus, or vegetables depending on diet style and allergies.",
  ];
  const groceries = [
    ...proteins.slice(0, 3),
    ...bases.slice(0, 4),
    "2-3 vegetables, fresh or frozen",
    "2 fruit options",
    preferences.priority === "heart" ? "lower-sodium seasonings and olive oil if appropriate" : "simple seasonings and sauces",
    ...getMealBudgetNotes(preferences.budget).slice(0, 1),
  ];
  const safetyNotes = [
    getDietStyleNote(preferences.dietStyle, preferences.priority),
    "Use clinician or dietitian guidance for kidney disease, pregnancy, eating disorders, cancer treatment, food allergies, major illness, or medication-food interactions.",
    "Do not use meal planning to delay urgent care for severe, new, unusual, or fast-worsening symptoms.",
  ];
  if (preferences.calorieGoal === "medical") safetyNotes.push("Medical-condition-first calorie planning needs clinician or dietitian review before major changes.");
  if (preferences.dietStyle === "vegan") safetyNotes.push("Plan vitamin B12 and consider iron, calcium, iodine, vitamin D, and omega-3 review.");
  return {
    id: `meal-plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    preferences,
    meals,
    groceries,
    prepSteps: prep.steps,
    variety: rotation,
    safetyNotes,
  };
}

function buildMealPlan() {
  const preferences = getMealPreferences();
  const plan = createMealPlan(preferences);
  const plans = getMealPlans();
  plans.unshift(plan);
  localStorage.setItem("carewiseMealPlans", JSON.stringify(plans.slice(0, 12)));
  mealPlannerStatus.textContent = "Meal plan built. Copy it or bring it into the visit brief.";
  addAuditEvent("meal_plan_built", `${getDietStyleLabel(preferences.dietStyle)} meal plan built for ${preferences.priority}.`);
  renderMealPlans();
  renderVisitBriefs();
  renderAuditTrail();
}

function renderMealPlans() {
  if (!mealPlanList) return;
  const plans = getMealPlans();
  if (!plans.length) {
    mealPlanList.innerHTML = "<p>No meal plans saved yet.</p>";
    return;
  }
  mealPlanList.innerHTML = `
    <article class="meal-plan-summary">
      <strong>${escapeHtml(plans.length)} meal plan${plans.length === 1 ? "" : "s"} saved</strong>
      <span>${escapeHtml(getDietStyleLabel(plans[0].preferences.dietStyle))} · ${escapeHtml(plans[0].preferences.priority)}</span>
    </article>
    ${plans.slice(0, 4).map((plan) => `
      <article>
        <div>
          <strong>${escapeHtml(getDietStyleLabel(plan.preferences.dietStyle))}</strong>
          <span>${escapeHtml(new Date(plan.createdAt).toLocaleString())}</span>
        </div>
        <p>${escapeHtml(plan.preferences.priority)} · ${escapeHtml(plan.preferences.prepTime)} prep · ${escapeHtml(plan.preferences.calorieGoal)}</p>
        <ul>${plan.meals.slice(0, 3).map((meal) => `<li>${escapeHtml(meal)}</li>`).join("")}</ul>
        <small>${escapeHtml(plan.safetyNotes[0])}</small>
      </article>
    `).join("")}
  `;
}

function copyMealPlan() {
  const latest = getLatestMealPlan();
  if (!latest) {
    mealPlannerStatus.textContent = "Build a meal plan before copying.";
    return;
  }
  navigator.clipboard?.writeText(buildMealPlanText(latest))
    .then(() => {
      mealPlannerStatus.textContent = "Meal plan copied.";
    })
    .catch(() => {
      mealPlannerStatus.textContent = "Copy unavailable. Use local JSON export to save meal plans.";
    });
}

function loadConsent() {
  const saved = localStorage.getItem("carewiseConsent");
  if (!saved) {
    document.querySelector("#privacy-consent").checked = false;
    renderConsentStatus();
    return;
  }
  try {
    document.querySelector("#privacy-consent").checked = Boolean(JSON.parse(saved).accepted);
  } catch {
    localStorage.removeItem("carewiseConsent");
    document.querySelector("#privacy-consent").checked = false;
  }
  renderConsentStatus();
}

function renderConsentStatus() {
  const accepted = document.querySelector("#privacy-consent").checked;
  document.querySelector("#consent-status").textContent = accepted
    ? "Consent recorded locally on this device."
    : "Consent is required before generating a plan.";
}

function classifyRisk(urgentMatches, diseasePlans, profile, insurance) {
  if (urgentMatches.length) {
    return {
      level: "emergency",
      label: "Emergency",
      message: "Emergency red flags were detected. Routine planning should pause.",
      reasons: urgentMatches.map((item) => `Detected: ${item}`),
    };
  }

  const ids = diseasePlans.map((plan) => plan.id);
  const reasons = [];
  if (ids.some((id) => ["heart_disease", "chronic_kidney_disease", "cancer_support", "pregnancy", "stroke_recovery"].includes(id))) {
    reasons.push("Complex condition matched; clinician review is recommended.");
  }
  if (profile.medications) reasons.push("Medication list present; pharmacist/clinician review is useful.");
  if (profile.allergies) reasons.push("Allergy history present; diet and medication recommendations need caution.");
  if (insurance === "none") reasons.push("No insurance selected; care navigation and low-cost options matter.");

  if (reasons.length >= 2) {
    return {
      level: "soon",
      label: "Clinician review soon",
      message: "The plan can support monthly care, but a clinician should review the details.",
      reasons,
    };
  }

  if (reasons.length === 1) {
    return {
      level: "routine",
      label: "Routine follow-up",
      message: "No emergency flag detected. Use routine follow-up and tracking.",
      reasons,
    };
  }

  return {
    level: "routine",
    label: "Routine support",
    message: "No emergency flag detected. Continue care planning and weekly check-ins.",
    reasons: ["Use clinician review for new, severe, worsening, or unclear symptoms."],
  };
}

function fillSampleMedication() {
  const refill = new Date(Date.now() + 1000 * 60 * 60 * 24 * 21).toISOString().slice(0, 10);
  document.querySelector("#med-name").value = "Atorvastatin";
  document.querySelector("#med-dose").value = "10 mg";
  document.querySelector("#med-timing").value = "Evening";
  document.querySelector("#med-refill").value = refill;
  document.querySelector("#med-notes").value = "Demo only. Track side effects and ask a clinician/pharmacist before changing any medication.";
  medicationStatus.textContent = "Sample medication filled. Review it, then save.";
}

function saveMedication() {
  const medication = {
    id: `med-${Date.now()}`,
    createdAt: new Date().toISOString(),
    name: document.querySelector("#med-name").value.trim(),
    dose: document.querySelector("#med-dose").value.trim(),
    timing: document.querySelector("#med-timing").value.trim(),
    refill: document.querySelector("#med-refill").value,
    notes: document.querySelector("#med-notes").value.trim(),
  };
  if (!medication.name) {
    medicationStatus.textContent = "Add a medication name first.";
    return;
  }
  const medications = getMedications();
  medications.unshift(medication);
  localStorage.setItem("carewiseMedications", JSON.stringify(medications.slice(0, 30)));
  addAuditEvent("medication_saved", `${medication.name} saved to local medication organizer.`);
  ["#med-name", "#med-dose", "#med-timing", "#med-refill", "#med-notes"].forEach((selector) => {
    document.querySelector(selector).value = "";
  });
  medicationStatus.textContent = "Medication saved locally. Do not change medicine without clinician guidance.";
  renderMedications();
  renderAuditTrail();
  syncMedicationToBackend(medication, false);
}

function getMedications() {
  try {
    return JSON.parse(localStorage.getItem("carewiseMedications") || "[]");
  } catch {
    return [];
  }
}

function renderMedications() {
  const medications = getMedications();
  if (!medications.length) {
    medicationList.innerHTML = "<p>No medications saved yet.</p>";
    return;
  }
  medicationList.innerHTML = medications.map((med) => `
    <article class="saved-plan-row">
      <div class="saved-plan-top">
        <div>
          <strong>${escapeHtml(med.name)}</strong>
          <span>${escapeHtml(med.refill ? `Refill ${med.refill}` : "No refill date")}</span>
        </div>
        <b>Medication</b>
      </div>
      <div class="saved-plan-meta">
        <span>${escapeHtml(med.dose || "Dose not provided")}</span>
        <span>${escapeHtml(med.timing || "Timing not provided")}</span>
      </div>
      ${med.notes ? `<p>${escapeHtml(med.notes)}</p>` : ""}
    </article>
  `).join("");
}

function getSafetyChecks() {
  try {
    return JSON.parse(localStorage.getItem("carewiseSafetyChecks") || "[]");
  } catch {
    return [];
  }
}

function getLatestSafetyCheck() {
  return getSafetyChecks()[0] || null;
}

function addSampleSafetyData() {
  if (!getMedications().length) {
    addLocalItem("carewiseMedications", {
      id: `med-${Date.now()}`,
      createdAt: new Date().toISOString(),
      name: "Atorvastatin",
      dose: "10 mg",
      timing: "Evening",
      refill: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21).toISOString().slice(0, 10),
      notes: "Demo only. Ask about grapefruit, muscle pain, side effects, and medication changes.",
    }, 30);
  }
  const profile = getProfile();
  if (!profile.allergies) {
    setProfile({ ...profile, allergies: "No known food allergies entered. Confirm before diet changes." });
    saveProfile();
  }
  if (!getMealPlans().length) {
    const plan = createMealPlan({
      dietStyle: document.querySelector("#diet-style")?.value || "flexible",
      priority: "heart",
      prepTime: "twenty",
      budget: "mid",
      calorieGoal: "maintain",
      notes: "Sample safety review meal plan.",
    });
    localStorage.setItem("carewiseMealPlans", JSON.stringify([plan]));
  }
  renderMedications();
  renderMealPlans();
  safetyCheckStatus.textContent = "Sample safety data added. Run safety check when ready.";
}

function buildSafetyCheckItems() {
  const profile = getProfile();
  const medications = getMedications();
  const symptoms = getSymptomTimeline();
  const labs = getLabTrends();
  const mealPlans = getMealPlans();
  const items = [];
  if (!medications.length && !profile.medications) {
    items.push({
      level: "Needs info",
      topic: "Medication list",
      detail: "No medication list is saved yet.",
      action: "Add medicines, supplements, dose, timing, and refill date before clinician or pharmacist review.",
    });
  } else {
    medications.forEach((med) => {
      const text = `${med.name} ${med.notes}`.toLowerCase();
      items.push({
        level: "Review",
        topic: med.name || "Medication",
        detail: `${med.dose || "Dose missing"} · ${med.timing || "Timing missing"}`,
        action: "Ask a clinician or pharmacist before changing, stopping, restarting, or combining medications or supplements.",
      });
      if (text.includes("atorvastatin") || text.includes("statin")) {
        items.push({
          level: "Ask pharmacist",
          topic: "Statin food/side-effect check",
          detail: "Statin saved in medication list.",
          action: "Ask about grapefruit, muscle pain, liver-related warnings, pregnancy considerations, and interactions with other medicines.",
        });
      }
      if (text.includes("metformin")) {
        items.push({
          level: "Ask clinician",
          topic: "Metformin check",
          detail: "Metformin saved in medication list.",
          action: "Ask about stomach side effects, kidney function, B12 monitoring, and low blood sugar risk when combined with other medicines.",
        });
      }
    });
  }
  if (!profile.allergies) {
    items.push({
      level: "Needs info",
      topic: "Allergy history",
      detail: "No allergies entered in the profile.",
      action: "Confirm food, medication, latex, and supplement allergies before using meal or medication suggestions.",
    });
  } else {
    items.push({
      level: "Review",
      topic: "Allergies",
      detail: profile.allergies,
      action: "Check meal plan, supplements, and medication ingredients against the allergy list.",
    });
  }
  if (mealPlans.length) {
    const latest = mealPlans[0];
    items.push({
      level: "Review",
      topic: "Meal plan fit",
      detail: `${getDietStyleLabel(latest.preferences.dietStyle)} · ${latest.preferences.priority}`,
      action: "Ask if the food plan fits labs, medicines, allergies, kidney function, pregnancy status, culture, budget, and schedule.",
    });
  }
  const flaggedLabs = labs.filter((lab) => ["High", "Low", "Needs clinician review", "Not sure"].includes(lab.flag));
  flaggedLabs.slice(0, 5).forEach((lab) => {
    items.push({
      level: lab.flag === "Not sure" ? "Clarify" : "Review",
      topic: lab.test,
      detail: `${lab.value || "No value"} ${lab.unit || ""} · ${lab.flag}`,
      action: "Bring the original report and ask what follow-up timing, repeat testing, or lifestyle review is appropriate.",
    });
  });
  const concerningSymptoms = symptoms.filter((item) => item.severity === "Severe" || item.change === "Worse");
  concerningSymptoms.slice(0, 4).forEach((item) => {
    items.push({
      level: "Clinician review",
      topic: item.name || "Symptom",
      detail: `${item.change} · ${item.severity} · ${item.date || "No date"}`,
      action: "Use urgent care or a licensed clinician for severe, unusual, new, or fast-worsening symptoms.",
    });
  });
  if (!items.length) {
    items.push({
      level: "Routine",
      topic: "Safety checklist",
      detail: "No saved safety items found.",
      action: "Keep medication, allergy, lab, symptom, and meal-plan information updated before visits.",
    });
  }
  return items;
}

function runSafetyCheck() {
  const items = buildSafetyCheckItems();
  const check = {
    id: `safety-${Date.now()}`,
    createdAt: new Date().toISOString(),
    items,
  };
  const checks = getSafetyChecks();
  checks.unshift(check);
  localStorage.setItem("carewiseSafetyChecks", JSON.stringify(checks.slice(0, 12)));
  safetyCheckStatus.textContent = `${items.length} safety review item${items.length === 1 ? "" : "s"} generated. Review with a licensed professional.`;
  addAuditEvent("safety_check_run", `${items.length} pre-visit safety checklist items generated.`);
  renderSafetyChecks();
  renderVisitBriefs();
  renderAuditTrail();
}

function renderSafetyChecks() {
  if (!safetyCheckList) return;
  const latest = getLatestSafetyCheck();
  if (!latest) {
    safetyCheckList.innerHTML = "<p>No safety checklist generated yet.</p>";
    return;
  }
  safetyCheckList.innerHTML = `
    <article class="safety-check-summary">
      <strong>${escapeHtml(latest.items.length)} checklist item${latest.items.length === 1 ? "" : "s"}</strong>
      <span>${escapeHtml(new Date(latest.createdAt).toLocaleString())}</span>
    </article>
    ${latest.items.map((item) => `
      <article>
        <div>
          <strong>${escapeHtml(item.topic)}</strong>
          <span>${escapeHtml(item.level)}</span>
        </div>
        <p>${escapeHtml(item.detail)}</p>
        <small>${escapeHtml(item.action)}</small>
      </article>
    `).join("")}
  `;
}

function getSafetyCheckText() {
  const latest = getLatestSafetyCheck();
  if (!latest) return "FollowThrough Health safety checklist\nNo safety checklist generated yet.";
  return [
    "FollowThrough Health medication, allergy, and food safety checklist",
    `Generated: ${new Date(latest.createdAt).toLocaleString()}`,
    "Safety scope: checklist support only. It does not detect all interactions and is not a substitute for clinician, pharmacist, dietitian, emergency, or poison-control advice.",
    "",
    ...latest.items.map((item, index) => [
      `${index + 1}. ${item.topic} (${item.level})`,
      `Detail: ${item.detail}`,
      `Ask/review: ${item.action}`,
    ].join("\n")),
  ].join("\n\n");
}

function copySafetyCheck() {
  const text = getSafetyCheckText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      safetyCheckStatus.textContent = "Safety checklist copied.";
    })
    .catch(() => {
      safetyCheckStatus.textContent = "Copy unavailable. Use local JSON export to save safety checks.";
    });
}

function addReviewQueueItem(context) {
  const queue = getReviewQueue();
  const profile = context.profile || getProfile();
  const risk = context.risk || { label: "Review recommended", reasons: ["Review recommended before patient-facing follow-up."] };
  const item = {
    id: `review-${Date.now()}`,
    createdAt: new Date().toISOString(),
    patientName: profile.name || "Unnamed patient",
    risk: risk.label,
    status: "Pending review",
    reviewerNote: "",
    backendCarePlanId: context.backendCarePlanId || "",
    backendSynced: Boolean(context.backendCarePlanId),
    source: context.reportId ? "Report analysis" : "Care plan",
    nextAction: risk.label === "Emergency"
      ? "Escalate urgent guidance and confirm emergency wording before any routine plan is used."
      : "Review plan language, medication cautions, and follow-up questions before patient follow-up.",
    reasons: risk.reasons || ["Review recommended before patient-facing follow-up."],
    symptoms: context.symptoms,
    summary: context.rules ? buildDoctorSummary(context) : (context.summary || context.symptoms || "Review this report or care item before patient-facing follow-up."),
  };
  queue.unshift(item);
  localStorage.setItem("carewiseReviewQueue", JSON.stringify(queue.slice(0, 20)));
  addAuditEvent("review_item_created", `${item.patientName} added to clinician review queue for ${item.risk}.`);
  renderReviewQueue();
  renderAuditTrail();
  renderDashboardStats();
  refreshReviewDemoProof();
  return item;
}

function getReviewQueue() {
  try {
    return JSON.parse(localStorage.getItem("carewiseReviewQueue") || "[]");
  } catch {
    return [];
  }
}

function addSampleReviewItem() {
  const queue = getReviewQueue();
  const item = {
    id: `review-${Date.now()}`,
    createdAt: new Date().toISOString(),
    patientName: "Demo Patient",
    risk: "Clinician review soon",
    status: "Pending review",
    reviewerNote: "",
    source: "Demo",
    nextAction: "Confirm the risk level, edit any unclear wording, then approve or request changes.",
    reasons: [
      "Elevated LDL and repeated blood pressure concerns need clinician review.",
      "Medication and diet guidance should be checked before patient-facing follow-up.",
    ],
    symptoms: "High blood pressure readings, elevated LDL, poor sleep, busy schedule.",
    summary: "Demo review item: confirm risk level, review plan language, check medication safety, and approve or request changes before follow-up.",
  };
  queue.unshift(item);
  localStorage.setItem("carewiseReviewQueue", JSON.stringify(queue.slice(0, 20)));
  addAuditEvent("sample_review_item_created", "Sample clinician review item created.");
  renderReviewQueue();
  renderAuditTrail();
  renderDashboardStats();
  refreshReviewDemoProof();
  reviewStatus.textContent = "Sample review item added.";
}

function renderReviewQueue() {
  const queue = getReviewQueue();
  const visibleQueue = queue.filter((item) => matchesReviewFilter(item, activeReviewFilter));
  if (!visibleQueue.length) {
    reviewQueue.innerHTML = `<p>${queue.length ? "No review items match this filter." : "No review items yet."}</p>`;
    return;
  }
  reviewQueue.innerHTML = visibleQueue.map((item) => `
    <article class="saved-plan-row">
      <div class="saved-plan-top">
        <div>
          <strong>${escapeHtml(item.patientName)}</strong>
          <span>${escapeHtml(new Date(item.createdAt).toLocaleString())}</span>
        </div>
        <b class="${escapeHtml(getReviewStatusClass(item.status))}">${escapeHtml(item.status || "Pending review")}</b>
      </div>
      <div class="saved-plan-meta">
        <span>${escapeHtml(item.source || "Local queue")}</span>
        <span>${escapeHtml(item.backendSynced || item.backendCarePlanId ? "Backend synced" : "Local only")}</span>
        <span>${escapeHtml(item.risk)}</span>
        <span>${escapeHtml((item.reasons || []).length)} reason${(item.reasons || []).length === 1 ? "" : "s"}</span>
      </div>
      <p>${escapeHtml((item.reasons || []).join(" ") || "Review recommended before patient-facing follow-up.")}</p>
      <div class="review-next-step">
        <strong>Next action</strong>
        <span>${escapeHtml(item.nextAction || getDefaultReviewNextAction(item.status))}</span>
      </div>
      <details class="saved-plan-summary">
        <summary>Review summary</summary>
        <pre>${escapeHtml(item.summary || item.symptoms || "No summary saved.")}</pre>
      </details>
      <label class="review-notes">
        Reviewer note
        <textarea id="review-note-${escapeHtml(item.id)}" rows="2" placeholder="Add reviewer note before approving or requesting changes.">${escapeHtml(item.reviewerNote || "")}</textarea>
      </label>
      <div class="review-actions">
        <button class="secondary-button compact" type="button" data-review-id="${escapeHtml(item.id)}" data-review-action="approved">Approve</button>
        <button class="secondary-button compact" type="button" data-review-id="${escapeHtml(item.id)}" data-review-action="needs_changes">Needs changes</button>
        <button class="secondary-button compact" type="button" data-review-id="${escapeHtml(item.id)}" data-review-action="closed">Close</button>
      </div>
    </article>
  `).join("");
}

function matchesReviewFilter(item, filter) {
  const status = (item.status || "Pending review").toLowerCase();
  if (filter === "pending") return status.includes("pending");
  if (filter === "changes") return status.includes("changes");
  if (filter === "approved") return status.includes("approved");
  return true;
}

function normalizeReviewStatusLabel(status) {
  const value = String(status || "Pending review").toLowerCase();
  if (value === "approved") return "Approved";
  if (value === "needs_changes" || value === "needs changes") return "Needs changes";
  if (value === "closed") return "Closed";
  return "Pending review";
}

function getReviewStatusClass(status) {
  const value = (status || "").toLowerCase();
  if (value.includes("approved")) return "status-approved";
  if (value.includes("changes")) return "status-changes";
  if (value.includes("closed")) return "status-closed";
  return "status-pending";
}

function getDefaultReviewNextAction(status) {
  const value = (status || "").toLowerCase();
  if (value.includes("approved")) return "Approved for patient-facing follow-up.";
  if (value.includes("changes")) return "Send revised guidance before approving.";
  if (value.includes("closed")) return "Closed with audit record saved.";
  return "Review context, add a note, then approve or request changes.";
}

async function updateReviewQueueItem(id, action) {
  const queue = getReviewQueue();
  const item = queue.find((entry) => entry.id === id);
  if (!item) return;
  const note = document.querySelector(`#review-note-${CSS.escape(id)}`)?.value.trim() || "";
  const statusMap = {
    approved: "Approved",
    needs_changes: "Needs changes",
    closed: "Closed",
  };
  item.status = statusMap[action] || "Pending review";
  item.reviewerNote = note;
  item.reviewedAt = new Date().toISOString();
  if (item.backendCarePlanId) {
    try {
      const decisionResponse = await apiPost(`/clinical-review/${encodeURIComponent(item.backendCarePlanId)}/review`, {
        status: action,
        clinician_note: note,
      });
      item.backendSynced = true;
      localStorage.setItem("carewiseReviewDecisionSynced", "true");
      localStorage.setItem("carewiseReviewDemoOutcome", JSON.stringify({
        carePlanId: decisionResponse.id || item.backendCarePlanId,
        status: normalizeReviewStatusLabel(decisionResponse.status || action),
        reviewedAt: decisionResponse.reviewed_at || new Date().toISOString(),
        createdAt: new Date().toISOString(),
      }));
      item.nextAction = getDefaultReviewNextAction(item.status);
      addAuditEvent("backend_review_synced", `${item.patientName} review decision synced to backend care plan ${item.backendCarePlanId}.`);
    } catch (error) {
      item.backendSynced = false;
      item.nextAction = error.message.includes("403")
        ? "Backend action needs a clinician or admin account. Local audit was saved."
        : "Backend review sync failed. Retry after checking login and backend status.";
    }
  } else {
    item.nextAction = getDefaultReviewNextAction(item.status);
  }
  localStorage.setItem("carewiseReviewQueue", JSON.stringify(queue));
  addAuditEvent(`review_${action}`, `${item.patientName} marked ${item.status}. ${note || "No reviewer note."}`);
  reviewStatus.textContent = item.backendCarePlanId
    ? `${item.patientName} marked ${item.status}. Backend sync ${item.backendSynced ? "complete" : "needs clinician/admin login"}.`
    : `${item.patientName} marked ${item.status}.`;
  renderReviewQueue();
  renderAuditTrail();
  renderDashboardStats();
  refreshReviewDemoProof();
}

function attachBackendReviewIdToLocalItem(response, reviewItemId = "") {
  const targetReviewId = reviewItemId || lastGeneratedPlan?.localReviewId || "";
  if (!targetReviewId) return;
  const queue = getReviewQueue();
  const item = queue.find((entry) => entry.id === targetReviewId);
  if (!item) return;
  item.backendCarePlanId = response.id;
  item.backendSynced = true;
  item.source = response.risk_level === "clinician_review" ? "Care plan + backend" : item.source || "Care plan";
  item.nextAction = response.status === "pending_review"
    ? "Backend record is ready. A clinician/admin can review and sync the decision."
    : getDefaultReviewNextAction(item.status);
  localStorage.setItem("carewiseReviewQueue", JSON.stringify(queue));
  renderReviewQueue();
  renderDashboardStats();
  refreshReviewDemoProof();
}

function addAuditEvent(action, message) {
  const events = getAuditEvents();
  events.unshift({
    id: `audit-${Date.now()}`,
    createdAt: new Date().toISOString(),
    action,
    message,
  });
  localStorage.setItem("carewiseAuditEvents", JSON.stringify(events.slice(0, 50)));
}

function getAuditEvents() {
  try {
    return JSON.parse(localStorage.getItem("carewiseAuditEvents") || "[]");
  } catch {
    return [];
  }
}

function renderAuditTrail() {
  const events = getAuditEvents();
  if (!events.length) {
    auditTrail.innerHTML = "<p>No audit events yet.</p>";
    return;
  }
  auditTrail.innerHTML = events.slice(0, 8).map((event) => `
    <article class="audit-row">
      <strong>${escapeHtml(event.action.replaceAll("_", " "))}</strong>
      <span>${escapeHtml(new Date(event.createdAt).toLocaleString())}</span>
      <p>${escapeHtml(event.message)}</p>
    </article>
  `).join("");
}

function exportLocalData(copyToClipboard) {
  let consent = null;
  try {
    consent = localStorage.getItem("carewiseConsent") ? JSON.parse(localStorage.getItem("carewiseConsent")) : null;
  } catch {
    consent = null;
  }
  const payload = {
    exportedAt: new Date().toISOString(),
    profile: getProfile(),
    savedPlans: getSavedPlans(),
    mealPlans: getMealPlans(),
    symptomTimeline: getSymptomTimeline(),
    checkins: getCheckins(),
    medications: getMedications(),
    safetyChecks: getSafetyChecks(),
    goals: getGoals(),
    barriers: getBarriers(),
    reminders: getReminders(),
    monthlyCalendars: getMonthlyCalendars(),
    careNavigationPrep: getNavigationPrepItems(),
    careTeamContacts: getCareTeamContacts(),
    visitBriefs: getVisitBriefs(),
    carePackets: getCarePackets(),
    supportRequests: getSupportRequests(),
    qaReports: getQaReports(),
    demoScripts: getDemoScripts(),
    pilotLeads: getPilotLeads(),
    reportSafetyEvaluation: getLatestReportEvaluation(),
    labTrends: getLabTrends(),
    reviewQueue: getReviewQueue(),
    auditEvents: getAuditEvents(),
    backend: {
      baseUrl: backendBaseUrl,
      available: backendAvailable,
      signedIn: Boolean(authToken),
      patientId: backendPatientId || null,
    },
    consent,
  };
  const json = JSON.stringify(payload, null, 2);
  exportOutput.value = json;
  exportStatus.textContent = "Local JSON export generated.";
  if (copyToClipboard && navigator.clipboard) {
    navigator.clipboard.writeText(json)
      .then(() => {
        exportStatus.textContent = "Local JSON copied.";
      })
      .catch(() => {
        exportStatus.textContent = "Copy unavailable. Export is shown in the text box.";
      });
  }
}

async function exportBackendData() {
  try {
    if (!authToken) {
      exportStatus.textContent = "Sign in before exporting backend data.";
      return;
    }
    const payload = await apiGet("/privacy/me/export");
    exportOutput.value = JSON.stringify(payload, null, 2);
    renderBackendExportSummary(payload);
    exportStatus.textContent = `Backend export loaded with ${payload.report_analyses?.length || 0} report explanation${(payload.report_analyses?.length || 0) === 1 ? "" : "s"}, ${payload.medications?.length || 0} medication${(payload.medications?.length || 0) === 1 ? "" : "s"}, and ${payload.care_plans?.length || 0} care plan${(payload.care_plans?.length || 0) === 1 ? "" : "s"}.`;
    addAuditEvent("backend_data_exported", "Backend privacy export loaded in the app.");
    renderAuditTrail();
  } catch {
    exportStatus.textContent = "Backend export failed. Check login and backend status.";
  }
}

async function checkBackendDataSummary() {
  try {
    if (!authToken) {
      exportStatus.textContent = "Sign in before checking backend data.";
      return;
    }
    const payload = await apiGet("/privacy/me/export-summary");
    exportOutput.value = "";
    renderBackendExportSummary(payload);
    const counts = payload.counts || {};
    exportStatus.textContent = `Safe backend summary loaded: ${counts.reports || 0} report${(counts.reports || 0) === 1 ? "" : "s"}, ${counts.report_analyses || 0} explanation${(counts.report_analyses || 0) === 1 ? "" : "s"}, and ${counts.care_plans || 0} care plan${(counts.care_plans || 0) === 1 ? "" : "s"}.`;
    addAuditEvent("backend_export_summary_checked", "Backend privacy export summary counts loaded in the app.");
    renderAuditTrail();
  } catch (error) {
    const status = getBackendErrorStatus(error);
    exportStatus.textContent = status === 404
      ? "Backend summary is not live yet. Wait for Render to finish deploying, then try again."
      : "Backend data summary failed. Check login and backend status.";
  }
}

function getBackendErrorStatus(error) {
  const match = String(error?.message || "").match(/Backend returned (\d+)/);
  return match ? Number(match[1]) : 0;
}

function renderBackendExportSummary(payload) {
  if (!exportSummary) return;
  const counts = payload.counts || {
    patients: payload.patients?.length || 0,
    reports: payload.reports?.length || 0,
    report_analyses: payload.report_analyses?.length || 0,
    medications: payload.medications?.length || 0,
    intakes: payload.intakes?.length || 0,
    care_plans: payload.care_plans?.length || 0,
    consent_records: payload.consent_records?.length || 0,
    subscriptions: payload.subscriptions?.length || 0,
    notifications: payload.notifications?.length || 0,
    audit_events: payload.audit_events?.length || 0,
  };
  const items = [
    ["Patients", counts.patients || 0, "Profile records"],
    ["Reports", counts.reports || 0, "Report metadata only"],
    ["Explanations", counts.report_analyses || 0, "Saved report analyses"],
    ["Medications", counts.medications || 0, "Medication notes"],
    ["Intakes", counts.intakes || 0, "Health intake records"],
    ["Care plans", counts.care_plans || 0, "Educational care plans"],
    ["Consent", counts.consent_records || 0, "Consent history"],
    ["Subscriptions", counts.subscriptions || 0, "Subscription records"],
    ["Notifications", counts.notifications || 0, "Notification choices"],
    ["Audit", counts.audit_events || 0, "Recent audit events"],
  ];
  exportSummary.innerHTML = items.map(([label, count, detail]) => `
    <article class="${Number(count) ? "complete" : "pending"}">
      <strong>${escapeHtml(String(count))}</strong>
      <span>${escapeHtml(label)} · ${escapeHtml(detail)}</span>
    </article>
  `).join("");
}

async function requestBackendDataDeletion() {
  try {
    if (!authToken) {
      exportStatus.textContent = "Sign in before requesting backend deletion.";
      return;
    }
    const confirmed = window.confirm("Submit a backend data deletion request for this signed-in account?");
    if (!confirmed) {
      exportStatus.textContent = "Deletion request cancelled.";
      return;
    }
    const response = await apiPost("/privacy/me/delete-request", {
      reason: "User requested deletion from FollowThrough Health web app.",
    });
    exportStatus.textContent = `Deletion request submitted: ${response.id}.`;
    addAuditEvent("backend_deletion_requested", `Backend deletion request submitted: ${response.id}.`);
    renderAuditTrail();
  } catch {
    exportStatus.textContent = "Deletion request failed. Check login and backend status.";
  }
}

function initializeSymptomDate() {
  const dateInput = document.querySelector("#symptom-date");
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().slice(0, 10);
  }
}

function getSymptomTimeline() {
  try {
    return JSON.parse(localStorage.getItem("carewiseSymptomTimeline") || "[]");
  } catch {
    return [];
  }
}

function getSymptomForm() {
  return {
    id: `symptom-${Date.now()}`,
    date: document.querySelector("#symptom-date")?.value || new Date().toISOString().slice(0, 10),
    name: document.querySelector("#symptom-name")?.value.trim() || "",
    change: document.querySelector("#symptom-change")?.value || "Same",
    severity: document.querySelector("#symptom-severity")?.value || "Moderate",
    notes: document.querySelector("#symptom-notes")?.value.trim() || "",
    createdAt: new Date().toISOString(),
  };
}

function fillSampleSymptom() {
  document.querySelector("#symptom-date").value = new Date().toISOString().slice(0, 10);
  document.querySelector("#symptom-name").value = "Fatigue after poor sleep";
  document.querySelector("#symptom-change").value = "Same";
  document.querySelector("#symptom-severity").value = "Moderate";
  document.querySelector("#symptom-notes").value = "Started this week after several late nights. No emergency warning signs reported in this sample.";
  symptomStatus.textContent = "Sample symptom entry filled. Save it when ready.";
}

function getSymptomNextStep(entry) {
  const urgentText = `${entry.name} ${entry.notes}`.toLowerCase();
  const urgentMatches = emergencyGuidanceRules
    .filter((rule) => rule.terms.some((term) => (
      urgentText.includes(term)
      && !urgentText.includes(`no ${term}`)
      && !urgentText.includes(`denies ${term}`)
      && !urgentText.includes(`without ${term}`)
    )))
    .map((rule) => rule.label);
  if (entry.severity === "Severe" || entry.change === "Worse" || urgentMatches.length) {
    return "Use urgent care, emergency services, or a licensed clinician for severe, new, unusual, or fast-worsening symptoms.";
  }
  if (entry.change === "New") return "Track start date/time, triggers, medicines, and related symptoms; ask a clinician if it persists or feels concerning.";
  if (entry.change === "Resolved") return "Keep the note for context and mention it if symptoms return.";
  return "Bring this timeline entry to the next check-in or care conversation if it continues.";
}

function saveSymptomEntry() {
  const entry = getSymptomForm();
  if (!entry.name && !entry.notes) {
    symptomStatus.textContent = "Add a symptom or notes before saving.";
    return;
  }
  const timeline = getSymptomTimeline();
  timeline.unshift(entry);
  localStorage.setItem("carewiseSymptomTimeline", JSON.stringify(timeline.slice(0, 30)));
  document.querySelector("#symptom-name").value = "";
  document.querySelector("#symptom-notes").value = "";
  symptomStatus.textContent = `${entry.name || "Symptom entry"} saved locally. Use urgent care for severe or fast-worsening symptoms.`;
  addAuditEvent("symptom_entry_saved", `${entry.change} ${entry.severity.toLowerCase()} symptom entry saved.`);
  renderSymptomTimeline();
  renderAuditTrail();
}

function renderSymptomTimeline() {
  if (!symptomList) return;
  const timeline = getSymptomTimeline();
  if (!timeline.length) {
    symptomList.innerHTML = "<p>No symptom timeline entries yet.</p>";
    return;
  }
  symptomList.innerHTML = `
    <article class="symptom-summary">
      <strong>${escapeHtml(timeline.length)} timeline entr${timeline.length === 1 ? "y" : "ies"}</strong>
      <span>${escapeHtml(timeline.filter((item) => item.severity === "Severe" || item.change === "Worse").length)} need attention</span>
    </article>
    ${timeline.map((entry) => `
      <article>
        <div>
          <strong>${escapeHtml(entry.name || "Symptom entry")}</strong>
          <span>${escapeHtml(entry.change)} · ${escapeHtml(entry.severity)}</span>
        </div>
        <p>${escapeHtml(entry.date || "No date saved.")}${entry.notes ? ` · ${escapeHtml(entry.notes)}` : ""}</p>
        <small>${escapeHtml(getSymptomNextStep(entry))}</small>
      </article>
    `).join("")}
  `;
}

function getSymptomTimelineText() {
  const timeline = getSymptomTimeline();
  if (!timeline.length) return "FollowThrough Health symptom timeline\nNo symptom timeline entries yet.";
  return [
    "FollowThrough Health symptom timeline",
    `Generated: ${new Date().toLocaleString()}`,
    "Safety: this is a symptom note log only. Severe, new, unusual, or fast-worsening symptoms should use urgent care, emergency services, or a licensed clinician.",
    "",
    ...timeline.map((entry, index) => [
      `${index + 1}. ${entry.name || "Symptom entry"}`,
      `Date: ${entry.date || "No date saved."}`,
      `Change: ${entry.change}`,
      `Severity: ${entry.severity}`,
      `Notes: ${entry.notes || "No notes saved."}`,
      `Next step: ${getSymptomNextStep(entry)}`,
    ].join("\n")),
  ].join("\n\n");
}

function copySymptomTimeline() {
  const text = getSymptomTimelineText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      symptomStatus.textContent = "Symptom timeline copied.";
    })
    .catch(() => {
      symptomStatus.textContent = "Copy unavailable. Use local JSON export to save the symptom timeline.";
    });
}

function initializeCheckinDate() {
  const weekInput = document.querySelector("#checkin-week");
  if (weekInput && !weekInput.value) {
    weekInput.value = new Date().toISOString().slice(0, 10);
  }
}

function getCheckinForm() {
  return {
    id: `checkin-${Date.now()}`,
    createdAt: new Date().toISOString(),
    weekOf: document.querySelector("#checkin-week").value,
    symptoms: document.querySelector("#checkin-symptoms").value,
    meals: document.querySelector("#checkin-meals").value,
    exercise: document.querySelector("#checkin-exercise").value,
    sleep: document.querySelector("#checkin-sleep").value,
    meds: document.querySelector("#checkin-meds").value,
    mood: document.querySelector("#checkin-mood").value,
    notes: document.querySelector("#checkin-notes").value.trim(),
  };
}

function fillSampleCheckin() {
  document.querySelector("#checkin-week").value = new Date().toISOString().slice(0, 10);
  document.querySelector("#checkin-symptoms").value = "better";
  document.querySelector("#checkin-meals").value = "3-4";
  document.querySelector("#checkin-exercise").value = "31-90";
  document.querySelector("#checkin-sleep").value = "okay";
  document.querySelector("#checkin-meds").value = "mostly";
  document.querySelector("#checkin-mood").value = "middle";
  document.querySelector("#checkin-notes").value = "Walked after dinner three times, swapped two fast-food meals for home meals, still struggling with late-night sleep.";
  checkinStatus.textContent = "Sample check-in filled. Review it, then save.";
}

function getCheckins() {
  try {
    return JSON.parse(localStorage.getItem("carewiseCheckins") || "[]");
  } catch {
    return [];
  }
}

function saveCheckin() {
  const checkins = getCheckins();
  checkins.unshift(getCheckinForm());
  localStorage.setItem("carewiseCheckins", JSON.stringify(checkins.slice(0, 16)));
  document.querySelector("#checkin-notes").value = "";
  checkinStatus.textContent = "Weekly check-in saved on this device.";
  renderCheckins();
}

function renderCheckins() {
  const checkins = getCheckins();
  if (!checkins.length) {
    checkinHistory.innerHTML = "<p>No check-ins yet.</p>";
    return;
  }
  checkinHistory.innerHTML = `
    <article class="trend-card">
      <strong>Trend summary</strong>
      <p>${escapeHtml(buildTrendSummary(checkins))}</p>
    </article>
    ${checkins.map(renderCheckinRow).join("")}
  `;
}

function renderCheckinRow(checkin) {
  const week = checkin.weekOf || new Date(checkin.createdAt).toLocaleDateString();
  const symptomLabel = `${checkin.symptoms} symptoms`;
  return `
    <article class="saved-plan-row">
      <div class="saved-plan-top">
        <div>
          <strong>Week of ${escapeHtml(week)}</strong>
          <span>${escapeHtml(symptomLabel)} · ${escapeHtml(checkin.exercise)} exercise</span>
        </div>
        <b>${escapeHtml(checkin.mood)} mood</b>
      </div>
      <div class="saved-plan-meta">
        <span>Meals ${escapeHtml(checkin.meals)}</span>
        <span>Sleep ${escapeHtml(checkin.sleep)}</span>
        <span>Meds ${escapeHtml(checkin.meds)}</span>
      </div>
      ${checkin.notes ? `<p>${escapeHtml(checkin.notes)}</p>` : ""}
    </article>
  `;
}

function buildTrendSummary(checkins) {
  const recent = checkins.slice(0, 4);
  const worseSymptoms = recent.filter((item) => item.symptoms === "worse").length;
  const lowMeds = recent.filter((item) => ["missed_many", "missed_some"].includes(item.meds)).length;
  const lowSleep = recent.filter((item) => item.sleep === "poor").length;
  const strongExercise = recent.filter((item) => ["91-150", "150+"].includes(item.exercise)).length;
  const messages = [];

  if (worseSymptoms >= 2) messages.push("Symptoms worsened in multiple recent check-ins; schedule clinician review.");
  if (lowMeds >= 2) messages.push("Medication adherence is a barrier; use refill/reminder support and ask a clinician/pharmacist for help.");
  if (lowSleep >= 2) messages.push("Sleep is repeatedly poor; review caffeine, routine, stress, and possible medical causes.");
  if (strongExercise >= 2) messages.push("Exercise consistency is improving; keep progression gradual and safe.");
  if (!messages.length) messages.push("No major negative trend detected. Keep tracking weekly so patterns become clearer.");

  return messages.join(" ");
}

function getGoals() {
  try {
    return JSON.parse(localStorage.getItem("carewiseGoals") || "[]");
  } catch {
    return [];
  }
}

function getGoalForm() {
  return {
    id: `goal-${Date.now()}`,
    title: document.querySelector("#goal-title-input")?.value.trim() || "",
    category: document.querySelector("#goal-category")?.value || "Food",
    target: document.querySelector("#goal-target")?.value.trim() || "",
    progress: document.querySelector("#goal-progress")?.value || "Started",
    priority: document.querySelector("#goal-priority")?.value || "Medium",
    notes: document.querySelector("#goal-notes")?.value.trim() || "",
    createdAt: new Date().toISOString(),
  };
}

function fillSampleGoal() {
  document.querySelector("#goal-title-input").value = "Walk after dinner 3 days";
  document.querySelector("#goal-category").value = "Movement";
  document.querySelector("#goal-target").value = "10-15 minutes after dinner on 3 days";
  document.querySelector("#goal-progress").value = "Started";
  document.querySelector("#goal-priority").value = "Medium";
  document.querySelector("#goal-notes").value = "Keep it gentle. Stop and seek care for chest pain, severe shortness of breath, fainting, or fast-worsening symptoms.";
  goalStatus.textContent = "Sample weekly goal filled. Save it when ready.";
}

function saveGoal() {
  const goal = getGoalForm();
  if (!goal.title) {
    goalStatus.textContent = "Add a goal before saving.";
    return;
  }
  const goals = getGoals();
  goals.unshift(goal);
  localStorage.setItem("carewiseGoals", JSON.stringify(goals.slice(0, 24)));
  document.querySelector("#goal-title-input").value = "";
  document.querySelector("#goal-target").value = "";
  document.querySelector("#goal-notes").value = "";
  goalStatus.textContent = `${goal.title} saved locally. Review goals with a qualified professional when needed.`;
  addAuditEvent("goal_saved", `${goal.category} goal saved: ${goal.title}.`);
  renderGoals();
  renderAuditTrail();
}

function getGoalNextStep(goal) {
  if (goal.progress === "Blocked") return "Identify the barrier and ask a clinician, nutritionist, pharmacist, or care team member for help if health-related.";
  if (goal.progress === "Done") return "Keep it realistic. Consider maintaining the habit before increasing intensity.";
  if (goal.priority === "High") return "Review this goal during the next care conversation before making major changes.";
  if (goal.category === "Medication question") return "Prepare this as a question for a clinician or pharmacist. Do not change medication without professional guidance.";
  if (goal.category === "Report follow-up") return "Bring the report and FollowThrough Health summary to the next appointment or review.";
  return "Track progress during the next weekly check-in.";
}

function renderGoals() {
  if (!goalList) return;
  const goals = getGoals();
  if (!goals.length) {
    goalList.innerHTML = "<p>No weekly goals saved yet.</p>";
    return;
  }
  goalList.innerHTML = `
    <article class="goal-summary">
      <strong>${escapeHtml(goals.filter((goal) => goal.progress === "Done").length)}/${escapeHtml(goals.length)} done</strong>
      <span>${escapeHtml(goals.filter((goal) => goal.progress === "Blocked").length)} blocked · ${escapeHtml(goals.filter((goal) => goal.priority === "High").length)} high priority</span>
    </article>
    ${goals.map((goal) => `
      <article>
        <div>
          <strong>${escapeHtml(goal.title)}</strong>
          <span>${escapeHtml(goal.category)} · ${escapeHtml(goal.progress)}</span>
        </div>
        <p>${escapeHtml(goal.target || "No target saved.")}</p>
        ${goal.notes ? `<p>${escapeHtml(goal.notes)}</p>` : ""}
        <small>${escapeHtml(goal.priority)} priority · ${escapeHtml(getGoalNextStep(goal))}</small>
      </article>
    `).join("")}
  `;
}

function getGoalPlanText() {
  const goals = getGoals();
  if (!goals.length) return "FollowThrough Health weekly goals\nNo weekly goals saved yet.";
  return [
    "FollowThrough Health weekly goals",
    `Generated: ${new Date().toLocaleString()}`,
    "Safety: goals are habit and preparation support only. Do not change treatment, medication, or urgent care decisions based only on this app.",
    "",
    ...goals.map((goal, index) => [
      `${index + 1}. ${goal.title}`,
      `Category: ${goal.category}`,
      `Target: ${goal.target || "No target saved."}`,
      `Progress: ${goal.progress}`,
      `Priority: ${goal.priority}`,
      `Notes: ${goal.notes || "No notes saved."}`,
      `Next step: ${getGoalNextStep(goal)}`,
    ].join("\n")),
  ].join("\n\n");
}

function copyGoals() {
  const text = getGoalPlanText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      goalStatus.textContent = "Weekly goals copied.";
    })
    .catch(() => {
      goalStatus.textContent = "Copy unavailable. Use local JSON export to save weekly goals.";
    });
}

function getBarriers() {
  try {
    return JSON.parse(localStorage.getItem("carewiseBarriers") || "[]");
  } catch {
    return [];
  }
}

function getBarrierForm() {
  return {
    id: `barrier-${Date.now()}`,
    type: document.querySelector("#barrier-type")?.value || "Time",
    impact: document.querySelector("#barrier-impact")?.value || "Medium",
    relatedGoal: document.querySelector("#barrier-goal")?.value.trim() || "",
    supportStep: document.querySelector("#barrier-step")?.value.trim() || "",
    notes: document.querySelector("#barrier-notes")?.value.trim() || "",
    createdAt: new Date().toISOString(),
  };
}

function fillSampleBarrier() {
  document.querySelector("#barrier-type").value = "Time";
  document.querySelector("#barrier-impact").value = "Medium";
  document.querySelector("#barrier-goal").value = "Walk after dinner 3 days";
  document.querySelector("#barrier-step").value = "Plan two 10-minute walks after dinner and one weekend walk.";
  document.querySelector("#barrier-notes").value = "Busy week made longer walks unrealistic. Keep the goal smaller and easier to repeat.";
  barrierStatus.textContent = "Sample barrier filled. Save it when ready.";
}

function getBarrierSupportSuggestion(barrier) {
  if (barrier.type === "Cost") return "Ask about lower-cost options, community resources, pharmacy discounts, or benefit coverage before spending more.";
  if (barrier.type === "Food access") return "Plan shelf-stable, affordable, culturally familiar options and ask local support programs if needed.";
  if (barrier.type === "Transportation") return "Prepare telehealth, ride support, or nearby clinic options when appropriate.";
  if (barrier.type === "Medication concern" || barrier.type === "Side effects") return "Contact a clinician or pharmacist before changing, stopping, or restarting medication.";
  if (barrier.type === "Motivation or stress") return "Shrink the goal and add social support; seek professional help for severe distress or safety concerns.";
  if (barrier.type === "Technology issue") return "Use support inbox and keep an offline note until sync or notifications are ready.";
  if (barrier.impact === "High") return "Bring this barrier to the next clinician, nutritionist, or care-team conversation.";
  return "Choose one smaller support step for the next weekly check-in.";
}

function saveBarrier() {
  const barrier = getBarrierForm();
  if (!barrier.relatedGoal && !barrier.notes) {
    barrierStatus.textContent = "Add a related goal or notes before saving.";
    return;
  }
  const barriers = getBarriers();
  barriers.unshift(barrier);
  localStorage.setItem("carewiseBarriers", JSON.stringify(barriers.slice(0, 24)));
  document.querySelector("#barrier-goal").value = "";
  document.querySelector("#barrier-step").value = "";
  document.querySelector("#barrier-notes").value = "";
  barrierStatus.textContent = `${barrier.type} barrier saved locally. Use it to make the next goal more realistic.`;
  addAuditEvent("barrier_saved", `${barrier.type} barrier saved with ${barrier.impact} impact.`);
  renderBarriers();
  renderAuditTrail();
}

function renderBarriers() {
  if (!barrierList) return;
  const barriers = getBarriers();
  if (!barriers.length) {
    barrierList.innerHTML = "<p>No barriers saved yet.</p>";
    return;
  }
  barrierList.innerHTML = `
    <article class="barrier-summary">
      <strong>${escapeHtml(barriers.length)} barrier${barriers.length === 1 ? "" : "s"}</strong>
      <span>${escapeHtml(barriers.filter((item) => item.impact === "High").length)} high impact · ${escapeHtml(new Set(barriers.map((item) => item.type)).size)} type${new Set(barriers.map((item) => item.type)).size === 1 ? "" : "s"}</span>
    </article>
    ${barriers.map((barrier) => `
      <article>
        <div>
          <strong>${escapeHtml(barrier.type)}</strong>
          <span>${escapeHtml(barrier.impact)} impact</span>
        </div>
        <p>${escapeHtml(barrier.relatedGoal || "No related goal saved.")}</p>
        ${barrier.supportStep ? `<p>${escapeHtml(barrier.supportStep)}</p>` : ""}
        ${barrier.notes ? `<p>${escapeHtml(barrier.notes)}</p>` : ""}
        <small>${escapeHtml(getBarrierSupportSuggestion(barrier))}</small>
      </article>
    `).join("")}
  `;
}

function getBarrierPlanText() {
  const barriers = getBarriers();
  if (!barriers.length) return "FollowThrough Health barriers\nNo barriers saved yet.";
  return [
    "FollowThrough Health barrier support tracker",
    `Generated: ${new Date().toLocaleString()}`,
    "Safety: barrier notes help prepare support conversations. They are not emergency, financial, insurance, medication, or treatment advice.",
    "",
    ...barriers.map((barrier, index) => [
      `${index + 1}. ${barrier.type}`,
      `Impact: ${barrier.impact}`,
      `Related goal: ${barrier.relatedGoal || "No related goal saved."}`,
      `Support step: ${barrier.supportStep || "No support step saved."}`,
      `Notes: ${barrier.notes || "No notes saved."}`,
      `Suggested next step: ${getBarrierSupportSuggestion(barrier)}`,
    ].join("\n")),
  ].join("\n\n");
}

function copyBarriers() {
  const text = getBarrierPlanText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      barrierStatus.textContent = "Barrier support plan copied.";
    })
    .catch(() => {
      barrierStatus.textContent = "Copy unavailable. Use local JSON export to save barriers.";
    });
}

function getReminders() {
  try {
    return JSON.parse(localStorage.getItem("carewiseReminders") || "[]");
  } catch {
    return [];
  }
}

function getReminderForm() {
  return {
    id: `reminder-${Date.now()}`,
    title: document.querySelector("#reminder-title-input")?.value.trim() || "",
    type: document.querySelector("#reminder-type")?.value || "Check-in",
    frequency: document.querySelector("#reminder-frequency")?.value || "Weekly",
    startDate: document.querySelector("#reminder-date")?.value || new Date().toISOString().slice(0, 10),
    notes: document.querySelector("#reminder-notes")?.value.trim() || "",
    createdAt: new Date().toISOString(),
  };
}

function fillSampleReminder() {
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  document.querySelector("#reminder-title-input").value = "Weekly FollowThrough Health check-in";
  document.querySelector("#reminder-type").value = "Check-in";
  document.querySelector("#reminder-frequency").value = "Weekly";
  document.querySelector("#reminder-date").value = nextWeek.toISOString().slice(0, 10);
  document.querySelector("#reminder-notes").value = "Review meals, walking, sleep, medication barriers, and any new symptoms before changing the plan.";
  reminderStatus.textContent = "Sample reminder filled. Save it when ready.";
}

function saveReminder() {
  const reminder = getReminderForm();
  if (!reminder.title) {
    reminderStatus.textContent = "Add a reminder name before saving.";
    return;
  }
  const reminders = getReminders();
  reminders.unshift(reminder);
  localStorage.setItem("carewiseReminders", JSON.stringify(reminders.slice(0, 24)));
  trackUsage("reminder_created");
  document.querySelector("#reminder-title-input").value = "";
  document.querySelector("#reminder-notes").value = "";
  reminderStatus.textContent = `${reminder.title} saved locally. Real notifications can be connected later.`;
  addAuditEvent("reminder_saved", `${reminder.title} reminder saved for ${reminder.frequency.toLowerCase()} follow-up.`);
  renderReminders();
  renderAuditTrail();
}

function renderReminders() {
  if (!reminderList) return;
  const reminders = getReminders();
  if (!reminders.length) {
    reminderList.innerHTML = "<p>No reminders planned yet.</p>";
    return;
  }
  reminderList.innerHTML = reminders.map((reminder) => `
    <article>
      <div>
        <strong>${escapeHtml(reminder.title)}</strong>
        <span>${escapeHtml(reminder.type)} · ${escapeHtml(reminder.frequency)}</span>
      </div>
      <p>${escapeHtml(reminder.notes || "No notes saved.")}</p>
      <small>Starts ${escapeHtml(reminder.startDate)} · Local-only reminder plan</small>
    </article>
  `).join("");
}

function getReminderPlanText() {
  const reminders = getReminders();
  if (!reminders.length) return "FollowThrough Health reminder plan\nNo reminders planned yet.";
  return [
    "FollowThrough Health reminder plan",
    `Generated: ${new Date().toLocaleString()}`,
    "Scope: local planning only. This MVP does not send push, email, or SMS reminders yet.",
    "",
    ...reminders.map((reminder, index) => [
      `${index + 1}. ${reminder.title}`,
      `Type: ${reminder.type}`,
      `Frequency: ${reminder.frequency}`,
      `Start date: ${reminder.startDate}`,
      `Notes: ${reminder.notes || "No notes saved."}`,
    ].join("\n")),
  ].join("\n\n");
}

function copyReminders() {
  const text = getReminderPlanText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      reminderStatus.textContent = "Reminder plan copied.";
    })
    .catch(() => {
      reminderStatus.textContent = "Copy unavailable. Use local JSON export to save reminders.";
    });
}

function initializeMonthlyCalendarDate() {
  const input = document.querySelector("#monthly-calendar-start");
  if (input && !input.value) input.value = new Date().toISOString().slice(0, 10);
}

function getMonthlyCalendars() {
  try {
    return JSON.parse(localStorage.getItem("carewiseMonthlyCalendars") || "[]");
  } catch {
    return [];
  }
}

function fillSampleMonthlyCalendar() {
  document.querySelector("#monthly-calendar-start").value = new Date().toISOString().slice(0, 10);
  document.querySelector("#monthly-calendar-focus").value = "Balanced follow-up";
  document.querySelector("#monthly-calendar-day").value = "Wednesday";
  document.querySelector("#monthly-calendar-notes").value = "Review meal plan, medication questions, lab values, and visit brief before the next care conversation.";
  monthlyCalendarStatus.textContent = "Sample monthly calendar settings filled. Build the calendar when ready.";
}

function getCalendarWeekStart(startDate, offsetWeeks) {
  const date = new Date(`${startDate}T00:00:00`);
  date.setDate(date.getDate() + offsetWeeks * 7);
  return date.toISOString().slice(0, 10);
}

function getMonthlyCalendarInputs() {
  return {
    startDate: document.querySelector("#monthly-calendar-start")?.value || new Date().toISOString().slice(0, 10),
    focus: document.querySelector("#monthly-calendar-focus")?.value || "Balanced follow-up",
    checkinDay: document.querySelector("#monthly-calendar-day")?.value || "Wednesday",
    notes: document.querySelector("#monthly-calendar-notes")?.value.trim() || "",
  };
}

function buildMonthlyTasks(inputs) {
  const goals = getGoals();
  const labs = getLabTrends();
  const meds = getMedications();
  const mealPlans = getMealPlans();
  const safetyCheck = getLatestSafetyCheck();
  const visitBrief = getLatestVisitBrief();
  const reports = getReportHistory();
  const weeks = [
    {
      title: "Week 1: collect and confirm",
      tasks: [
        goals.length ? `Choose one priority goal: ${goals[0].title}.` : "Choose one small food, movement, sleep, or appointment-prep goal.",
        meds.length ? "Check medication list, refill dates, side-effect notes, and pharmacy questions." : "Add medication and supplement list with dose and timing.",
        labs.length ? "Mark lab values that need clarification and keep the original report ready." : "Upload or enter key lab values from the report.",
      ],
    },
    {
      title: "Week 2: routine and barriers",
      tasks: [
        mealPlans.length ? "Use the saved meal plan for 3-4 realistic days, then note what was hard." : "Build a simple meal plan for budget, diet style, and prep time.",
        "Save a check-in for meals, movement, sleep, medication adherence, mood, and barriers.",
        "Adjust goals smaller if time, cost, food access, transportation, or stress blocks progress.",
      ],
    },
    {
      title: "Week 3: safety and follow-up",
      tasks: [
        safetyCheck ? "Review the saved safety checklist before changing medicines, supplements, foods, or routines." : "Run the medication, allergy, and food safety checklist.",
        reports.length ? "Prepare report follow-up questions for a clinician or care team." : "Add report notes or upload a readable report if available.",
        "Confirm what symptoms should trigger urgent care or emergency services.",
      ],
    },
    {
      title: "Week 4: visit brief and next month",
      tasks: [
        visitBrief ? "Copy the latest clinician visit brief before the appointment or care call." : "Build the clinician visit brief.",
        `Do the monthly check-in on ${inputs.checkinDay}.`,
        "Decide which goal, lab, medication question, or food barrier carries into next month.",
      ],
    },
  ];
  if (inputs.focus === "Medication review") weeks[0].tasks.unshift("Prioritize pharmacist or clinician medication review this month.");
  if (inputs.focus === "Report follow-up") weeks[2].tasks.unshift("Prioritize lab/report questions and repeat-testing timing.");
  if (inputs.focus === "Food and movement") weeks[1].tasks.unshift("Prioritize meal prep, walking, strength, sleep, and realistic barriers.");
  if (inputs.focus === "Visit preparation") weeks[3].tasks.unshift("Prioritize visit brief, questions, records, insurance card, and support person notes.");
  return weeks.map((week, index) => ({
    ...week,
    weekOf: getCalendarWeekStart(inputs.startDate, index),
    tasks: week.tasks.slice(0, 5),
  }));
}

function buildMonthlyCalendar() {
  const inputs = getMonthlyCalendarInputs();
  const calendar = {
    id: `month-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...inputs,
    weeks: buildMonthlyTasks(inputs),
  };
  const calendars = getMonthlyCalendars();
  calendars.unshift(calendar);
  localStorage.setItem("carewiseMonthlyCalendars", JSON.stringify(calendars.slice(0, 12)));
  monthlyCalendarStatus.textContent = "4-week care calendar built.";
  addAuditEvent("monthly_calendar_built", `${calendar.focus} calendar built from ${calendar.startDate}.`);
  renderMonthlyCalendars();
  renderAuditTrail();
}

function renderMonthlyCalendars() {
  if (!monthlyCalendarList) return;
  const calendar = getMonthlyCalendars()[0];
  if (!calendar) {
    monthlyCalendarList.innerHTML = "<p>No monthly calendar generated yet.</p>";
    return;
  }
  monthlyCalendarList.innerHTML = `
    <article class="monthly-calendar-summary">
      <strong>${escapeHtml(calendar.focus)}</strong>
      <span>Starts ${escapeHtml(calendar.startDate)} · check-in ${escapeHtml(calendar.checkinDay)}</span>
    </article>
    ${calendar.weeks.map((week) => `
      <article>
        <div>
          <strong>${escapeHtml(week.title)}</strong>
          <span>Week of ${escapeHtml(week.weekOf)}</span>
        </div>
        <ul>${week.tasks.map((task) => `<li>${escapeHtml(task)}</li>`).join("")}</ul>
      </article>
    `).join("")}
  `;
}

function getMonthlyCalendarText() {
  const calendar = getMonthlyCalendars()[0];
  if (!calendar) return "FollowThrough Health monthly care calendar\nNo monthly calendar generated yet.";
  return [
    "FollowThrough Health 4-week care calendar",
    `Generated: ${new Date(calendar.createdAt).toLocaleString()}`,
    "Safety scope: planning support only. This is not a treatment plan, diagnosis, prescription, emergency care, or a replacement for licensed medical advice.",
    `Focus: ${calendar.focus}`,
    `Start date: ${calendar.startDate}`,
    `Check-in day: ${calendar.checkinDay}`,
    `Notes: ${calendar.notes || "No notes saved."}`,
    "",
    ...calendar.weeks.map((week) => [
      `${week.title} (${week.weekOf})`,
      ...week.tasks.map((task) => `- ${task}`),
    ].join("\n")),
  ].join("\n\n");
}

function copyMonthlyCalendar() {
  const text = getMonthlyCalendarText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      monthlyCalendarStatus.textContent = "Monthly calendar copied.";
    })
    .catch(() => {
      monthlyCalendarStatus.textContent = "Copy unavailable. Use local JSON export to save the calendar.";
    });
}

function getNavigationPrepItems() {
  try {
    return JSON.parse(localStorage.getItem("carewiseNavigationPrep") || "[]");
  } catch {
    return [];
  }
}

function getNavigationForm() {
  return {
    id: `navigation-${Date.now()}`,
    need: document.querySelector("#navigation-need")?.value || "Primary care",
    insurance: document.querySelector("#navigation-insurance")?.value || "Current insurance",
    location: document.querySelector("#navigation-location")?.value.trim() || "Not specified",
    timing: document.querySelector("#navigation-timing")?.value || "Routine",
    notes: document.querySelector("#navigation-notes")?.value.trim() || "",
    createdAt: new Date().toISOString(),
  };
}

function fillSampleNavigationPrep() {
  document.querySelector("#navigation-need").value = "Primary care";
  document.querySelector("#navigation-insurance").value = "Current insurance";
  document.querySelector("#navigation-location").value = document.querySelector("#location")?.value.trim() || "San Jose, CA";
  document.querySelector("#navigation-timing").value = "This week";
  document.querySelector("#navigation-notes").value = "Ask whether the clinic is in-network, whether labs and dietitian referrals are covered, and what symptoms should trigger urgent care.";
  navigationStatus.textContent = "Sample care navigation prep filled. Save it when ready.";
}

function saveNavigationPrep() {
  const item = getNavigationForm();
  const items = getNavigationPrepItems();
  items.unshift(item);
  localStorage.setItem("carewiseNavigationPrep", JSON.stringify(items.slice(0, 20)));
  navigationStatus.textContent = `${item.need} prep saved locally. Verify provider availability and coverage directly.`;
  document.querySelector("#navigation-notes").value = "";
  addAuditEvent("navigation_prep_saved", `${item.need} prep saved for ${item.location}.`);
  renderNavigationPrep();
  renderAuditTrail();
}

function getNavigationPrepChecklist(item) {
  const checklist = [
    "Confirm the provider accepts new patients.",
    "Verify insurance network, deductible, copay, referrals, and lab coverage directly with the plan.",
    "Bring medication list, allergies, recent reports, and FollowThrough Health summary.",
  ];
  if (item.insurance === "No insurance") checklist.push("Ask about community clinic, sliding-scale, cash-pay, pharmacy discount, and public program options.");
  if (item.insurance === "Comparing plans") checklist.push("Compare monthly premium, deductible, out-of-pocket max, medication coverage, and preferred clinic network.");
  if (item.timing === "Urgent today") checklist.push("Use urgent care, emergency services, or local emergency number for severe or fast-worsening symptoms.");
  return checklist;
}

function renderNavigationPrep() {
  if (!navigationList) return;
  const items = getNavigationPrepItems();
  if (!items.length) {
    navigationList.innerHTML = "<p>No care navigation prep saved yet.</p>";
    return;
  }
  navigationList.innerHTML = items.map((item) => `
    <article>
      <div>
        <strong>${escapeHtml(item.need)}</strong>
        <span>${escapeHtml(item.insurance)} · ${escapeHtml(item.timing)}</span>
      </div>
      <p>${escapeHtml(item.location)}${item.notes ? ` · ${escapeHtml(item.notes)}` : ""}</p>
      <ul>${getNavigationPrepChecklist(item).map((task) => `<li>${escapeHtml(task)}</li>`).join("")}</ul>
    </article>
  `).join("");
}

function getNavigationPrepText() {
  const items = getNavigationPrepItems();
  if (!items.length) return "FollowThrough Health care navigation prep\nNo care navigation prep saved yet.";
  return [
    "FollowThrough Health care navigation prep",
    `Generated: ${new Date().toLocaleString()}`,
    "Scope: preparation checklist only. FollowThrough Health does not verify live provider availability, insurance coverage, prices, or medical appropriateness.",
    "",
    ...items.map((item, index) => [
      `${index + 1}. ${item.need}`,
      `Insurance: ${item.insurance}`,
      `Location: ${item.location}`,
      `Timing: ${item.timing}`,
      `Notes: ${item.notes || "No notes saved."}`,
      "Checklist:",
      ...getNavigationPrepChecklist(item).map((task) => `- ${task}`),
    ].join("\n")),
  ].join("\n\n");
}

function copyNavigationPrep() {
  const text = getNavigationPrepText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      navigationStatus.textContent = "Care navigation prep copied.";
    })
    .catch(() => {
      navigationStatus.textContent = "Copy unavailable. Use local JSON export to save care navigation prep.";
    });
}

function getCareTeamContacts() {
  try {
    return JSON.parse(localStorage.getItem("carewiseCareTeamContacts") || "[]");
  } catch {
    return [];
  }
}

function getCareTeamForm() {
  return {
    id: `care-team-${Date.now()}`,
    name: document.querySelector("#care-team-name")?.value.trim() || "",
    role: document.querySelector("#care-team-role")?.value || "Primary care",
    contact: document.querySelector("#care-team-contact")?.value.trim() || "",
    action: document.querySelector("#care-team-action")?.value || "Call to schedule",
    notes: document.querySelector("#care-team-notes")?.value.trim() || "",
    createdAt: new Date().toISOString(),
  };
}

function fillSampleCareTeamContact() {
  document.querySelector("#care-team-name").value = "Primary care clinic";
  document.querySelector("#care-team-role").value = "Primary care";
  document.querySelector("#care-team-contact").value = "Patient portal or clinic phone";
  document.querySelector("#care-team-action").value = "Prepare visit questions";
  document.querySelector("#care-team-notes").value = "Ask which lab results need follow-up, whether dietitian referral is appropriate, and what symptoms should trigger urgent care.";
  careTeamStatus.textContent = "Sample care team contact filled. Save it when ready.";
}

function getCareTeamNextStep(contact) {
  if (contact.role === "Insurance/member services") return "Verify network, deductible, copay, prior authorization, referral rules, and covered labs directly with the plan.";
  if (contact.role === "Pharmacist") return "Ask medication, refill, side-effect, allergy, and interaction questions before changing anything.";
  if (contact.role === "Dietitian/nutritionist") return "Prepare food preferences, budget, culture, allergies, and barriers so recommendations are realistic.";
  if (contact.action === "Report follow-up") return "Bring the report, dates, symptoms, medications, and FollowThrough Health summary to the care conversation.";
  if (contact.action === "Medication question") return "Do not stop, start, or change medication without clinician or pharmacist guidance.";
  return "Confirm availability, accepted insurance, visit type, and what records to bring.";
}

function saveCareTeamContact() {
  const contact = getCareTeamForm();
  if (!contact.name && !contact.contact) {
    careTeamStatus.textContent = "Add a name/clinic or contact method before saving.";
    return;
  }
  const contacts = getCareTeamContacts();
  contacts.unshift(contact);
  localStorage.setItem("carewiseCareTeamContacts", JSON.stringify(contacts.slice(0, 30)));
  document.querySelector("#care-team-name").value = "";
  document.querySelector("#care-team-contact").value = "";
  document.querySelector("#care-team-notes").value = "";
  careTeamStatus.textContent = `${contact.name || contact.role} saved locally. Verify details directly before relying on them.`;
  addAuditEvent("care_team_contact_saved", `${contact.role} contact saved: ${contact.name || contact.contact}.`);
  renderCareTeamContacts();
  renderAuditTrail();
}

function renderCareTeamContacts() {
  if (!careTeamList) return;
  const contacts = getCareTeamContacts();
  if (!contacts.length) {
    careTeamList.innerHTML = "<p>No care team contacts saved yet.</p>";
    return;
  }
  careTeamList.innerHTML = `
    <article class="care-team-summary">
      <strong>${escapeHtml(contacts.length)} contact${contacts.length === 1 ? "" : "s"}</strong>
      <span>${escapeHtml(new Set(contacts.map((item) => item.role)).size)} role${new Set(contacts.map((item) => item.role)).size === 1 ? "" : "s"} saved</span>
    </article>
    ${contacts.map((contact) => `
      <article>
        <div>
          <strong>${escapeHtml(contact.name || contact.role)}</strong>
          <span>${escapeHtml(contact.role)} · ${escapeHtml(contact.action)}</span>
        </div>
        <p>${escapeHtml(contact.contact || "No contact method saved.")}</p>
        ${contact.notes ? `<p>${escapeHtml(contact.notes)}</p>` : ""}
        <small>${escapeHtml(getCareTeamNextStep(contact))}</small>
      </article>
    `).join("")}
  `;
}

function getCareTeamText() {
  const contacts = getCareTeamContacts();
  if (!contacts.length) return "FollowThrough Health care team contacts\nNo care team contacts saved yet.";
  return [
    "FollowThrough Health care team contacts",
    `Generated: ${new Date().toLocaleString()}`,
    "Safety: contacts and questions are preparation notes only. Verify credentials, availability, insurance network, and medical appropriateness directly.",
    "",
    ...contacts.map((contact, index) => [
      `${index + 1}. ${contact.name || contact.role}`,
      `Role: ${contact.role}`,
      `Contact: ${contact.contact || "No contact method saved."}`,
      `Next action: ${contact.action}`,
      `Questions/notes: ${contact.notes || "No notes saved."}`,
      `Suggested next step: ${getCareTeamNextStep(contact)}`,
    ].join("\n")),
  ].join("\n\n");
}

function copyCareTeamContacts() {
  const text = getCareTeamText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      careTeamStatus.textContent = "Care team contacts copied.";
    })
    .catch(() => {
      careTeamStatus.textContent = "Copy unavailable. Use local JSON export to save care team contacts.";
    });
}

function getVisitBriefs() {
  try {
    return JSON.parse(localStorage.getItem("carewiseVisitBriefs") || "[]");
  } catch {
    return [];
  }
}

function getLatestVisitBrief() {
  return getVisitBriefs()[0] || null;
}

function getVisitBriefReadinessItems() {
  const symptoms = getSymptomTimeline();
  const reports = getReportHistory();
  const labs = getLabTrends();
  const medications = getMedications();
  const safetyChecks = getSafetyChecks();
  const mealPlans = getMealPlans();
  const contacts = getCareTeamContacts();
  const goals = getGoals();
  const barriers = getBarriers();
  return [
    { label: "Symptoms", ready: symptoms.length > 0, detail: symptoms.length ? `${symptoms.length} saved` : "Add timeline" },
    { label: "Reports", ready: reports.length > 0, detail: reports.length ? `${reports.length} saved` : "Upload or paste" },
    { label: "Labs", ready: labs.length > 0, detail: labs.length ? `${labs.length} tracked` : "Add values" },
    { label: "Meds", ready: medications.length > 0, detail: medications.length ? `${medications.length} saved` : "Add list" },
    { label: "Safety", ready: safetyChecks.length > 0, detail: safetyChecks.length ? `${safetyChecks[0].items.length} items` : "Run check" },
    { label: "Meals", ready: mealPlans.length > 0, detail: mealPlans.length ? `${mealPlans.length} planned` : "Build plan" },
    { label: "Questions", ready: contacts.length + goals.length + barriers.length > 0, detail: `${contacts.length + goals.length + barriers.length} prompts` },
  ];
}

function addLocalItem(key, item, limit) {
  let items = [];
  try {
    items = JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    items = [];
  }
  items.unshift(item);
  localStorage.setItem(key, JSON.stringify(items.slice(0, limit)));
}

function addSampleVisitBriefData() {
  const profile = getProfile();
  if (!profile.name) {
    setProfile({
      name: "Demo Patient",
      sex: "not_specified",
      height: "5 ft 8 in",
      weight: "170 lb",
      conditions: "High cholesterol risk, fatigue after poor sleep",
      medications: "Atorvastatin 10 mg demo entry",
      allergies: "No allergies entered",
    });
    saveProfile();
  }
  if (!getSymptomTimeline().length) {
    addLocalItem("carewiseSymptomTimeline", {
      id: `symptom-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      name: "Fatigue after poor sleep",
      change: "Same",
      severity: "Moderate",
      notes: "Started this week after several late nights. No emergency warning signs reported in this sample.",
      createdAt: new Date().toISOString(),
    }, 30);
  }
  if (!getMedications().length) {
    addLocalItem("carewiseMedications", {
      id: `med-${Date.now()}`,
      createdAt: new Date().toISOString(),
      name: "Atorvastatin",
      dose: "10 mg",
      timing: "Evening",
      refill: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21).toISOString().slice(0, 10),
      notes: "Demo only. Ask a clinician or pharmacist before changing any medication.",
    }, 30);
  }
  if (!getReportHistory().length) {
    saveReportHistory({
      id: `local-report-${Date.now()}`,
      fileName: "Sample lipid panel notes",
      status: "local sample",
      riskLevel: "education_only",
      message: "Discuss cholesterol, sleep, nutrition, exercise, and medication questions with a licensed clinician.",
      nextSteps: [
        "Bring the original report to the visit.",
        "Ask which results need follow-up and when to repeat labs.",
      ],
      createdAt: new Date().toISOString(),
    });
  }
  if (!getLabTrends().length) {
    fillSampleLabTrends();
  }
  if (!getGoals().length) {
    addLocalItem("carewiseGoals", {
      id: `goal-${Date.now()}`,
      title: "Walk after dinner 3 days",
      category: "Movement",
      target: "10 minutes after dinner on Monday, Wednesday, and Saturday",
      progress: "Starting",
      priority: "Medium",
      notes: "Keep it realistic during a busy week.",
      createdAt: new Date().toISOString(),
    }, 24);
  }
  if (!getCareTeamContacts().length) {
    addLocalItem("carewiseCareTeamContacts", {
      id: `care-team-${Date.now()}`,
      name: "Primary care clinic",
      role: "Primary care",
      contact: "Patient portal or clinic phone",
      action: "Prepare visit questions",
      notes: "Ask which lab results need follow-up, whether dietitian referral is appropriate, and what symptoms should trigger urgent care.",
      createdAt: new Date().toISOString(),
    }, 30);
  }
  renderSymptomTimeline();
  renderMedications();
  renderReportHistory();
  renderGoals();
  renderCareTeamContacts();
  renderVisitBriefs();
  visitBriefStatus.textContent = "Sample visit data added. Build the brief when ready.";
  addAuditEvent("visit_brief_sample_added", "Sample visit preparation data added locally.");
  renderAuditTrail();
}

function getVisitBriefSnapshot() {
  const reports = getReportHistory();
  const labs = getLabTrends();
  const symptoms = getSymptomTimeline();
  const medications = getMedications();
  const safetyChecks = getSafetyChecks();
  const goals = getGoals();
  const barriers = getBarriers();
  const mealPlans = getMealPlans();
  const navigation = getNavigationPrepItems();
  const contacts = getCareTeamContacts();
  const checkins = getCheckins();
  const profile = getProfile();
  return {
    profile,
    reports: reports.slice(0, 3),
    labs: labs.slice(0, 8),
    symptoms: symptoms.slice(0, 5),
    medications: medications.slice(0, 8),
    safetyCheck: safetyChecks[0] || null,
    mealPlans: mealPlans.slice(0, 3),
    goals: goals.slice(0, 5),
    barriers: barriers.slice(0, 5),
    navigation: navigation.slice(0, 3),
    contacts: contacts.slice(0, 5),
    checkins: checkins.slice(0, 3),
  };
}

function getVisitBriefQuestions(snapshot) {
  const questions = [
    "Which findings or symptoms need follow-up, and what timing is appropriate?",
    "Are there any symptoms that should trigger urgent care or emergency services?",
  ];
  if (snapshot.reports.length) questions.push("Which report values matter most, and when should labs be repeated?");
  if (snapshot.labs.length) questions.push("Which tracked lab values need attention, repeat testing, lifestyle support, or medication review?");
  if (snapshot.medications.length || snapshot.profile.medications) questions.push("Should medication timing, refill plan, side effects, or interactions be reviewed with a clinician or pharmacist?");
  if (snapshot.safetyCheck) questions.push("Which safety checklist items should be reviewed by a clinician, pharmacist, or dietitian before changing habits or medications?");
  if (snapshot.mealPlans.length) questions.push("Is this meal and grocery plan appropriate for my labs, conditions, medications, allergies, budget, and schedule?");
  if (snapshot.goals.length) questions.push("Are the food, movement, sleep, and habit goals realistic for my health situation?");
  if (snapshot.barriers.length) questions.push("What support options could help with cost, time, food access, transportation, or stress barriers?");
  if (snapshot.navigation.length) questions.push("Do I need a referral, specialist, dietitian, pharmacy review, or insurance-network check?");
  return questions.slice(0, 8);
}

function buildVisitBriefText(snapshot) {
  const name = snapshot.profile.name || "Patient";
  const reportLines = snapshot.reports.length
    ? snapshot.reports.map((report) => `- ${report.fileName || report.id}: ${report.riskLevel || report.status || "saved"}${report.message ? `; ${report.message}` : ""}`)
    : ["- No reports saved yet."];
  const symptomLines = snapshot.symptoms.length
    ? snapshot.symptoms.map((item) => `- ${item.date || "No date"}: ${item.name || "Symptom entry"} (${item.change}, ${item.severity}). ${item.notes || "No notes saved."}`)
    : ["- No symptom timeline saved yet."];
  const labLines = snapshot.labs.length
    ? snapshot.labs.map((lab) => `- ${lab.date || "No date"}: ${lab.test || "Lab"} ${lab.value || "No value"} ${lab.unit || ""} (${lab.flag || "Not sure"}). ${lab.notes || getLabTrendSuggestion(lab)}`.trim())
    : ["- No lab values tracked yet."];
  const medicationLines = snapshot.medications.length
    ? snapshot.medications.map((med) => `- ${med.name}${med.dose ? `, ${med.dose}` : ""}${med.timing ? `, ${med.timing}` : ""}. ${med.notes || "No notes saved."}`)
    : [`- ${snapshot.profile.medications || "No medication list saved yet."}`];
  const safetyLines = snapshot.safetyCheck?.items?.length
    ? snapshot.safetyCheck.items.slice(0, 6).map((item) => `- ${item.topic} (${item.level}): ${item.action}`)
    : ["- No medication, allergy, and food safety checklist generated yet."];
  const mealPlanLines = snapshot.mealPlans.length
    ? snapshot.mealPlans.map((plan) => `- ${getDietStyleLabel(plan.preferences.dietStyle)}; ${plan.preferences.priority}; ${plan.preferences.prepTime} prep. ${plan.meals?.[0] || "No meal detail saved."}`)
    : ["- No meal and grocery plan saved yet."];
  const goalLines = snapshot.goals.length
    ? snapshot.goals.map((goal) => `- ${goal.title}: ${goal.target || "No target saved."} (${goal.progress || "progress not set"})`)
    : ["- No weekly goals saved yet."];
  const barrierLines = snapshot.barriers.length
    ? snapshot.barriers.map((barrier) => `- ${barrier.type}: ${barrier.relatedGoal || "No related goal"}; ${barrier.supportStep || barrier.notes || "No support step saved."}`)
    : ["- No barriers saved yet."];
  const contactLines = snapshot.contacts.length
    ? snapshot.contacts.map((contact) => `- ${contact.name || contact.role}: ${contact.action}. ${contact.notes || contact.contact || "No notes saved."}`)
    : ["- No care-team questions saved yet."];
  const checkinLines = snapshot.checkins.length
    ? snapshot.checkins.map((checkin) => `- ${checkin.week || "No date"}: symptoms ${checkin.symptoms || "not set"}, meals ${checkin.meals || "not set"}, exercise ${checkin.exercise || "not set"}, sleep ${checkin.sleep || "not set"}. ${checkin.notes || ""}`)
    : ["- No check-ins saved yet."];
  return [
    "FollowThrough Health clinician visit brief",
    `Generated: ${new Date().toLocaleString()}`,
    "Safety scope: preparation support only. This is not a diagnosis, cure, prescription, emergency service, or insurance verification.",
    "",
    `Patient: ${name}`,
    `Known conditions/concerns: ${snapshot.profile.conditions || "Not entered"}`,
    `Allergies: ${snapshot.profile.allergies || "Not entered"}`,
    "",
    "Reports to discuss:",
    ...reportLines,
    "",
    "Lab values to review:",
    ...labLines,
    "",
    "Symptom timeline:",
    ...symptomLines,
    "",
    "Medication list to verify:",
    ...medicationLines,
    "",
    "Safety checklist to review:",
    ...safetyLines,
    "",
    "Meal plan to review:",
    ...mealPlanLines,
    "",
    "Recent check-ins:",
    ...checkinLines,
    "",
    "Goals and barriers:",
    ...goalLines,
    ...barrierLines,
    "",
    "Care-team notes/questions:",
    ...contactLines,
    "",
    "Questions to ask:",
    ...getVisitBriefQuestions(snapshot).map((question) => `- ${question}`),
    "",
    "Bring: original reports, medication bottles/list, allergy list, symptom timeline, insurance card if available, and this summary.",
  ].join("\n");
}

function buildVisitBrief() {
  const snapshot = getVisitBriefSnapshot();
  const text = buildVisitBriefText(snapshot);
  const brief = {
    id: `visit-brief-${Date.now()}`,
    createdAt: new Date().toISOString(),
    patientName: snapshot.profile.name || "Patient",
    counts: {
      reports: snapshot.reports.length,
      labs: snapshot.labs.length,
      symptoms: snapshot.symptoms.length,
      medications: snapshot.medications.length,
      safetyItems: snapshot.safetyCheck?.items?.length || 0,
      mealPlans: snapshot.mealPlans.length,
      goals: snapshot.goals.length,
      barriers: snapshot.barriers.length,
      contacts: snapshot.contacts.length,
    },
    questions: getVisitBriefQuestions(snapshot),
    text,
  };
  const briefs = getVisitBriefs();
  briefs.unshift(brief);
  localStorage.setItem("carewiseVisitBriefs", JSON.stringify(briefs.slice(0, 12)));
  visitBriefStatus.textContent = "Visit brief built. Copy it before the appointment or call.";
  addAuditEvent("visit_brief_built", `${brief.patientName} visit brief generated with ${brief.questions.length} questions.`);
  renderVisitBriefs();
  renderAuditTrail();
}

function renderVisitBriefs() {
  if (!visitBriefList || !visitBriefReadiness) return;
  const readiness = getVisitBriefReadinessItems();
  visitBriefReadiness.innerHTML = readiness.map((item) => `
    <article class="${item.ready ? "complete" : "pending"}">
      <strong>${escapeHtml(item.label)}</strong>
      <span>${escapeHtml(item.detail)}</span>
    </article>
  `).join("");
  const briefs = getVisitBriefs();
  const latest = briefs[0];
  visitBriefOutput.value = latest?.text || "";
  if (!briefs.length) {
    visitBriefList.innerHTML = "<p>No visit brief generated yet.</p>";
    return;
  }
  visitBriefList.innerHTML = `
    <article class="visit-brief-summary">
      <strong>${escapeHtml(briefs.length)} brief${briefs.length === 1 ? "" : "s"} saved</strong>
      <span>${escapeHtml(readiness.filter((item) => item.ready).length)}/${escapeHtml(readiness.length)} readiness inputs present</span>
    </article>
    ${briefs.slice(0, 4).map((brief) => `
      <article>
        <div>
          <strong>${escapeHtml(brief.patientName || "Patient")}</strong>
          <span>${escapeHtml(new Date(brief.createdAt).toLocaleString())}</span>
        </div>
        <p>${escapeHtml(brief.counts.symptoms)} symptoms · ${escapeHtml(brief.counts.reports)} reports · ${escapeHtml(brief.counts.labs || 0)} labs · ${escapeHtml(brief.counts.medications)} medications · ${escapeHtml(brief.counts.safetyItems || 0)} safety items · ${escapeHtml(brief.counts.mealPlans || 0)} meal plans · ${escapeHtml(brief.questions.length)} questions</p>
        <ul>${brief.questions.slice(0, 3).map((question) => `<li>${escapeHtml(question)}</li>`).join("")}</ul>
      </article>
    `).join("")}
  `;
}

function copyVisitBrief() {
  const latest = getLatestVisitBrief();
  const text = visitBriefOutput.value || latest?.text || "";
  if (!text) {
    visitBriefStatus.textContent = "Build a visit brief before copying.";
    return;
  }
  navigator.clipboard?.writeText(text)
    .then(() => {
      visitBriefStatus.textContent = "Visit brief copied.";
    })
    .catch(() => {
      visitBriefStatus.textContent = "Copy unavailable. Use local JSON export to save the visit brief.";
    });
}

function getCarePackets() {
  try {
    return JSON.parse(localStorage.getItem("carewiseCarePackets") || "[]");
  } catch {
    return [];
  }
}

function getLatestCarePacket() {
  return getCarePackets()[0] || null;
}

function getCarePacketReadinessItems() {
  const visitBrief = getLatestVisitBrief();
  const safety = getLatestSafetyCheck();
  const calendar = getMonthlyCalendars()[0];
  const dataCount = getMedications().length + getLabTrends().length + getGoals().length + getMealPlans().length + getCareTeamContacts().length;
  return [
    { label: "Visit brief", ready: Boolean(visitBrief), detail: visitBrief ? "Ready" : "Build brief" },
    { label: "Safety", ready: Boolean(safety), detail: safety ? `${safety.items.length} items` : "Run check" },
    { label: "Calendar", ready: Boolean(calendar), detail: calendar ? "4 weeks" : "Build month" },
    { label: "Data", ready: dataCount > 0, detail: dataCount ? `${dataCount} saved inputs` : "Add records" },
  ];
}

function addSampleCarePacketData() {
  addSampleVisitBriefData();
  if (!getSafetyChecks().length) runSafetyCheck();
  if (!getMonthlyCalendars().length) buildMonthlyCalendar();
  if (!getVisitBriefs().length) buildVisitBrief();
  renderCarePackets();
  carePacketStatus.textContent = "Sample packet data prepared. Build the care packet when ready.";
}

function buildCarePacketText() {
  const profile = getProfile();
  const visitBrief = getLatestVisitBrief();
  const safety = getLatestSafetyCheck();
  const calendar = getMonthlyCalendars()[0];
  const labs = getLabTrends().slice(0, 8);
  const meds = getMedications().slice(0, 8);
  const goals = getGoals().slice(0, 6);
  const barriers = getBarriers().slice(0, 5);
  const contacts = getCareTeamContacts().slice(0, 6);
  return [
    "FollowThrough Health care packet",
    `Generated: ${new Date().toLocaleString()}`,
    "Safety scope: preparation and organization support only. This is not diagnosis, treatment, prescription, emergency care, insurance verification, or a substitute for licensed professional advice.",
    "",
    `Patient: ${profile.name || "Patient"}`,
    `Known concerns: ${profile.conditions || "Not entered"}`,
    `Allergies: ${profile.allergies || "Not entered"}`,
    "",
    "1. Clinician visit brief",
    visitBrief?.text || "No visit brief generated yet.",
    "",
    "2. Safety checklist",
    safety ? getSafetyCheckText() : "No medication, allergy, and food safety checklist generated yet.",
    "",
    "3. Lab values",
    labs.length ? labs.map((lab) => `- ${lab.date || "No date"}: ${lab.test} ${lab.value || "No value"} ${lab.unit || ""} (${lab.flag})`).join("\n") : "No lab values saved yet.",
    "",
    "4. Medications",
    meds.length ? meds.map((med) => `- ${med.name}: ${med.dose || "Dose missing"}; ${med.timing || "Timing missing"}; ${med.notes || "No notes"}`).join("\n") : "No medications saved yet.",
    "",
    "5. Monthly care calendar",
    calendar ? getMonthlyCalendarText() : "No 4-week care calendar generated yet.",
    "",
    "6. Goals and barriers",
    goals.length ? goals.map((goal) => `- Goal: ${goal.title}; ${goal.target || "No target"}; ${goal.progress}`).join("\n") : "No goals saved yet.",
    barriers.length ? barriers.map((barrier) => `- Barrier: ${barrier.type}; ${barrier.relatedGoal || "No related goal"}; ${barrier.supportStep || barrier.notes || "No support step"}`).join("\n") : "No barriers saved yet.",
    "",
    "7. Care team",
    contacts.length ? contacts.map((contact) => `- ${contact.name || contact.role}: ${contact.role}; ${contact.action}; ${contact.notes || contact.contact || "No notes"}`).join("\n") : "No care-team contacts saved yet.",
    "",
    "Before sharing: review for accuracy, remove anything you do not want to share, and use urgent care or emergency services for severe, new, unusual, or fast-worsening symptoms.",
  ].join("\n\n");
}

function buildCarePacket() {
  const text = buildCarePacketText();
  const readiness = getCarePacketReadinessItems();
  const packet = {
    id: `packet-${Date.now()}`,
    createdAt: new Date().toISOString(),
    patientName: getProfile().name || "Patient",
    readyCount: readiness.filter((item) => item.ready).length,
    total: readiness.length,
    text,
  };
  const packets = getCarePackets();
  packets.unshift(packet);
  localStorage.setItem("carewiseCarePackets", JSON.stringify(packets.slice(0, 12)));
  carePacketStatus.textContent = `Care packet built with ${packet.readyCount}/${packet.total} readiness inputs.`;
  addAuditEvent("care_packet_built", `${packet.patientName} care packet generated.`);
  renderCarePackets();
  renderAuditTrail();
}

function renderCarePackets() {
  if (!carePacketList || !carePacketReadiness) return;
  const readiness = getCarePacketReadinessItems();
  carePacketReadiness.innerHTML = readiness.map((item) => `
    <article class="${item.ready ? "complete" : "pending"}">
      <strong>${escapeHtml(item.label)}</strong>
      <span>${escapeHtml(item.detail)}</span>
    </article>
  `).join("");
  const packets = getCarePackets();
  const latest = packets[0];
  carePacketOutput.value = latest?.text || "";
  if (!packets.length) {
    carePacketList.innerHTML = "<p>No care packet generated yet.</p>";
    return;
  }
  carePacketList.innerHTML = `
    <article class="care-packet-summary">
      <strong>${escapeHtml(packets.length)} packet${packets.length === 1 ? "" : "s"} saved</strong>
      <span>${escapeHtml(latest.readyCount)}/${escapeHtml(latest.total)} readiness inputs</span>
    </article>
    ${packets.slice(0, 4).map((packet) => `
      <article>
        <div>
          <strong>${escapeHtml(packet.patientName)}</strong>
          <span>${escapeHtml(new Date(packet.createdAt).toLocaleString())}</span>
        </div>
        <p>${escapeHtml(packet.readyCount)}/${escapeHtml(packet.total)} inputs ready · ${escapeHtml(packet.text.length)} characters</p>
        <small>Review and remove sensitive details before sharing.</small>
      </article>
    `).join("")}
  `;
}

function copyCarePacket() {
  const latest = getLatestCarePacket();
  const text = carePacketOutput.value || latest?.text || "";
  if (!text) {
    carePacketStatus.textContent = "Build a care packet before copying.";
    return;
  }
  navigator.clipboard?.writeText(text)
    .then(() => {
      carePacketStatus.textContent = "Care packet copied.";
    })
    .catch(() => {
      carePacketStatus.textContent = "Copy unavailable. Use local JSON export to save care packets.";
    });
}

function getSupportRequests() {
  try {
    return JSON.parse(localStorage.getItem("carewiseSupportRequests") || "[]");
  } catch {
    return [];
  }
}

function getSupportForm() {
  return {
    id: `support-${Date.now()}`,
    type: document.querySelector("#support-type")?.value || "Technical issue",
    priority: document.querySelector("#support-priority")?.value || "Normal",
    email: document.querySelector("#support-email")?.value.trim() || authEmail || "Not provided",
    contactConsent: document.querySelector("#support-contact")?.value || "No",
    notes: document.querySelector("#support-notes")?.value.trim() || "",
    createdAt: new Date().toISOString(),
    status: "Open",
  };
}

function fillSampleSupportRequest() {
  setFieldValue("#support-type", "Report upload concern");
  setFieldValue("#support-priority", "High");
  setFieldValue("#support-email", authEmail || "");
  setFieldValue("#support-contact", "Yes");
  setFieldValue("#support-notes", "User uploaded a lab report but wants the summary language reviewed for clarity before sharing with a doctor.");
  supportStatus.textContent = "Sample support request filled. Save it when ready.";
}

function getSupportNextSteps(item) {
  const steps = [
    "Confirm the request can be handled in support without asking for unnecessary sensitive details.",
    "Send a plain-language acknowledgement and expected response window.",
  ];
  if (item.type === "Privacy or deletion") steps.push("Route to privacy workflow and verify identity before export or deletion actions.");
  if (item.type === "Billing question") steps.push("Confirm plan, payment status, and refund policy before making any promise.");
  if (item.type === "Clinician review request" || item.priority === "Needs clinician review") steps.push("Route to clinician review before patient-facing follow-up.");
  if (item.type === "Care plan feedback") steps.push("Review for unsafe wording, diagnosis claims, medication instructions, or missing clinician-review flags.");
  if (item.type === "Report upload concern") steps.push("Check upload status, file readability, and whether report analysis needs manual review.");
  if (item.priority === "Privacy-sensitive") steps.push("Avoid copying details into external tools until privacy process is ready.");
  return steps;
}

function saveSupportRequest() {
  const request = getSupportForm();
  const requests = getSupportRequests();
  requests.unshift(request);
  localStorage.setItem("carewiseSupportRequests", JSON.stringify(requests.slice(0, 30)));
  supportStatus.textContent = `${request.type} request saved locally. This prototype inbox is not monitored for emergencies.`;
  const supportNotes = document.querySelector("#support-notes");
  if (supportNotes) supportNotes.value = "";
  addAuditEvent("support_request_saved", `${request.type} support request saved with ${request.priority} priority.`);
  renderSupportRequests();
  renderAuditTrail();
}

function renderSupportRequests() {
  if (!supportList) return;
  const requests = getSupportRequests();
  if (!requests.length) {
    supportList.innerHTML = "<p>No support requests saved yet.</p>";
    return;
  }
  supportList.innerHTML = requests.map((item) => `
    <article>
      <div>
        <strong>${escapeHtml(item.type)}</strong>
        <span>${escapeHtml(item.priority)} · ${escapeHtml(item.status || "Open")}</span>
      </div>
      <p>${escapeHtml(item.email)} · Contact allowed: ${escapeHtml(item.contactConsent || "No")}</p>
      <p>${escapeHtml(item.notes || "No request details saved.")}</p>
      <ul>${getSupportNextSteps(item).map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ul>
    </article>
  `).join("");
}

function getSupportRequestsText() {
  const requests = getSupportRequests();
  if (!requests.length) return "FollowThrough Health support inbox\nNo support requests saved yet.";
  return [
    "FollowThrough Health support inbox",
    `Generated: ${new Date().toLocaleString()}`,
    "Safety: this inbox is for product support only. Severe or fast-worsening symptoms should use emergency services or a qualified clinician.",
    "",
    ...requests.map((item, index) => [
      `${index + 1}. ${item.type}`,
      `Priority: ${item.priority}`,
      `Status: ${item.status || "Open"}`,
      `Email: ${item.email}`,
      `Consent to contact: ${item.contactConsent}`,
      `Notes: ${item.notes || "No notes saved."}`,
      "Next steps:",
      ...getSupportNextSteps(item).map((step) => `- ${step}`),
    ].join("\n")),
  ].join("\n\n");
}

function copySupportRequests() {
  const text = getSupportRequestsText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      supportStatus.textContent = "Support inbox copied.";
    })
    .catch(() => {
      supportStatus.textContent = "Copy unavailable. Use local JSON export to save support requests.";
    });
}

function getQaReports() {
  try {
    return JSON.parse(localStorage.getItem("carewiseQaReports") || "[]");
  } catch {
    return [];
  }
}

function getLatestQaReport() {
  return getQaReports()[0] || null;
}

function getQaChecks() {
  const consent = localStorage.getItem("carewiseConsent");
  const reports = getReportHistory();
  const labCount = getLabTrends().length;
  const mealCount = getMealPlans().length;
  const safetyCheckCount = getSafetyChecks().length;
  const monthlyCalendarCount = getMonthlyCalendars().length;
  const savedPlansCount = getSavedPlans().length;
  const reviewQueueCount = getReviewQueue().length;
  const supportCount = getSupportRequests().length;
  const visitBriefCount = getVisitBriefs().length;
  const safetyEval = getLatestReportEvaluation();
  const safetyPassed = safetyEval.length && safetyEval.every((item) => item.passed);
  const safeCopyReady = getSafetyLanguageReady();
  const qaChecks = [
    {
      label: "Account session",
      ready: Boolean(authToken && authEmail),
      detail: authToken && authEmail ? `Signed in as ${authEmail}` : "Create or log in before backend demos.",
    },
    {
      label: "Consent recorded",
      ready: Boolean(consent),
      detail: consent ? "Consent and medical-limit acknowledgement exists." : "Record consent before report or care-plan testing.",
    },
    {
      label: "Backend patient sync",
      ready: Boolean(backendPatientId),
      detail: backendPatientId ? `Patient ID ${backendPatientId}` : "Sync the intake profile to backend.",
    },
    {
      label: "Report flow",
      ready: Boolean(latestReportId || reports.length),
      detail: latestReportId ? `Latest report ${latestReportId}` : reports.length ? `${reports.length} report item saved locally.` : "Upload or paste a sample report, then analyze it.",
    },
    {
      label: "Lab tracker",
      ready: Boolean(labCount),
      detail: labCount ? `${labCount} lab value(s) tracked for visit follow-up.` : "Save key lab values from a report before serious demos.",
    },
    {
      label: "Saved care plan",
      ready: Boolean(savedPlansCount || lastGeneratedPlan),
      detail: savedPlansCount ? `${savedPlansCount} saved plan(s).` : lastGeneratedPlan ? "Generated plan is available but not saved." : "Generate and save a care plan.",
    },
    {
      label: "Meal planner",
      ready: Boolean(mealCount),
      detail: mealCount ? `${mealCount} meal and grocery plan(s) saved.` : "Build a realistic meal plan for diet, budget, and prep-time testing.",
    },
    {
      label: "Safety checklist",
      ready: Boolean(safetyCheckCount),
      detail: safetyCheckCount ? `${safetyCheckCount} medication/allergy/food safety check(s) saved.` : "Run a pre-visit safety checklist before demos.",
    },
    {
      label: "Monthly calendar",
      ready: Boolean(monthlyCalendarCount),
      detail: monthlyCalendarCount ? `${monthlyCalendarCount} 4-week care calendar(s) saved.` : "Build a monthly care calendar from saved goals and follow-up items.",
    },
    {
      label: "Clinician review",
      ready: Boolean(getReviewProofReady() || reviewQueueCount),
      detail: getReviewProofReady() ? "Review proof or decision receipt exists." : reviewQueueCount ? `${reviewQueueCount} local review item(s) queued.` : "Create or sync a review item before serious demos.",
    },
    {
      label: "Safety wording",
      ready: Boolean(safeCopyReady),
      detail: safeCopyReady ? "Disclaimer and non-diagnostic language detected." : "Review copy for diagnosis, cure, prescription, and emergency-replacement claims.",
    },
    {
      label: "Report safety eval",
      ready: Boolean(safetyPassed),
      detail: safetyEval.length ? `${safetyEval.filter((item) => item.passed).length}/${safetyEval.length} safety samples passed.` : "Run the report safety evaluation.",
    },
    {
      label: "Support path",
      ready: Boolean(supportCount),
      detail: supportCount ? `${supportCount} support request(s) available.` : "Save at least one support request sample.",
    },
    {
      label: "Visit brief",
      ready: Boolean(visitBriefCount),
      detail: visitBriefCount ? `${visitBriefCount} clinician visit brief(s) generated.` : "Build a visit brief from symptoms, reports, medications, goals, and questions.",
    },
    {
      label: "Privacy controls",
      ready: Boolean(document.querySelector("#export-data") && document.querySelector("#request-delete-data")),
      detail: "Local export, backend export, local clear, and deletion request controls are present.",
    },
  ];
  return qaChecks;
}

function runQaChecklist() {
  const checks = getQaChecks();
  const readyCount = checks.filter((item) => item.ready).length;
  const report = {
    id: `qa-${Date.now()}`,
    createdAt: new Date().toISOString(),
    readyCount,
    total: checks.length,
    status: readyCount === checks.length ? "Ready for controlled MVP demo" : "Needs follow-up before serious demo",
    checks,
  };
  const reports = getQaReports();
  reports.unshift(report);
  localStorage.setItem("carewiseQaReports", JSON.stringify(reports.slice(0, 12)));
  qaStatus.textContent = `${readyCount}/${checks.length} QA checks ready. ${report.status}.`;
  addAuditEvent("qa_checklist_run", `MVP QA checklist completed with ${readyCount}/${checks.length} checks ready.`);
  renderQaReport();
  renderAuditTrail();
}

function renderQaReport() {
  if (!qaResults) return;
  const report = getLatestQaReport();
  if (!report) {
    qaResults.innerHTML = "<p>No QA report generated yet.</p>";
    return;
  }
  qaResults.innerHTML = `
    <article class="qa-summary">
      <strong>${escapeHtml(report.readyCount)}/${escapeHtml(report.total)} checks ready</strong>
      <span>${escapeHtml(report.status)}</span>
    </article>
    ${report.checks.map((item) => `
      <article class="${item.ready ? "complete" : "pending"}">
        <div>
          <strong>${escapeHtml(item.label)}</strong>
          <b>${item.ready ? "Ready" : "Needs work"}</b>
        </div>
        <span>${escapeHtml(item.detail)}</span>
      </article>
    `).join("")}
  `;
}

function getQaReportText() {
  const report = getLatestQaReport();
  if (!report) return "FollowThrough Health QA report\nNo QA report generated yet.";
  return [
    "FollowThrough Health MVP QA report",
    `Generated: ${new Date(report.createdAt).toLocaleString()}`,
    `Status: ${report.status}`,
    `Readiness: ${report.readyCount}/${report.total}`,
    "Safety scope: educational planning support only; not diagnosis, cure, prescription, insurance verification, or emergency care.",
    "",
    ...report.checks.map((item) => `${item.ready ? "[READY]" : "[NEEDS WORK]"} ${item.label}: ${item.detail}`),
  ].join("\n");
}

function copyQaReport() {
  const text = getQaReportText();
  navigator.clipboard?.writeText(text)
    .then(() => {
      qaStatus.textContent = "QA report copied.";
    })
    .catch(() => {
      qaStatus.textContent = "Copy unavailable. Run local JSON export to save the QA report.";
    });
}

function buildDoctorSummary(context) {
  const diseaseNames = context.diseasePlans.map((plan) => plan.name).join(", ") || "Not matched";
  const profile = context.profile;
  const profileLines = [
    `Patient: ${profile.name || "Not provided"}`,
    `Age: ${context.age || "Not provided"}`,
    `Sex at birth: ${profile.sex || "Not provided"}`,
    `Height/weight: ${profile.height || "Not provided"} / ${profile.weight || "Not provided"}`,
    `Known conditions: ${profile.conditions || "Not provided"}`,
    `Medications: ${profile.medications || "Not provided"}`,
    `Allergies: ${profile.allergies || "Not provided"}`,
  ];
  const planLines = [
    `Main concern: ${context.symptoms || "Not provided"}`,
    `Safety status: ${context.urgentMatches.length ? `Urgent flags: ${context.urgentMatches.join(", ")}` : "No emergency phrase detected by prototype"}`,
    `Care path: ${context.urgentMatches.length ? "Emergency routing" : context.rules[0].label}`,
    `Matched disease plans: ${diseaseNames}`,
    `Diet/activity preferences: ${getDietStyleLabel(context.dietStyle)}; ${context.activityLevel}; ${context.exerciseGoal}; ${context.prepTime}; ${context.calorieGoal}`,
    `Insurance/location: ${context.insurance}; ${context.location}`,
    `Goals: ${context.goals.join(", ") || "Not provided"}`,
  ];
  const questions = [
    "What symptoms need urgent care for this patient?",
    "Are any medications, supplements, or foods unsafe with the current medication list?",
    "Is the diet plan appropriate for the patient's conditions, labs, allergies, and budget?",
    "What exercise level is safe right now?",
    "Which labs, screenings, referrals, or follow-up visits should be scheduled?",
  ];

  return [
    "CAREWISE VISIT SUMMARY",
    "This is not a diagnosis. Please review with a licensed clinician.",
    "",
    "PROFILE",
    ...profileLines,
    "",
    "CURRENT PLAN",
    ...planLines,
    "",
    "QUESTIONS FOR CLINICIAN",
    ...questions.map((item, index) => `${index + 1}. ${item}`),
  ].join("\n");
}

function copyDoctorSummary() {
  const summary = document.querySelector("#doctor-summary")?.textContent || "";
  const status = document.querySelector("#save-status");
  if (!summary) return;
  navigator.clipboard?.writeText(summary)
    .then(() => {
      if (status) status.textContent = "Doctor summary copied.";
    })
    .catch(() => {
      if (status) status.textContent = "Copy unavailable. Select the summary text manually.";
    });
}

function hasHypertensiveCrisis(text) {
  const normalized = text.toLowerCase().replace(/\s+/g, " ");
  const slashMatch = normalized.match(/\b(1[8-9]\d|[2-9]\d{2})\s*(?:\/|over)\s*(1[2-9]\d|[2-9]\d{2})\b/);
  if (slashMatch) return true;

  const systolic = normalized.match(/(?:systolic|blood pressure|bp)[^\d]{0,18}(1[8-9]\d|[2-9]\d{2})/);
  const diastolic = normalized.match(/(?:diastolic|over)[^\d]{0,18}(1[2-9]\d|[2-9]\d{2})/);
  return Boolean(systolic && diastolic);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    }[char];
  });
}

const HEALTH_RECORD_KEY = "carewiseHealthRecord";
const HEALTH_RECORD_TYPES = {
  condition: { label: "Condition", plural: "Ongoing conditions" },
  medicine: { label: "Medicine", plural: "Current medicines" },
  reaction: { label: "Did not suit me", plural: "Did not suit me" },
  habit: { label: "Habit", plural: "Current habits" },
  procedure: { label: "Surgery or visit", plural: "Surgery and visits" },
};

function getHealthRecord() {
  try {
    const items = JSON.parse(localStorage.getItem(HEALTH_RECORD_KEY) || "[]");
    return Array.isArray(items) ? items.filter((item) => item && HEALTH_RECORD_TYPES[item.type] && item.name) : [];
  } catch {
    return [];
  }
}

function saveHealthRecord(items) {
  try {
    localStorage.setItem(HEALTH_RECORD_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

function isRecordItemCurrent(item) {
  return item.type === "reaction" || Boolean(item.ongoing) || !item.end;
}

function formatRecordMonth(value) {
  if (!/^\d{4}-\d{2}$/.test(value || "")) return "";
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

function formatRecordRange(item) {
  const start = formatRecordMonth(item.start);
  if (item.type === "reaction") return start ? `Noted ${start}` : "Date not recorded";
  if (start && !item.ongoing && item.end === item.start) return start;
  const end = item.ongoing || !item.end ? "now" : formatRecordMonth(item.end);
  return start ? `${start} to ${end}` : end === "now" ? "Ongoing" : `Until ${end}`;
}

function getHealthRecordPeople(items = getHealthRecord()) {
  const people = new Set(getReportPeople());
  items.forEach((item) => people.add(normalizeReportPerson(item.person)));
  return ["Me", ...[...people].filter((person) => person !== "Me")];
}

function getHealthRecordFor(person) {
  return getHealthRecord().filter((item) => normalizeReportPerson(item.person) === person);
}

function buildHealthRecordSummary(items) {
  return {
    conditions: items.filter((item) => item.type === "condition" && isRecordItemCurrent(item)),
    medicines: items.filter((item) => item.type === "medicine" && isRecordItemCurrent(item)),
    reactions: items.filter((item) => item.type === "reaction"),
  };
}

function renderHealthRecord(preferredPerson = "") {
  const timeline = document.querySelector("#record-timeline");
  if (!timeline) return;
  const personSelect = document.querySelector("#record-person-filter");
  const people = getHealthRecordPeople();
  const wanted = typeof preferredPerson === "string" && preferredPerson ? preferredPerson : personSelect.value;
  const person = people.includes(wanted) ? wanted : "Me";
  personSelect.innerHTML = people.map((name) => `<option value="${escapeHtml(name)}"${name === person ? " selected" : ""}>${escapeHtml(name)}</option>`).join("");

  const items = getHealthRecordFor(person);
  const summary = buildHealthRecordSummary(items);
  const card = (title, list, empty) => `
    <article class="record-summary-card${title === "Did not suit me" && list.length ? " record-summary-warn" : ""}">
      <strong>${escapeHtml(title)}</strong>
      ${list.length ? `<ul>${list.map((item) => `<li>${escapeHtml(item.name)}${item.notes ? ` <span>${escapeHtml(item.notes)}</span>` : ""}</li>`).join("")}</ul>` : `<p>${escapeHtml(empty)}</p>`}
    </article>`;
  document.querySelector("#record-summary").innerHTML = [
    card("Ongoing conditions", summary.conditions, "None recorded"),
    card("Current medicines", summary.medicines, "None recorded"),
    card("Did not suit me", summary.reactions, "None recorded"),
  ].join("");

  const typeFilter = document.querySelector("#record-type-filter").value;
  const shown = items
    .filter((item) => !typeFilter || item.type === typeFilter)
    .sort((a, b) => String(b.start || "").localeCompare(String(a.start || "")));
  if (!shown.length) {
    timeline.innerHTML = `<p class="record-empty">${items.length ? "Nothing of this type yet." : `No health history saved for ${escapeHtml(person)} yet. Add an entry above, or <button type="button" class="link-button" data-record-sample>add a made-up 20-year history</button> to see how it looks.`}</p>`;
    return;
  }
  const groups = new Map();
  shown.forEach((item) => {
    const year = /^\d{4}/.test(item.start || "") ? item.start.slice(0, 4) : "Date not recorded";
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(item);
  });
  timeline.innerHTML = [...groups].map(([year, list]) => `
    <div class="record-year">
      <h4>${escapeHtml(year)}</h4>
      ${list.map((item) => `
        <article class="record-item record-${escapeHtml(item.type)}">
          <div>
            <span class="record-chip">${escapeHtml(HEALTH_RECORD_TYPES[item.type].label)}</span>
            <strong>${escapeHtml(item.name)}</strong>
            <small>${escapeHtml(formatRecordRange(item))}</small>
            ${item.notes ? `<p>${escapeHtml(item.notes)}</p>` : ""}
          </div>
          <button class="secondary-button compact" type="button" data-record-delete="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)}">Remove</button>
        </article>`).join("")}
    </div>`).join("");
}

function addHealthRecordItem(item) {
  const items = getHealthRecord();
  items.push({ id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, createdAt: new Date().toISOString(), ...item });
  return saveHealthRecord(items);
}

function saveHealthRecordFromForm(event) {
  event.preventDefault();
  const status = document.querySelector("#record-status");
  const name = document.querySelector("#record-name").value.trim();
  if (!name) {
    status.textContent = "Add a name first, for example the condition or medicine.";
    return;
  }
  const type = document.querySelector("#record-type").value;
  const start = document.querySelector("#record-start").value;
  const ongoing = document.querySelector("#record-ongoing").checked;
  const end = ongoing ? "" : document.querySelector("#record-end").value;
  if (start && end && end < start) {
    status.textContent = "The end date is before the start date. Please check the dates.";
    return;
  }
  const person = normalizeReportPerson(document.querySelector("#record-person").value);
  const saved = addHealthRecordItem({ type, name, person, start, end, ongoing: type === "reaction" ? false : ongoing, notes: document.querySelector("#record-notes").value.trim().slice(0, 400) });
  if (!saved) {
    status.textContent = "This browser could not save the record. Check that site storage is allowed.";
    return;
  }
  document.querySelector("#record-name").value = "";
  document.querySelector("#record-notes").value = "";
  document.querySelector("#record-end").value = "";
  status.textContent = `Saved "${name}" to ${person === "Me" ? "your" : `${person}'s`} health record.`;
  renderHealthRecord(person);
}

function getSampleHealthHistory() {
  // Synthetic example for demos; not a real person.
  return [
    { type: "procedure", name: "Appendix removed (appendectomy)", start: "2006-03", end: "2006-03", ongoing: false, notes: "Two nights in hospital, recovered fully." },
    { type: "reaction", name: "Penicillin", start: "2009-07", notes: "Itchy rash after 2 days. Doctor advised avoiding penicillin." },
    { type: "habit", name: "Smoking, about 10 a day", start: "2008-01", end: "2018-06", ongoing: false, notes: "Quit in 2018." },
    { type: "condition", name: "High blood pressure", start: "2015-02", ongoing: true, notes: "Checked every 6 months." },
    { type: "medicine", name: "Lisinopril 10 mg", start: "2015-02", end: "2016-01", ongoing: false, notes: "Stopped because of a dry cough." },
    { type: "reaction", name: "Lisinopril", start: "2016-01", notes: "Dry cough that went away after stopping." },
    { type: "medicine", name: "Amlodipine 5 mg, once a day", start: "2016-01", ongoing: true, notes: "Morning, with food." },
    { type: "habit", name: "Walking 30 minutes, 5 days a week", start: "2019-04", ongoing: true, notes: "" },
    { type: "condition", name: "Prediabetes (A1C 5.9%)", start: "2021-09", ongoing: true, notes: "Repeat A1C every year." },
    { type: "procedure", name: "Colonoscopy screening", start: "2024-05", end: "2024-05", ongoing: false, notes: "Normal result. Next in 10 years." },
  ];
}

function addSampleHealthHistory() {
  const person = normalizeReportPerson(document.querySelector("#record-person").value);
  const items = getHealthRecord().filter((item) => !(item.sample && normalizeReportPerson(item.person) === person));
  const stamp = Date.now();
  getSampleHealthHistory().forEach((item, index) => items.push({ id: `rec-sample-${stamp}-${index}`, createdAt: new Date().toISOString(), person, sample: true, ...item }));
  saveHealthRecord(items);
  document.querySelector("#record-status").textContent = `Added a sample 20-year history for ${person}. It is made-up example data.`;
  renderHealthRecord(person);
}

function deleteHealthRecordItem(id) {
  saveHealthRecord(getHealthRecord().filter((item) => item.id !== id));
  renderHealthRecord();
}

function exportHealthRecord() {
  const blob = new Blob([JSON.stringify({ app: "FollowThrough Health", kind: "health-record", version: 1, exportedAt: new Date().toISOString(), items: getHealthRecord() }, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `carewise-health-record-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  document.querySelector("#record-status").textContent = "Backup downloaded. Keep it somewhere safe; it contains your health history.";
}

async function importHealthRecord(file) {
  const status = document.querySelector("#record-status");
  try {
    const data = JSON.parse(await file.text());
    const incoming = (Array.isArray(data) ? data : data.items || []).filter((item) => item && HEALTH_RECORD_TYPES[item.type] && item.name && item.id);
    const items = getHealthRecord();
    const known = new Set(items.map((item) => item.id));
    const added = incoming.filter((item) => !known.has(item.id)).map((item) => ({
      id: String(item.id).slice(0, 80),
      type: item.type,
      name: String(item.name).slice(0, 80),
      person: normalizeReportPerson(item.person),
      start: /^\d{4}-\d{2}$/.test(item.start || "") ? item.start : "",
      end: /^\d{4}-\d{2}$/.test(item.end || "") ? item.end : "",
      ongoing: Boolean(item.ongoing),
      notes: String(item.notes || "").slice(0, 400),
      sample: Boolean(item.sample),
      createdAt: String(item.createdAt || ""),
    }));
    saveHealthRecord([...items, ...added]);
    status.textContent = `Restored ${added.length} ${added.length === 1 ? "entry" : "entries"} from the backup.`;
    renderHealthRecord();
  } catch {
    status.textContent = "That file is not a FollowThrough Health record backup.";
  }
}

function buildHealthHistoryBriefSection(person) {
  const summary = buildHealthRecordSummary(getHealthRecordFor(person));
  if (!summary.conditions.length && !summary.medicines.length && !summary.reactions.length) return "";
  const list = (items) => items.length ? `<ul>${items.map((item) => `<li>${escapeHtml(item.name)}${item.start ? ` (since ${escapeHtml(formatRecordMonth(item.start))})` : ""}${item.notes ? `: ${escapeHtml(item.notes)}` : ""}</li>`).join("")}</ul>` : "<p>None recorded.</p>";
  return `<h2>Health history (entered by the patient)</h2>
<table><tr><th>Ongoing conditions</th><th>Current medicines</th><th>Did not suit me</th></tr>
<tr><td>${list(summary.conditions)}</td><td>${list(summary.medicines)}</td><td>${list(summary.reactions)}</td></tr></table>`;
}

document.querySelector("#record-form")?.addEventListener("submit", saveHealthRecordFromForm);
document.querySelector("#record-sample")?.addEventListener("click", addSampleHealthHistory);
// The empty timeline offers the sample too: the button in the form sits inside the closed
// "Add to the record" section, so the text used to point at a button nobody could see.
document.addEventListener("click", (event) => {
  if (event.target.closest?.("[data-record-sample]")) addSampleHealthHistory();
});
document.querySelector("#record-export")?.addEventListener("click", exportHealthRecord);
document.querySelector("#record-person-filter")?.addEventListener("change", () => renderHealthRecord());
document.querySelector("#record-type-filter")?.addEventListener("change", () => renderHealthRecord());
document.querySelector("#record-import")?.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (file) importHealthRecord(file);
  event.target.value = "";
});
document.querySelector("#record-ongoing")?.addEventListener("change", (event) => {
  document.querySelector("#record-end").disabled = event.target.checked;
});
document.querySelector("#record-type")?.addEventListener("change", (event) => {
  const reaction = event.target.value === "reaction";
  document.querySelector("#record-ongoing").closest("label").hidden = reaction;
  document.querySelector("#record-end").closest("label").hidden = reaction;
});
document.querySelector("#record-timeline")?.addEventListener("click", (event) => {
  const id = event.target.closest("[data-record-delete]")?.dataset.recordDelete;
  if (id) deleteHealthRecordItem(id);
});
if (document.querySelector("#record-end")) document.querySelector("#record-end").disabled = true;
renderHealthRecord();

// Guided demo: walks a made-up patient through every feature, entirely on this device,
// so it works for an audience even when the server is asleep. Open with the
// "See a 1-minute demo" button or with #tour in the address.
const TOUR_PERSON = "Maria (sample)";
const TOUR_LAB_REPORT = [
  "Sample lab report for the FollowThrough Health demo. Made-up patient: Maria, 54.",
  "LIPID PANEL",
  "Total cholesterol 226 mg/dL (ref <200) H",
  "LDL cholesterol 148 mg/dL (ref <100) H",
  "HDL cholesterol 44 mg/dL (ref >39)",
  "Triglycerides 168 mg/dL (ref <150) H",
  "BLOOD SUGAR",
  "Hemoglobin A1C 5.8 % (ref 4.0-5.6) H",
  "Glucose, fasting 104 mg/dL (ref 70-99) H",
  "KIDNEY, LIVER AND THYROID",
  "Creatinine 0.9 mg/dL (ref 0.6-1.1)",
  "eGFR 78 mL/min/1.73m2 (ref >59)",
  "ALT 22 U/L (ref 7-35)",
  "TSH 2.1 mIU/L (ref 0.4-4.0)",
  "BLOOD COUNT",
  "Hemoglobin 12.9 g/dL (ref 12.0-15.5)",
  "White blood cell count 6.2 x10^3/uL (ref 4.0-11.0)",
  "Platelets 245 x10^3/uL (ref 150-400)",
  "VITAMINS",
  "Vitamin D, 25-Hydroxy 21 ng/mL (ref 30-100) L",
  "Blood pressure at home often around 138/86.",
  "No chest pain, no shortness of breath, no fainting.",
].join("\n");
const TOUR_SCAN_REPORT = [
  "CT CHEST WITHOUT CONTRAST",
  "Sample radiology report for the FollowThrough Health demo. Made-up patient: Maria, 54.",
  "CLINICAL HISTORY: Cough for 3 weeks.",
  "FINDINGS: There is a 5 mm solid nodule in the right upper lobe. No pleural effusion. No lymphadenopathy. Mild atelectasis at both lung bases. The heart is normal in size.",
  "IMPRESSION:",
  "1. 5 mm right upper lobe pulmonary nodule, likely benign.",
  "2. Mild bibasilar atelectasis.",
  "3. No pleural effusion.",
  "Follow-up chest CT in 12 months is recommended.",
].join("\n");

const TOUR_STEPS = [
  {
    title: "A blood test, explained in seconds",
    caption: "Maria (made up, 54) adds her lab report. FollowThrough Health reads it on the device and starts with a plain summary of what matters, then a card for each result to talk about: what it is, what it can mean and what to ask.",
    report: "lab",
    target: ".v1-result-card",
  },
  {
    title: "Every result, against her lab's own range",
    caption: "Kidney, liver, thyroid, blood count and more, each in plain words and compared with the range her lab printed.",
    report: "lab",
    target: ".lab-panel",
  },
  {
    title: "Her next 3 steps",
    caption: "Three practical steps from her own results, with more ideas one tap away, each from public guidelines. It knows penicillin and lisinopril did not suit her. No medicines, no doses.",
    report: "lab",
    target: ".next-steps",
  },
  {
    title: "In her own language",
    caption: "The same explanation in Spanish, with one tap. (Spanish wording is a draft pending clinician review.)",
    report: "lab",
    language: "es",
    target: ".v1-result-card",
  },
  {
    title: "A one-page brief for her doctor",
    caption: "Values, discussion points, her questions and her history on one printable page the doctor can read in 30 seconds.",
    report: "lab",
    target: ".v1-result-card",
    brief: true,
  },
  {
    title: "Her health history, in one place",
    caption: "Conditions, medicines, what did not suit her and habits over 20 years, for every family member. Saved on this device.",
    target: ".record-panel",
    section: "record",
  },
  {
    title: "CT and MRI reports, in plain words",
    caption: "FollowThrough Health explains the radiologist's written report, flags the follow-up to ask about, and never reads the images.",
    report: "scan",
    target: ".scan-explainer",
  },
  {
    title: "Now try it with your own report",
    caption: "Upload a lab report PDF or type the numbers. Text PDFs are read on your device. Educational, not a diagnosis.",
    target: ".report-panel",
    final: true,
  },
];

let tourStep = -1;
let tourShownReport = "";
let tourSavedLanguage = "";
const tourBar = document.querySelector("#tour-bar");

function tourSetReport(kind) {
  if (tourShownReport === kind) return;
  document.querySelector("#report-name").value = kind === "scan" ? "maria-ct-chest.txt" : "maria-blood-test.txt";
  document.querySelector("#report-person").value = TOUR_PERSON;
  document.querySelector("#report-text").value = kind === "scan" ? TOUR_SCAN_REPORT : TOUR_LAB_REPORT;
  // Render without saving to History, so the demo leaves no report behind.
  latestReportPerson = TOUR_PERSON;
  const analysis = analyzeReportTextLocally(kind === "scan" ? TOUR_SCAN_REPORT : TOUR_LAB_REPORT);
  latestReportId = analysis.id;
  renderLocalReportAnalysis(analysis);
  reportStatus.textContent = "Demo report for a made-up patient. Nothing was saved.";
  tourShownReport = kind;
}

function tourEnsureSampleHistory() {
  if (getHealthRecordFor(TOUR_PERSON).some((item) => item.sample)) return;
  const items = getHealthRecord();
  const stamp = Date.now();
  getSampleHealthHistory().forEach((item, index) => items.push({ id: `rec-tour-${stamp}-${index}`, createdAt: new Date().toISOString(), person: TOUR_PERSON, sample: true, ...item }));
  saveHealthRecord(items);
}

function tourSetLanguage(language) {
  if (reportLanguage === language) return;
  reportLanguage = language;
  if (latestReportAnalysis) renderLocalReportAnalysis(latestReportAnalysis);
}

function tourScrollTo(selector) {
  const element = document.querySelector(selector);
  if (!element) return;
  scrollBelowHeader(element);
  element.classList.remove("tour-spotlight");
  void element.offsetWidth;
  element.classList.add("tour-spotlight");
}

function tourShowBrief() {
  const frame = document.querySelector("#tour-brief-frame");
  frame.srcdoc = buildDoctorBriefHtml(latestReportAnalysis, TOUR_PERSON);
  document.querySelector("#tour-brief").hidden = false;
  document.querySelector("#tour-brief-close").focus();
}

function tourHideBrief() {
  document.querySelector("#tour-brief").hidden = true;
}

function showTourStep(index) {
  const step = TOUR_STEPS[index];
  if (!step) return;
  tourStep = index;
  tourHideBrief();
  window.showCareWiseSection?.(step.section === "record" ? "record-title" : "report-title", false);
  if (step.report) tourSetReport(step.report);
  tourSetLanguage(step.language || "en");
  if (step.section === "record") renderHealthRecord(TOUR_PERSON);

  document.querySelector("#tour-count").textContent = `Demo · ${index + 1} of ${TOUR_STEPS.length}`;
  document.querySelector("#tour-title").textContent = step.title;
  document.querySelector("#tour-caption").textContent = step.caption;
  document.querySelector("#tour-back").disabled = index === 0;
  document.querySelector("#tour-next").textContent = step.final ? "Finish" : "Next";

  requestAnimationFrame(() => {
    document.querySelectorAll("#report-results details.result-more").forEach((details) => { details.open = true; });
    tourScrollTo(step.target);
    if (step.brief) tourShowBrief();
  });
}

function startTour() {
  trackUsage("demo_started");
  tourSavedLanguage = reportLanguage;
  tourShownReport = "";
  tourEnsureSampleHistory();
  document.body.classList.add("tour-active");
  tourBar.hidden = false;
  showTourStep(0);
  document.querySelector("#tour-next").focus();
}

function endTour() {
  if (tourStep < 0) return;
  tourStep = -1;
  tourHideBrief();
  tourBar.hidden = true;
  document.body.classList.remove("tour-active");
  // Remove the made-up patient so the demo leaves nothing on this device.
  saveHealthRecord(getHealthRecord().filter((item) => normalizeReportPerson(item.person) !== TOUR_PERSON));
  renderHealthRecord("Me");
  tourSetLanguage(tourSavedLanguage || "en");
  if (history.replaceState && window.location.hash === "#tour") history.replaceState(null, "", "#report-title");
  document.querySelector("#report-text").value = "";
  document.querySelector("#report-person").value = "";
  document.querySelector("#report-name").value = "";
  syncWhoseChips();
  reportStatus.textContent = "Try the sample report, paste lab text, or upload a file.";
  window.showCareWiseSection?.("report-title", false);
  tourScrollTo(".report-panel");
}

document.querySelector("#start-tour")?.addEventListener("click", startTour);
// Homepage: example results by body area. Tabs follow the ARIA tabs pattern (arrows, Home, End).
try { renderHomeDashboard(); } catch { /* the dashboard is optional */ }
// The dashboard is drawn after the page's links are set up, so its links open their section here.
document.querySelector("#dashboard")?.addEventListener("click", (event) => {
  const link = event.target.closest?.('a[href^="#"]');
  if (!link || typeof window.showCareWiseSection !== "function") return;
  event.preventDefault();
  history.pushState(null, "", link.getAttribute("href"));
  window.showCareWiseSection(link.getAttribute("href").slice(1));
});

document.querySelectorAll("[data-start-tour]").forEach((element) => element.addEventListener("click", (event) => {
  event.preventDefault();
  startTour();
}));

// "The moment we fix": three problems that rotate every 6 seconds (paused on hover or
// focus, and not at all for people who prefer reduced motion); tapping one selects it.
(function setupLandingProblems() {
  const list = document.querySelector("[data-lp-acc]");
  if (!list) return;
  const items = [...list.querySelectorAll("li")];
  const results = [
    ["Plain words", "Every result, in language your family uses."],
    ["Clear urgency", "Routine, ask soon, or contact your doctor today."],
    ["Ready for the visit", "Questions from your numbers, and a one-page doctor brief."],
  ];
  const big = document.querySelector("[data-lp-result]");
  const sub = document.querySelector("[data-lp-result-sub]");
  let active = 0;
  let paused = false;
  const select = (index) => {
    active = index;
    items.forEach((item, i) => {
      item.classList.toggle("is-active", i === index);
      item.querySelector("button").setAttribute("aria-expanded", String(i === index));
    });
    if (big) big.textContent = results[index][0];
    if (sub) sub.textContent = results[index][1];
    const card = document.querySelector("[data-lp-card]");
    if (card) card.dataset.index = String(index);
  };
  items.forEach((item, index) => item.querySelector("button").addEventListener("click", () => select(index)));
  list.addEventListener("mouseenter", () => { paused = true; });
  list.addEventListener("mouseleave", () => { paused = false; });
  list.addEventListener("focusin", () => { paused = true; });
  list.addEventListener("focusout", () => { paused = false; });
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  list.classList.add("is-cycling");
  setInterval(() => {
    if (!paused && !document.hidden && document.body.dataset.activeWorkspace === "home-title") select((active + 1) % items.length);
  }, 6000);
})();
document.querySelector("#tour-next")?.addEventListener("click", () => {
  if (TOUR_STEPS[tourStep]?.final) {
    trackUsage("demo_finished");
    endTour();
  }
  else showTourStep(tourStep + 1);
});
document.querySelector("#tour-back")?.addEventListener("click", () => showTourStep(Math.max(0, tourStep - 1)));
document.querySelector("#tour-exit")?.addEventListener("click", endTour);
document.querySelector("#tour-brief-close")?.addEventListener("click", tourHideBrief);
document.querySelector("#tour-brief")?.addEventListener("click", (event) => {
  if (event.target.id === "tour-brief") tourHideBrief();
});
document.addEventListener("keydown", (event) => {
  if (tourStep < 0 || event.target.closest?.("input, textarea, select")) return;
  if (event.key === "Escape") {
    if (!document.querySelector("#tour-brief").hidden) tourHideBrief();
    else endTour();
  } else if (event.key === "ArrowRight" || event.key === "PageDown") {
    event.preventDefault();
    document.querySelector("#tour-next").click();
  } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
    event.preventDefault();
    showTourStep(Math.max(0, tourStep - 1));
  }
});
// Links from demo.html (#try=<sample>) fill in a made-up report so the visitor presses
// "Explain report" themselves and walks the real flow.
const TRY_SAMPLES = {
  "maria-blood-test": { person: "Maria (sample)", file: "maria-blood-test.pdf" },
  "raj-kidney-heart-uk": { person: "Dad (sample)", file: "raj-kidney-heart-uk.pdf" },
  "maria-ct-chest": { person: "Maria (sample)", file: "maria-ct-chest.pdf" },
};

async function loadTrySample() {
  reportFromPhoto = false;
  // "#try=<sample>/explain" (the homepage's "Try a sample report") also explains it in one tap.
  const [, id, explainNow] = window.location.hash.match(/^#try=([a-z0-9-]+)(\/explain)?$/) || [];
  const sample = id && TRY_SAMPLES[id];
  if (!sample) return;
  if (tourStep >= 0) endTour();
  window.showCareWiseSection?.("report-title", false);
  try {
    const response = await fetch(`assets/samples/${id}.txt`);
    if (!response.ok) throw new Error(String(response.status));
    document.querySelector("#report-text").value = (await response.text()).trim();
  } catch {
    reportStatus.textContent = "The sample report could not load. Check your connection and try again.";
    return;
  }
  document.querySelector("#report-person").value = sample.person;
  document.querySelector("#report-name").value = sample.file;
  syncWhoseChips();
  trackUsage("sample_opened");
  reportStatus.textContent = `Sample report for a made-up person is filled in. Press "Explain report" to see what FollowThrough Health does with it.`;
  if (history.replaceState) history.replaceState(null, "", "#report-title");
  scrollBelowHeader(document.querySelector(".report-panel"));
  document.querySelector("#analyze-report")?.focus({ preventScroll: true });
  if (explainNow) document.querySelector("#analyze-report")?.click();
}

if (window.location.hash === "#tour") startTour();
loadTrySample();
window.addEventListener("hashchange", () => {
  if (window.location.hash === "#tour" && tourStep < 0) startTour();
  loadTrySample();
});

function registerCareWiseServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (!["http:", "https:"].includes(window.location.protocol)) return;
  // When an updated service worker takes over, reload once so the new version shows.
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading || tourStep >= 0) return;
    reloading = true;
    window.location.reload();
  });
  navigator.serviceWorker.register("/sw.js").then((registration) => registration.update()).catch(() => {});
}

registerCareWiseServiceWorker();

// Typing or pasting over photo text means the numbers are the person's own again.
document.querySelector("#report-text")?.addEventListener("input", () => {
  reportFromPhoto = false;
});

// ---- Your data (Account): what is kept, download, activity, delete. ----
// Counts come only from this browser's storage and from the account's own
// export endpoints. Nothing here is invented: an empty list says so.
const YD_SECRET_KEYS = new Set(["carewiseAuthToken", "carewiseRefreshToken", "carewiseFounderToken"]);
const YD_ACTIVITY_LABELS = {
  user_created: "Account created",
  user_login: "Signed in",
  email_verification_requested: "Confirmation email sent",
  email_verified: "Email confirmed",
  password_reset_completed: "Password changed",
  refresh_token_rotated: "Sign-in renewed",
  refresh_token_revoked: "Signed out",
  two_factor_enabled: "Two-step sign-in turned on",
  two_factor_disabled: "Two-step sign-in turned off",
  profile_upserted: "Profile saved",
  report_uploaded: "Report saved",
  report_analyzed: "Report explained",
  medication_saved: "Medicine saved",
  care_plan_created: "Care plan made",
  doctor_share_created: "Doctor link made",
  doctor_share_revoked: "Doctor link turned off",
  care_team_added: "Clinician added to your care team",
  care_team_removed: "Clinician removed from your care team",
  subscription_checkout_created: "Plan checkout started",
  subscription_portal_opened: "Plan settings opened",
  data_deletion_requested: "Deletion requested",
  sign_in_method_added: "Sign-in method connected",
  sign_in_method_removed: "Sign-in method removed",
};

function ydStoredKeys() {
  const keys = [];
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key && key.startsWith("carewise")) keys.push(key);
    }
  } catch {}
  return keys;
}

function ydPlural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

function renderYourDataDevice() {
  const list = document.querySelector("#yd-device-list");
  if (!list) return;
  const reports = getReportHistory().length;
  const labs = getLabTrends().length;
  const reminders = getReminders().length;
  const record = getHealthRecord().length;
  const counted = new Set(["carewiseReports", "carewiseLabTrends", "carewiseReminders", HEALTH_RECORD_KEY]);
  const other = ydStoredKeys().filter((key) => !counted.has(key) && !YD_SECRET_KEYS.has(key)).length;
  const rows = [
    [reports, ydPlural(reports, "saved report", "saved reports")],
    [labs, ydPlural(labs, "lab tracker value", "lab tracker values")],
    [reminders, ydPlural(reminders, "reminder", "reminders")],
    [record, ydPlural(record, "health record item", "health record items")],
  ].filter(([count]) => count > 0).map(([, text]) => text);
  if (other) rows.push(ydPlural(other, "other setting or note", "other settings and notes"));
  list.innerHTML = rows.length
    ? rows.map((text) => `<li>${escapeHtml(text)}</li>`).join("")
    : "<li>Nothing is saved on this device yet.</li>";
}

async function checkYourDataAccount() {
  const list = document.querySelector("#yd-account-list");
  const status = document.querySelector("#yd-status");
  if (!list) return;
  if (!authToken) {
    list.innerHTML = "<li>Sign in to see what is saved in your account.</li>";
    return;
  }
  list.innerHTML = "<li>Checking…</li>";
  try {
    const payload = await apiGet("/privacy/me/export-summary");
    const counts = payload.counts || {};
    const rows = [
      [counts.reports, "saved report", "saved reports"],
      [counts.report_analyses, "report explanation", "report explanations"],
      [counts.medications, "medicine", "medicines"],
      [counts.care_plans, "care plan", "care plans"],
      [counts.consent_records, "consent record", "consent records"],
      [counts.subscriptions, "plan record", "plan records"],
    ].map(([count, one, many]) => [Number(count) || 0, one, many])
      .filter(([count]) => count > 0)
      .map(([count, one, many]) => ydPlural(count, one, many));
    list.innerHTML = rows.length
      ? rows.map((text) => `<li>${escapeHtml(text)}</li>`).join("")
      : "<li>Nothing is saved in your account yet.</li>";
    if (status) status.textContent = "";
  } catch {
    list.innerHTML = "<li>We couldn't check your account right now. Please try again.</li>";
  }
}

function ydDownload(name, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ydToday() {
  return new Date().toISOString().slice(0, 10);
}

function downloadYourDeviceData() {
  const data = {};
  for (const key of ydStoredKeys()) {
    if (YD_SECRET_KEYS.has(key)) continue; // sign-in tokens never go in the file
    const raw = localStorage.getItem(key);
    try { data[key] = JSON.parse(raw); } catch { data[key] = raw; }
  }
  ydDownload(`followthrough-this-device-${ydToday()}.json`, {
    exported_at: new Date().toISOString(),
    source: "This browser only",
    data,
  });
  const status = document.querySelector("#yd-status");
  if (status) status.textContent = "Downloaded the data kept on this device.";
}


async function fetchYourAccountExport() {
  if (!ydExportCache) ydExportCache = await apiGet("/privacy/me/export");
  return ydExportCache;
}

async function downloadYourAccountData() {
  const status = document.querySelector("#yd-status");
  if (!authToken) {
    if (status) status.textContent = "Sign in to download your account data.";
    return;
  }
  if (status) status.textContent = "Preparing your download…";
  try {
    ydExportCache = null;
    const payload = await fetchYourAccountExport();
    ydDownload(`followthrough-account-${ydToday()}.json`, payload);
    if (status) status.textContent = "Downloaded your account data.";
  } catch {
    if (status) status.textContent = "We couldn't prepare your download right now. Please try again.";
  }
}

async function renderYourDataActivity() {
  const list = document.querySelector("#yd-activity");
  if (!list || !authToken) return;
  list.innerHTML = "<li>Loading…</li>";
  try {
    const payload = await fetchYourAccountExport();
    const events = (payload.audit_events || [])
      .filter((event) => event && event.action && event.created_at)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .slice(0, 20);
    if (!events.length) {
      list.innerHTML = "<li>No account activity recorded yet.</li>";
      return;
    }
    list.innerHTML = events.map((event) => {
      const label = YD_ACTIVITY_LABELS[event.action] || "Other account activity";
      const when = new Date(event.created_at);
      const shown = Number.isNaN(when.getTime()) ? "" : when.toLocaleString();
      return `<li>${escapeHtml(label)}${shown ? `<time datetime="${escapeHtml(String(event.created_at))}">${escapeHtml(shown)}</time>` : ""}</li>`;
    }).join("");
  } catch {
    list.innerHTML = "<li>We couldn't load your activity right now. Please try again.</li>";
  }
}

function clearYourDevice() {
  const confirmed = window.confirm("Clear this device? This removes reports, reminders and everything else FollowThrough Health keeps in this browser, and signs you out here. Your account, if you have one, is not deleted.");
  const status = document.querySelector("#yd-status");
  if (!confirmed) {
    if (status) status.textContent = "Nothing was cleared.";
    return;
  }
  for (const key of ydStoredKeys()) localStorage.removeItem(key);
  try { sessionStorage.removeItem("carewiseFounderToken"); } catch {}
  clearAuthSession();
  window.location.hash = "#your-data";
  window.location.reload();
}

function initializeYourData() {
  if (!document.querySelector("#your-data")) return;
  renderYourDataDevice();
  if (authToken) checkYourDataAccount();
  document.querySelector("#yd-account-check")?.addEventListener("click", checkYourDataAccount);
  document.querySelector("#yd-download-device")?.addEventListener("click", downloadYourDeviceData);
  document.querySelector("#yd-download-account")?.addEventListener("click", downloadYourAccountData);
  document.querySelector("#yd-clear-device")?.addEventListener("click", clearYourDevice);
  document.querySelector("#yd-activity-details")?.addEventListener("toggle", (event) => {
    if (event.target.open) renderYourDataActivity();
  });
  window.addEventListener("storage", renderYourDataDevice);
  document.querySelector("a[href='#your-data']")?.addEventListener("click", renderYourDataDevice);
}

initializeYourData();

// ---- Care team (Account): which clinicians may see this patient's saved records. ----
// Uses /patients/{id}/care-team. The panel stays hidden unless the person is signed in,
// has a saved profile, and the server answers, so it never shows a screen that can't work.

function careTeamDate(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";
}

function careTeamActive(item) {
  if (item.revoked_at) return false;
  return !item.expires_at || new Date(item.expires_at).getTime() > Date.now();
}

function renderCareTeam(items) {
  const list = document.querySelector("#clinician-access-list");
  if (!list) return;
  const active = items.filter(careTeamActive);
  if (!active.length) {
    list.innerHTML = '<li class="clinician-access-empty">No clinicians can see your records.</li>';
    return;
  }
  list.innerHTML = active.map((item) => {
    const since = careTeamDate(item.created_at);
    const until = item.expires_at ? `until ${careTeamDate(item.expires_at)}` : "until you remove them";
    return `<li>
      <span class="clinician-access-who"><strong>${escapeHtml(item.clinician_email || "Clinician")}</strong><span>${since ? `Added ${escapeHtml(since)}, ` : ""}${escapeHtml(until)}</span></span>
      <button class="secondary-button" type="button" data-clinician-remove="${escapeHtml(item.id)}" data-clinician-email="${escapeHtml(item.clinician_email || "")}">Remove</button>
    </li>`;
  }).join("");
}

async function loadCareTeam() {
  const panel = document.querySelector("#clinician-access");
  if (!panel) return;
  if (!authToken) {
    delete panel.dataset.ready;
    careTeamPatientId = "";
    return;
  }
  try {
    const me = await apiGet("/patients/me/profile");
    careTeamPatientId = me?.profile?.id || "";
    if (!careTeamPatientId) {
      delete panel.dataset.ready;
      return;
    }
    const payload = await apiGet(`/patients/${encodeURIComponent(careTeamPatientId)}/care-team`);
    renderCareTeam(Array.isArray(payload?.items) ? payload.items : []);
    panel.dataset.ready = "true";
  } catch {
    // Not available on this server yet, or offline: show nothing rather than a broken screen.
    delete panel.dataset.ready;
  }
}

async function addToCareTeam(event) {
  event.preventDefault();
  const status = document.querySelector("#clinician-access-status");
  const emailInput = document.querySelector("#clinician-access-email");
  const email = emailInput.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.textContent = "Enter the clinician's email address.";
    emailInput.focus();
    return;
  }
  const days = Number(document.querySelector("#clinician-access-days").value) || null;
  const button = document.querySelector("#clinician-access-add");
  button.disabled = true;
  status.textContent = "Adding…";
  try {
    await apiPost(`/patients/${encodeURIComponent(careTeamPatientId)}/care-team`, { clinician_email: email, days });
    emailInput.value = "";
    status.textContent = `${email} can now see your saved records${days ? ` for ${days} days` : ""}.`;
    await loadCareTeam();
  } catch (error) {
    status.textContent = getBackendErrorStatus(error) === 400
      ? "That email isn't a confirmed FollowThrough Health clinician account. Check the address with your clinic."
      : "We couldn't add them right now. Please try again.";
  } finally {
    button.disabled = false;
  }
}

async function removeFromCareTeam(button) {
  const status = document.querySelector("#clinician-access-status");
  const email = button.dataset.clinicianEmail || "this clinician";
  if (!window.confirm(`Remove ${email} from your care team? They will no longer be able to see your records.`)) return;
  button.disabled = true;
  try {
    await requestJson("DELETE", `/patients/${encodeURIComponent(careTeamPatientId)}/care-team/${encodeURIComponent(button.dataset.clinicianRemove)}`);
    status.textContent = `${email} was removed and can no longer see your records.`;
    await loadCareTeam();
  } catch {
    button.disabled = false;
    status.textContent = "We couldn't remove them right now. Please try again.";
  }
}

function initializeCareTeam() {
  if (!document.querySelector("#clinician-access")) return;
  document.querySelector("#clinician-access-form")?.addEventListener("submit", addToCareTeam);
  document.querySelector("#clinician-access-list")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-clinician-remove]");
    if (button) removeFromCareTeam(button);
  });
  if (authToken && careTeamLoadedFor !== authToken) {
    careTeamLoadedFor = authToken;
    loadCareTeam();
  }
}

initializeCareTeam();

// ---- Continue with Google / Apple / Microsoft, and Account → Sign-in methods. ----
// The server (backend #55) runs the provider flow. This page only:
// 1. makes a random secret, keeps it in this tab, and sends its SHA-256 to /start;
// 2. on return, trades the one-time code in the URL fragment, plus the secret, for a sign-in.
// Nothing shows until the server lists a configured provider.
const PROVIDER_NAMES = { google: "Google", apple: "Apple", microsoft: "Microsoft" };
const SIGNIN_SECRET_KEY = "carewiseSignInSecret";
const SIGNIN_ERRORS = {
  cancelled: "Sign-in was cancelled. Nothing was changed.",
  expired: "That sign-in took too long or was already used. Please try again.",
  failed: "We couldn't finish signing you in. Please try again.",
  invalid: "We couldn't finish signing you in. Please try again.",
};
let signInProviders = [];

function randomSecret() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function startProviderSignIn(provider, link = false) {
  const status = link ? document.querySelector("#signin-methods-status") : null;
  try {
    const secret = randomSecret();
    sessionStorage.setItem(SIGNIN_SECRET_KEY, secret);
    const binding = await sha256Hex(secret);
    const path = `/auth/oidc/${encodeURIComponent(provider)}/${link ? "link-start" : "start"}`;
    const response = await apiPost(path, { platform: "web", binding }, link ? {} : { skipAuth: true });
    const url = String(response?.authorization_url || "");
    if (!/^https:\/\/(accounts\.google\.com|appleid\.apple\.com|login\.microsoftonline\.com)\//.test(url)) throw new Error("unexpected provider URL");
    window.location.assign(url);
  } catch {
    const message = "We couldn't open that sign-in right now. Please try again.";
    if (status) status.textContent = message;
    else updateAuthStatus(message);
  }
}

function providerErrorMessage(error) {
  const status = getBackendErrorStatus(error);
  if (status === 409) return "This email is already linked to an account. Sign in to that account first to connect this method.";
  if (status === 403) return "This account can't be used to sign in here. Sign in with your email, then connect it from Account.";
  return SIGNIN_ERRORS.failed;
}

async function finishProviderSignIn() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const code = params.get("signin-code");
  const failure = params.get("signin-error");
  if (!code && !failure) return;
  // Take the code out of the address bar and history straight away.
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}#account-title`);
  window.showCareWiseSection?.("account-title", false);
  let secret = "";
  try { secret = sessionStorage.getItem(SIGNIN_SECRET_KEY) || ""; sessionStorage.removeItem(SIGNIN_SECRET_KEY); } catch {}
  if (failure || !secret) {
    updateAuthStatus(SIGNIN_ERRORS[failure] || SIGNIN_ERRORS.expired);
    return;
  }
  try {
    const response = await apiPost("/auth/oidc/exchange", { code, secret }, { skipAuth: true });
    if (response.linked) {
      const status = document.querySelector("#signin-methods-status");
      if (status) status.textContent = `${PROVIDER_NAMES[response.linked] || "That account"} is now connected. You can use it to sign in.`;
      loadSignInMethods();
      return;
    }
    if (response.two_factor_required) {
      askForTwoFactorCode(response.challenge);
      return;
    }
    await saveAuthToken(response, response.created ? "signup" : "login");
  } catch (error) {
    const message = providerErrorMessage(error);
    updateAuthStatus(message);
    const status = document.querySelector("#signin-methods-status");
    if (status && authToken) status.textContent = message;
  }
}

async function loadSignInProviders() {
  const box = document.querySelector("#auth-providers");
  if (!box) return;
  try {
    const payload = await apiGet("/auth/providers", { skipAuth: true, timeoutMs: 8000 });
    signInProviders = (payload?.providers || []).filter((name) => PROVIDER_NAMES[name]);
  } catch {
    signInProviders = [];
  }
  box.querySelectorAll("[data-provider]").forEach((button) => {
    button.hidden = !signInProviders.includes(button.dataset.provider);
  });
  box.hidden = signInProviders.length === 0;
}

async function loadSignInMethods() {
  const panel = document.querySelector("#signin-methods");
  if (!panel) return;
  if (!authToken) {
    delete panel.dataset.ready;
    return;
  }
  let payload;
  try {
    payload = await apiGet("/auth/identities");
  } catch {
    delete panel.dataset.ready; // older server without sign-in methods: show nothing
    return;
  }
  const list = document.querySelector("#signin-methods-list");
  const identities = payload.identities || [];
  const rows = [];
  if (payload.has_password) {
    rows.push(`<li><span class="signin-method-who"><strong>Email and password</strong><span>${escapeHtml(payload.email || "")}</span></span></li>`);
  }
  identities.forEach((item) => {
    rows.push(`<li><span class="signin-method-who"><strong>${escapeHtml(PROVIDER_NAMES[item.provider] || item.provider)}</strong><span>${escapeHtml(item.email || "Connected")}</span></span>
      <button class="secondary-button" type="button" data-signin-remove="${escapeHtml(item.id)}" data-signin-name="${escapeHtml(PROVIDER_NAMES[item.provider] || item.provider)}">Remove</button></li>`);
  });
  list.innerHTML = rows.join("") || "<li>No sign-in methods found.</li>";
  const linked = new Set(identities.map((item) => item.provider));
  const add = document.querySelector("#signin-methods-add");
  const available = (payload.available || []).filter((name) => PROVIDER_NAMES[name] && !linked.has(name));
  add.innerHTML = available.map((name) => `<button class="secondary-button" type="button" data-signin-connect="${escapeHtml(name)}">Connect ${escapeHtml(PROVIDER_NAMES[name])}</button>`).join("");
  // With no provider switched on and only a password, there is nothing to manage yet.
  if (!identities.length && !available.length) {
    delete panel.dataset.ready;
    return;
  }
  panel.dataset.ready = "true";
}

async function removeSignInMethod(button) {
  const status = document.querySelector("#signin-methods-status");
  const name = button.dataset.signinName || "this sign-in method";
  if (!window.confirm(`Remove ${name} as a way to sign in? Your account and saved reports stay as they are.`)) return;
  let password = "";
  const listHasPassword = Boolean(document.querySelector("#signin-methods-list")?.textContent.includes("Email and password"));
  if (listHasPassword) {
    password = window.prompt("To confirm it's you, enter your FollowThrough Health password.") || "";
    if (!password) {
      status.textContent = "Nothing was removed.";
      return;
    }
  }
  button.disabled = true;
  try {
    await apiPost(`/auth/identities/${encodeURIComponent(button.dataset.signinRemove)}/remove`, { password });
    status.textContent = `${name} was removed. You can connect it again at any time.`;
    loadSignInMethods();
  } catch (error) {
    button.disabled = false;
    const code = getBackendErrorStatus(error);
    status.textContent = code === 409
      ? "This is your only way to sign in. Set a password with \"Forgot password?\" first, then remove it."
      : code === 403
        ? "That password didn't match. Nothing was removed."
        : "We couldn't remove it right now. Please try again.";
  }
}

function initializeProviderSignIn() {
  document.querySelector("#auth-providers")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-provider]");
    if (button) startProviderSignIn(button.dataset.provider);
  });
  document.querySelector("#signin-methods")?.addEventListener("click", (event) => {
    const connect = event.target.closest("[data-signin-connect]");
    if (connect) startProviderSignIn(connect.dataset.signinConnect, true);
    const remove = event.target.closest("[data-signin-remove]");
    if (remove) removeSignInMethod(remove);
  });
  loadSignInProviders();
  finishProviderSignIn().finally(() => loadSignInMethods());
}

initializeProviderSignIn();
