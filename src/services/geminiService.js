import { GoogleGenerativeAI } from '@google/generative-ai';

// API key to'g'ridan-to'g'ri kodda saqlangan
const API_KEY = 'AIzaSyDSz1BIKNc2EfZdnFpZCtpIAIKJLOxTfX0';

export function getApiKey() {
    return API_KEY;
}

export function setApiKey(key) {
    // Endi kerak emas, lekin ketma-ketlik uchun qoldirildi
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

export async function analyzePlantImage(imageFile, language = 'uz') {
    const apiKey = getApiKey();
    if (!apiKey) {
        throw new Error('API_KEY_MISSING');
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // Model tartibi: avval eng yaxshisi, quota tugasa boshqasiga o'tadi
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
    let lastError = null;

    const base64Data = await fileToBase64(imageFile);
    const mimeType = imageFile.type || 'image/jpeg';

    const langName = language === 'uz' ? "O'zbek tilida" : language === 'ru' ? 'На русском языке' : 'In English';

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
  "treatment": "Davolash usullari batafsil, qaysi preparatlar, qanday qo'llash kerak (4-6 jumla)",
  "prevention": "Oldini olish choralari batafsil (3-4 jumla)",
  "recommendedFertilizers": "Tavsiya etiladigan o'g'itlar va pestitsidlar nomlari, dozalari (3-4 jumla)",
  "additionalInfo": "Qo'shimcha muhim ma'lumotlar, fermerga maslahatlar (2-3 jumla)",
  "healthStatus": "O'simlik umumiy sog'lig'i haqida qisqa baho"
}

Qoidalar:
- Agar rasmda o'simlik ko'rinmasa, isPlant: false qil va boshqa maydonlarni bo'sh qoldir
- Agar o'simlik sog'lom bo'lsa, hasDisease: false qil, lekin o'simlik nomi va sog'lik holati haqida yoz
- confidence - ishonch darajasi foizda (0-100)
- damageLevel - zarar darajasi: low (past), medium (o'rta), high (yuqori), critical (jiddiy)
- Barcha maydonlarni iloji boricha batafsil va aniq to'ldir
- Preparatlar, o'g'itlar nomlarini aniq ber
- Haqiqiy agronomik bilimlardan foydalan`;

    const imagePart = {
        inlineData: {
            data: base64Data,
            mimeType: mimeType,
        },
    };

    for (const modelName of models) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent([prompt, imagePart]);
            const response = await result.response;
            let text = response.text();

            // Clean JSON from markdown code blocks
            text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

            try {
                return JSON.parse(text);
            } catch (e) {
                const jsonMatch = text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[0]);
                }
                throw new Error('Failed to parse AI response');
            }
        } catch (err) {
            const is429 = err.message?.includes('429') || err.message?.includes('quota') || err.message?.includes('QUOTA') || err.message?.includes('Resource has been exhausted');
            if (is429) {
                lastError = err;
                continue; // keyingi modelni sinab ko'r
            }
            throw err; // boshqa xato bo'lsa to'xtat
        }
    }

    // Barcha modellar quota tugagan
    throw new Error('QUOTA_EXCEEDED');
}
