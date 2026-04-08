import { createContext, useContext, useState, useEffect } from 'react';
import translations from '../i18n/translations';

const AppContext = createContext();

// Mock disease database
const diseaseDatabase = [
    {
        id: 1,
        name: { uz: "Kech fitoftoroz", ru: "Фитофтороз", en: "Late Blight" },
        plant: { uz: "Pomidor", ru: "Помидор", en: "Tomato" },
        symptoms: {
            uz: "Barglarda qo'ng'ir dog'lar, oq mog'or, mevalar chiriydi",
            ru: "Коричневые пятна на листьях, белая плесень, гниение плодов",
            en: "Brown spots on leaves, white mold, fruit rot"
        },
        causes: {
            uz: "Phytophthora infestans zamburug'i, yuqori namlik",
            ru: "Гриб Phytophthora infestans, высокая влажность",
            en: "Phytophthora infestans fungus, high humidity"
        },
        treatment: {
            uz: "Fungitsidlar (Ridomil Gold, Bravo), kasallangan qismlarni olib tashlash",
            ru: "Фунгициды (Ридомил Голд, Браво), удаление поражённых частей",
            en: "Fungicides (Ridomil Gold, Bravo), remove infected parts"
        },
        prevention: {
            uz: "Havo aylanishini ta'minlash, sug'orishni nazorat qilish, chidamli navlarni ekish",
            ru: "Обеспечить вентиляцию, контролировать полив, сажать устойчивые сорта",
            en: "Ensure air circulation, control irrigation, plant resistant varieties"
        },
        fertilizers: {
            uz: "Kaliy va fosfor o'g'itlari",
            ru: "Калийные и фосфорные удобрения",
            en: "Potassium and phosphorus fertilizers"
        },
        damageLevel: 'high',
        color: '#e74c3c',
        icon: '🍅'
    },
    {
        id: 2,
        name: { uz: "Un shudring", ru: "Мучнистая роса", en: "Powdery Mildew" },
        plant: { uz: "Bug'doy", ru: "Пшеница", en: "Wheat" },
        symptoms: {
            uz: "Barglarda oq kukun ko'rinishidagi qatlam",
            ru: "Белый порошкообразный налёт на листьях",
            en: "White powdery coating on leaves"
        },
        causes: {
            uz: "Erysiphe graminis zamburug'i, quruq ob-havo",
            ru: "Гриб Erysiphe graminis, сухая погода",
            en: "Erysiphe graminis fungus, dry weather"
        },
        treatment: {
            uz: "Oltingugurt asosidagi fungitsidlar, Tilt preparati",
            ru: "Серные фунгициды, препарат Тилт",
            en: "Sulfur-based fungicides, Tilt preparation"
        },
        prevention: {
            uz: "Chidamli navlarni tanlash, almashlab ekish",
            ru: "Выбор устойчивых сортов, смена культур",
            en: "Choose resistant varieties, crop rotation"
        },
        fertilizers: {
            uz: "Azotli o'g'itlarni kamaytirish",
            ru: "Уменьшить азотные удобрения",
            en: "Reduce nitrogen fertilizers"
        },
        damageLevel: 'medium',
        color: '#f39c12',
        icon: '🌾'
    },
    {
        id: 3,
        name: { uz: "Paxta qurti", ru: "Хлопковая совка", en: "Cotton Bollworm" },
        plant: { uz: "Paxta", ru: "Хлопок", en: "Cotton" },
        symptoms: {
            uz: "Ko'saklarda teshiklar, qurt izlari, paxta tolasi shikastlanishi",
            ru: "Отверстия в коробочках, следы гусениц, повреждение волокна",
            en: "Holes in bolls, caterpillar traces, fiber damage"
        },
        causes: {
            uz: "Helicoverpa armigera hasharotining lichinkasi",
            ru: "Личинки бабочки Helicoverpa armigera",
            en: "Larvae of Helicoverpa armigera moth"
        },
        treatment: {
            uz: "Biologik insektitsidlar, BT preparatlari",
            ru: "Биологические инсектициды, BT препараты",
            en: "Biological insecticides, BT preparations"
        },
        prevention: {
            uz: "Feromon tutqichlar, tabiiy dushmanlarni saqlash",
            ru: "Феромонные ловушки, сохранение естественных врагов",
            en: "Pheromone traps, preserve natural enemies"
        },
        fertilizers: {
            uz: "Kaliy sulfat",
            ru: "Сульфат калия",
            en: "Potassium sulfate"
        },
        damageLevel: 'critical',
        color: '#c0392b',
        icon: '🌿'
    },
    {
        id: 4,
        name: { uz: "Zang kasalligi", ru: "Ржавчина", en: "Rust Disease" },
        plant: { uz: "Bug'doy", ru: "Пшеница", en: "Wheat" },
        symptoms: {
            uz: "Barglarda to'q sariq-jigarrang dog'lar, sporalar",
            ru: "Тёмные оранжево-коричневые пятна на листьях, споры",
            en: "Dark orange-brown spots on leaves, spores"
        },
        causes: {
            uz: "Puccinia zamburug'i, nam iqlim",
            ru: "Гриб Puccinia, влажный климат",
            en: "Puccinia fungus, humid climate"
        },
        treatment: {
            uz: "Propiconazole fungitsidlari",
            ru: "Фунгициды Пропиконазол",
            en: "Propiconazole fungicides"
        },
        prevention: {
            uz: "Chidamli navlarni ekish, o'z vaqtida ekish",
            ru: "Посадка устойчивых сортов, своевременная посадка",
            en: "Plant resistant varieties, timely planting"
        },
        fertilizers: {
            uz: "Fosforli o'g'itlar",
            ru: "Фосфорные удобрения",
            en: "Phosphorus fertilizers"
        },
        damageLevel: 'high',
        color: '#d35400',
        icon: '🌾'
    },
    {
        id: 5,
        name: { uz: "Fuzarioz so'lish", ru: "Фузариозное увядание", en: "Fusarium Wilt" },
        plant: { uz: "Pomidor", ru: "Помидор", en: "Tomato" },
        symptoms: {
            uz: "O'simlik so'lishi, barglar sarg'ayishi, poyaning qorayishi",
            ru: "Увядание растения, пожелтение листьев, потемнение стебля",
            en: "Plant wilting, leaf yellowing, stem darkening"
        },
        causes: {
            uz: "Fusarium oxysporum zamburug'i, tuproq orqali tarqaladi",
            ru: "Гриб Fusarium oxysporum, передаётся через почву",
            en: "Fusarium oxysporum fungus, soil-borne transmission"
        },
        treatment: {
            uz: "Biologik fungitsidlar (Trichodermin), kasallangan o'simliklarni olib tashlash",
            ru: "Биофунгициды (Триходермин), удаление больных растений",
            en: "Biofungicides (Trichodermin), remove infected plants"
        },
        prevention: {
            uz: "Tuproqni dezinfeksiya qilish, almashlab ekish",
            ru: "Дезинфекция почвы, смена культур",
            en: "Soil disinfection, crop rotation"
        },
        fertilizers: {
            uz: "Kalsiy nitrat, kompost",
            ru: "Кальциевая нитра, компост",
            en: "Calcium nitrate, compost"
        },
        damageLevel: 'high',
        color: '#8e44ad',
        icon: '🍅'
    },
    {
        id: 6,
        name: { uz: "Shira (o'simlik biti)", ru: "Тля", en: "Aphids" },
        plant: { uz: "Sabzavotlar", ru: "Овощи", en: "Vegetables" },
        symptoms: {
            uz: "Barglarning buralishi, yopishqoq suyuqlik, o'simlik zaiflanishi",
            ru: "Скручивание листьев, липкая жидкость, ослабление растения",
            en: "Leaf curling, sticky liquid, plant weakening"
        },
        causes: {
            uz: "Aphididae oilasiga mansub hasharotlar",
            ru: "Насекомые семейства Aphididae",
            en: "Insects of Aphididae family"
        },
        treatment: {
            uz: "Neem moyi, insektitsid sovunlar, biologik usullar",
            ru: "Масло ним, инсектицидное мыло, биологические методы",
            en: "Neem oil, insecticidal soap, biological methods"
        },
        prevention: {
            uz: "Xo'jalik dalada tartibliligi, foydali hasharotlarni jalb qilish",
            ru: "Порядок на полях, привлечение полезных насекомых",
            en: "Field sanitation, attract beneficial insects"
        },
        fertilizers: {
            uz: "Muvozanatli NPK o'g'itlari",
            ru: "Сбалансированные NPK удобрения",
            en: "Balanced NPK fertilizers"
        },
        damageLevel: 'medium',
        color: '#27ae60',
        icon: '🥬'
    },
    {
        id: 7,
        name: { uz: "Bakterial dog'lanish", ru: "Бактериальная пятнистость", en: "Bacterial Spot" },
        plant: { uz: "Qalampir", ru: "Перец", en: "Pepper" },
        symptoms: {
            uz: "Barglarda suv rang dog'lar, mevalar zararlanishi",
            ru: "Водянистые пятна на листьях, поражение плодов",
            en: "Water-soaked spots on leaves, fruit lesions"
        },
        causes: {
            uz: "Xanthomonas bakteriyasi, yomg'ir orqali tarqaladi",
            ru: "Бактерия Xanthomonas, передаётся с дождём",
            en: "Xanthomonas bacterium, spread by rain"
        },
        treatment: {
            uz: "Mis asosidagi bakteritsidlar, kasallangan barglarni olib tashlash",
            ru: "Медные бактерициды, удаление поражённых листьев",
            en: "Copper-based bactericides, remove infected leaves"
        },
        prevention: {
            uz: "Sog'lom urug'lik ishlatish, dalani tozalash",
            ru: "Использование здоровых семян, чистка полей",
            en: "Use healthy seeds, field sanitation"
        },
        fertilizers: {
            uz: "Kalsiy va magniy o'g'itlari",
            ru: "Кальциевые и магниевые удобрения",
            en: "Calcium and magnesium fertilizers"
        },
        damageLevel: 'medium',
        color: '#2980b9',
        icon: '🌶️'
    },
    {
        id: 8,
        name: { uz: "Ildiz chirishi", ru: "Корневая гниль", en: "Root Rot" },
        plant: { uz: "Piyoz", ru: "Лук", en: "Onion" },
        symptoms: {
            uz: "O'simlik so'lishi, ildizlar qorayishi, badbo'y hid",
            ru: "Увядание растения, потемнение корней, неприятный запах",
            en: "Plant wilting, root darkening, foul smell"
        },
        causes: {
            uz: "Pythium va Fusarium zamburug'lari, ortiqcha namlik",
            ru: "Грибы Pythium и Fusarium, избыточная влажность",
            en: "Pythium and Fusarium fungi, excessive moisture"
        },
        treatment: {
            uz: "Metalaxyl fungitsidi, drenaj tizimini yaxshilash",
            ru: "Фунгицид Металаксил, улучшение дренажной системы",
            en: "Metalaxyl fungicide, improve drainage system"
        },
        prevention: {
            uz: "Suv bosmasligi uchun drenaj, tuproq namligini nazorat qilish",
            ru: "Дренаж против затопления, контроль влажности почвы",
            en: "Drainage to prevent flooding, control soil moisture"
        },
        fertilizers: {
            uz: "Trichoderma preparatlari, kompost",
            ru: "Препараты Триходерма, компост",
            en: "Trichoderma preparations, compost"
        },
        damageLevel: 'high',
        color: '#795548',
        icon: '🧅'
    }
];

