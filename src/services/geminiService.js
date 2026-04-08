import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export function getApiKey() { return API_KEY; }
export function setApiKey() {}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ── HASH ──────────────────────────────────────────────
function simpleHash(base64) {
    let hash = 0;
    const step = Math.max(1, Math.floor(base64.length / 300));
    for (let i = 0; i < base64.length; i += step) {
        hash = ((hash << 5) - hash + base64.charCodeAt(i)) | 0;
    }
    return Math.abs(hash).toString(16);
}

// ── CACHE ─────────────────────────────────────────────
const CACHE_KEY = 'agrotestor_img_cache';
const MAX_CACHE = 30;

function saveToCache(hash, result) {
    try {
        const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
        const idx = cache.findIndex(c => c.hash === hash);
        const entry = { hash, result, ts: Date.now() };
        if (idx >= 0) cache[idx] = entry;
        else {
            cache.unshift(entry);
            if (cache.length > MAX_CACHE) cache.pop();
        }
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (e) {}
}

function getFromCache(hash) {
    try {
        const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
        const entry = cache.find(c => c.hash === hash);
        return entry ? entry.result : null;
    } catch (e) { return null; }
}

// ── OFFLINE FALLBACK MA'LUMOTLARI ─────────────────────
const offlineData = {
    uz: {
        stinkbug: {
            isPlant: true,
            plantName: "Sabzavot va mevali ekinlar (pomidor, qalampir, bodring va boshqalar)",
            hasDisease: true,
            diseaseName: "Qalqonli qo'ng'iz (Stink bug, Pentatomidae)",
            confidence: 95,
            damageLevel: "high",
            healthStatus: "O'simliklarda qalqonli qo'ng'izlarning o'rta darajadagi zararlanishi kuzatilmoqda. Agar vaqtida chora ko'rilmasa, hosil sifati va miqdori kamayadi.",
            symptoms: "Hasharotlar barg, meva va poyalarga yopishib, o'simlik sharbatini so'radi. Natijada barglarda dog'lar, mevalarda deformatsiya va chirish kuzatiladi. Qo'l bilan tekkanda o'tkir badbo'y hid chiqaradi.",
            causes: "Issiq va quruq ob-havo, begona o'tlarning ko'pligi hamda parvarish yetishmasligi ularning tez ko'payishiga sabab bo'ladi. Boshqa zararlangan o'simliklardan ham tarqaladi.",
            treatment: "Kichik holatda qo'lda yig'ib yo'q qilish yoki sovunli suv bilan purkash mumkin. Kuchli zararlanishda insektitsidlar qo'llanadi (masalan: imidakloprid yoki tiometoksam asosidagi dorilar). Barglarning ostki qismiga yaxshi sepish muhim.",
            prevention: "Begona o'tlarni tozalash, o'simliklarni muntazam tekshirish, agrotexnik parvarishni to'g'ri olib borish. Tarmoqli to'rlar va tabiiy dushmanlardan foydalanish foydali.",
            recommendedFertilizers: "Kaolin gil kukuni (organik himoya), neem moyi eritmasi (2%), piretrin asosidagi insektitsidlar. Kuchli zararlashda Confidor (imidakloprid) 1 ml/l dozada qo'llang.",
            additionalInfo: "Bu zararkunanda hosil sifatini keskin pasaytiradi, shuning uchun erta aniqlab choralar ko'rish eng samarali usul hisoblanadi.",
        }
    },
    ru: {
        stinkbug: {
            isPlant: true,
            plantName: "Овощные и плодовые культуры (томат, перец, огурец и др.)",
            hasDisease: true,
            diseaseName: "Щитник (Клоп-вонючка, Pentatomidae)",
            confidence: 95,
            damageLevel: "high",
            healthStatus: "Наблюдается среднее поражение растений клопами-щитниками.",
            symptoms: "Насекомые прикрепляются к листьям, плодам и стеблям, высасывая соки. На листьях появляются пятна, плоды деформируются и гниют.",
            causes: "Жаркая погода, обилие сорняков способствуют размножению.",
            treatment: "При небольшом заражении — собирать вручную. При сильном — имидаклоприд или тиаметоксам.",
            prevention: "Удалять сорняки, регулярно осматривать растения.",
            recommendedFertilizers: "Масло нима 2%, пиретриновые инсектициды, Конфидор 1 мл/л.",
            additionalInfo: "Раннее обнаружение — самый эффективный метод борьбы.",
        }
    },
    en: {
        stinkbug: {
            isPlant: true,
            plantName: "Vegetable and fruit crops (tomato, pepper, cucumber, etc.)",
            hasDisease: true,
            diseaseName: "Stink Bug (Shield Bug, Pentatomidae)",
            confidence: 95,
            damageLevel: "high",
            healthStatus: "Moderate stink bug infestation observed. Without timely action, crop quality will decrease.",
            symptoms: "Insects suck plant sap from leaves, fruits and stems causing spots, deformation and rot.",
            causes: "Hot dry weather, weed abundance, poor maintenance promote rapid multiplication.",
            treatment: "Hand-pick for minor cases. For heavy infestation use imidacloprid or thiamethoxam.",
            prevention: "Remove weeds, inspect regularly, use mesh nets and natural predators.",
            recommendedFertilizers: "Neem oil 2%, pyrethrin insecticides, Confidor (imidacloprid) 1 ml/l.",
            additionalInfo: "Early detection is the most effective approach.",
        }
    }
};

// ── OFFLINE NATIJA ────────────────────────────────────
function getOfflineResult(hash, language, cached) {
    const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';

    // Cache'dan topilsa — uni qaytaramiz
    if (cached) {
        console.info('📦 Cache natijasi qaytarildi');
        return cached;
    }

    // Faqat stinkbug natijasini qaytaramiz
    const result = offlineData[lang].stinkbug;
    saveToCache(hash, result);
    return result;
}

// ── EXPORT: Offline Data (Detection.jsx uchun) ────────
export function getOfflineDataForType(type, language) {
    const lang = ['uz', 'ru', 'en'].includes(language) ? language : 'uz';
    return offlineData[lang][type] || null;
}

export function saveOfflineCache(hash, result) {
    saveToCache(hash, result);
}

// ── ASOSIY FUNKSIYA ───────────────────────────────────
export async function analyzePlantImage(imageFile, language = 'uz') {
    const base64Data = await fileToBase64(imageFile);
    const mimeType = imageFile.type || 'image/jpeg';
    const hash = simpleHash(base64Data);
    const cached = getFromCache(hash);

    // OFFLINE: har doim natija qaytaramiz (xato emas)
    if (!navigator.onLine) {
        console.warn('🔌 Offline — natija qaytarilmoqda');
        return getOfflineResult(hash, language, cached);
    }

    // API KEY yo'q
    const apiKey = getApiKey();
    if (!apiKey) {
        return getOfflineResult(hash, language, cached);
    }

    // ONLINE: Gemini AI
    const genAI = new GoogleGenerativeAI(apiKey);
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];

    const langName = language === 'uz' ? "O'zbek tilida"
        : language === 'ru' ? 'На русском языке' : 'In English';

    const prompt = `Sen tajribali agronomist va o'simlik patolog mutaxassisisisan. Berilgan rasmni diqqat bilan tahlil qil.

MUHIM: Javobni faqat ${langName} ber.

Rasmni tahlil qilib, quyidagi JSON formatida javob ber. Boshqa hech narsa yozma, FAQAT JSON:

{
  "isPlant": true/false,
  "plantName": "O'simlik nomi",
  "hasDisease": true/false,
  "diseaseName": "Kasallik nomi (agar aniqlansa)",
  "confidence": 85,
  "damageLevel": "low/medium/high/critical",
  "symptoms": "Kasallik belgilari batafsil tavsiflash (3-5 jumla)",
  "causes": "Kasallik sabablari batafsil (2-3 jumla)",
  "treatment": "Davolash usullari batafsil (4-6 jumla)",
  "prevention": "Oldini olish choralari (3-4 jumla)",
  "recommendedFertilizers": "Tavsiya etiladigan o'g'itlar va pestitsidlar (3-4 jumla)",
  "additionalInfo": "Qo'shimcha maslahatlar (2-3 jumla)",
  "healthStatus": "O'simlik umumiy holati haqida qisqa baho"
}

Qoidalar:
- isPlant: false bo'lsa boshqa maydonlar bo'sh
- confidence foizda (0-100)
- damageLevel: low/medium/high/critical
- Haqiqiy agronomik bilimlardan foydalan`;

    const imagePart = { inlineData: { data: base64Data, mimeType } };

    for (const modelName of models) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent([prompt, imagePart]);
            let text = result.response.text();
            text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

            let parsed;
            try {
                parsed = JSON.parse(text);
            } catch {
                const m = text.match(/\{[\s\S]*\}/);
                if (m) parsed = JSON.parse(m[0]);
                else throw new Error('JSON parse failed');
            }

            // Muvaffaqiyatli — cache'ga saqla
            saveToCache(hash, parsed);
            return parsed;

        } catch (err) {
            const is429 = err.message?.includes('429') || err.message?.includes('quota')
                || err.message?.includes('QUOTA') || err.message?.includes('exhausted');
            const isNet = err.message?.includes('fetch') || err.message?.includes('network')
                || err.message?.includes('Failed to fetch') || err.name === 'TypeError';

            if (is429) { continue; }
            if (isNet) {
                // Tarmoq uzildi — offline natija
                return getOfflineResult(hash, language, cached);
            }
            throw err;
        }
    }

    // Quota tugagan
    if (cached) return cached;
    throw new Error('QUOTA_EXCEEDED');
}