// Sample farming advice
const farmingAdviceData = {
    soilImprovement: [
        {
            title: { uz: "Tuproq tahlili", ru: "Анализ почвы", en: "Soil Analysis" },
            content: {
                uz: "Har mavsumda tuproq tahlili o'tkazing. Bu sizga qanday o'g'itlar kerakligini aniqlashga yordam beradi.",
                ru: "Проводите анализ почвы каждый сезон. Это поможет определить необходимые удобрения.",
                en: "Conduct soil analysis every season. This helps determine what fertilizers are needed."
            },
            icon: '🔬'
        },
        {
            title: { uz: "Organik moddalar", ru: "Органические вещества", en: "Organic Matter" },
            content: {
                uz: "Tuproqqa kompost va go'ng qo'shing. Bu tuproq tuzilmasini yaxshilaydi.",
                ru: "Добавляйте компост и навоз. Это улучшает структуру почвы.",
                en: "Add compost and manure. This improves soil structure."
            },
            icon: '🌱'
        }
    ],
    fertilizer: [
        {
            title: { uz: "NPK o'g'itlari", ru: "NPK удобрения", en: "NPK Fertilizers" },
            content: {
                uz: "Azot (N), Fosfor (P), Kaliy (K) nisbatini ekinning ehtiyojiga qarab tanlang.",
                ru: "Выбирайте соотношение Азот (N), Фосфор (P), Калий (K) по потребностям культуры.",
                en: "Choose Nitrogen (N), Phosphorus (P), Potassium (K) ratio based on crop needs."
            },
            icon: '🧪'
        }
    ],
    irrigation: [
        {
            title: { uz: "Tomchilab sug'orish", ru: "Капельное орошение", en: "Drip Irrigation" },
            content: {
                uz: "Tomchilab sug'orish suv sarfini 60% ga kamaytiradi va hosildorlikni oshiradi.",
                ru: "Капельное орошение снижает расход воды на 60% и повышает урожайность.",
                en: "Drip irrigation reduces water usage by 60% and increases yield."
            },
            icon: '💧'
        }
    ],
    seasonal: [
        {
            title: { uz: "Bahorgi tayyorgarlik", ru: "Весенняя подготовка", en: "Spring Preparation" },
            content: {
                uz: "Bahorga tuproqni tayyorlang: haydash, tekislash, o'g'itlash. Urug'likni o'z vaqtida eking.",
                ru: "Подготовьте почву к весне: вспашка, выравнивание, удобрение. Сейте вовремя.",
                en: "Prepare soil for spring: plowing, leveling, fertilizing. Sow seeds on time."
            },
            icon: '🌸'
        }
    ]
};

// Default user
const defaultUser = {
    name: '',
    email: '',
    region: '',
    farmType: '',
    cropsGrown: '',
    avatar: null
};

export function AppProvider({ children }) {
    const [language, setLanguage] = useState(() => {
        return localStorage.getItem('agrotestor_lang') || 'uz';
    });

    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('agrotestor_user');
        return saved ? JSON.parse(saved) : null;
    });

    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        return localStorage.getItem('agrotestor_auth') === 'true';
    });

    const [diagnosisHistory, setDiagnosisHistory] = useState(() => {
        const saved = localStorage.getItem('agrotestor_history');
        return saved ? JSON.parse(saved) : [];
    });

    const [notifications, setNotifications] = useState(() => {
        const saved = localStorage.getItem('agrotestor_notifications');
        return saved ? JSON.parse(saved) : [
            {
                id: 1,
                type: 'disease',
                title: { uz: "Fitoftoroz ogohlantirishsi", ru: "Предупреждение о фитофторозе", en: "Late Blight Warning" },
                message: { uz: "Hududingizda fitoftoroz xavfi yuqori. Ekinlaringizni tekshiring.", ru: "В вашем регионе высокий риск фитофтороза. Проверьте посевы.", en: "High risk of late blight in your area. Check your crops." },
                date: '2026-03-10',
                read: false
            },
            {
                id: 2,
                type: 'weather',
                title: { uz: "Kuchli yomg'ir kutilmoqda", ru: "Ожидается сильный дождь", en: "Heavy rain expected" },
                message: { uz: "Ertaga kuchli yomg'ir kutilmoqda. Ekinlaringizni himoya qiling.", ru: "Завтра ожидается сильный дождь. Защитите посевы.", en: "Heavy rain expected tomorrow. Protect your crops." },
                date: '2026-03-10',
                read: false
            },
            {
                id: 3,
                type: 'pest',
                title: { uz: "Zararkunanda xavfi", ru: "Угроза вредителей", en: "Pest threat" },
                message: { uz: "Paxta qurtining faollashishi kuzatilmoqda.", ru: "Наблюдается активность хлопковой совки.", en: "Cotton bollworm activity detected." },
                date: '2026-03-09',
                read: true
            },
            {
                id: 4,
                type: 'pest',
                title: {
                    uz: "Daraxtlarda zararkundalar aniqlandi",
                    ru: "Обнаружены вредители на деревьях",
                    en: "Pests detected on trees"
                },
                message: {
                    uz: "10-qator, 7-daraxt tekshirildi. Kasallik alomati: 25%. Taxminiy hisob: 2 ta daraxt zararlangan bo'lishi mumkin. Zudlik bilan choralar ko'ring!",
                    ru: "Проверено дерево №7, ряд 10. Признаки болезни: 25%. Прогноз: возможно поражение 2 деревьев. Примите меры немедленно!",
                    en: "Row 10, Tree 7 inspected. Disease symptom: 25%. Estimate: 2 trees may be affected. Take action immediately!"
                },
                date: '2026-04-08',
                read: false
            }
        ];
    });

    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('agrotestor_lang', language);
    }, [language]);

    useEffect(() => {
        if (user) {
            localStorage.setItem('agrotestor_user', JSON.stringify(user));
        }
    }, [user]);

    useEffect(() => {
        localStorage.setItem('agrotestor_auth', isAuthenticated);
    }, [isAuthenticated]);

    useEffect(() => {
        localStorage.setItem('agrotestor_history', JSON.stringify(diagnosisHistory));
    }, [diagnosisHistory]);

    useEffect(() => {
        localStorage.setItem('agrotestor_notifications', JSON.stringify(notifications));
    }, [notifications]);

    const t = (key) => {
        return translations[language]?.[key] || translations['en']?.[key] || key;
    };

    const getLocalized = (obj) => {
        if (!obj) return '';
        return obj[language] || obj['en'] || '';
    };

    const loginUser = (email, password) => {
        const users = JSON.parse(localStorage.getItem('agrotestor_users') || '[]');
        const found = users.find(u => u.email === email && u.password === password);
        if (found) {
            const { password: _, ...userData } = found;
            setUser(userData);
            setIsAuthenticated(true);
            return { success: true };
        }
        return { success: false, error: 'Invalid credentials' };
    };

    const registerUser = (userData) => {
        const users = JSON.parse(localStorage.getItem('agrotestor_users') || '[]');
        if (users.find(u => u.email === userData.email)) {
            return { success: false, error: 'Email already exists' };
        }
        users.push(userData);
        localStorage.setItem('agrotestor_users', JSON.stringify(users));
        const { password: _, ...safeData } = userData;
        setUser(safeData);
        setIsAuthenticated(true);
        return { success: true };
    };

    const logoutUser = () => {
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('agrotestor_auth');
        localStorage.removeItem('agrotestor_user');
    };

    const addDiagnosis = (diagnosis) => {
        const newHistory = [diagnosis, ...diagnosisHistory];
        setDiagnosisHistory(newHistory);
    };

    const deleteDiagnosis = (id) => {
        setDiagnosisHistory(prev => prev.filter(d => d.id !== id));
    };

    const markNotificationRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const unreadNotificationCount = notifications.filter(n => !n.read).length;

    const value = {
        language,
        setLanguage,
        t,
        getLocalized,
        user,
        setUser,
        isAuthenticated,
        loginUser,
        registerUser,
        logoutUser,
        diagnosisHistory,
        addDiagnosis,
        deleteDiagnosis,
        diseaseDatabase,
        farmingAdviceData,
        notifications,
        setNotifications,
        markNotificationRead,
        unreadNotificationCount,
        sidebarOpen,
        setSidebarOpen
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within AppProvider');
    }
    return context;
}
