import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Bot, User } from 'lucide-react';

export default function Chat() {
    const { t, language } = useApp();
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: language === 'uz'
                ? "Assalomu alaykum! Men sizning qishloq xo'jaligi bo'yicha AI yordamchingizman. Ekinlar, kasalliklar, o'g'itlar va boshqa savollaringizga javob beraman. Savolingizni yozing! 🌱"
                : language === 'ru'
                    ? "Здравствуйте! Я ваш AI-помощник по сельскому хозяйству. Отвечу на вопросы о культурах, болезнях, удобрениях и многом другом. Задайте свой вопрос! 🌱"
                    : "Hello! I'm your AI farming assistant. I can answer questions about crops, diseases, fertilizers and more. Ask your question! 🌱"
        }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const getAIResponse = (question) => {
        const q = question.toLowerCase();

        const responses = {
            uz: {
                tomato: "🍅 Pomidor yetishtirish uchun:\n\n1. Issiq va quyoshli joy tanlang\n2. Tuproq pH 6.0-6.8 bo'lishi kerak\n3. Muntazam sug'oring, lekin ortiqcha suv bermang\n4. NPK 5-10-10 o'g'itini ishlating\n5. Fitoftoroz va fuzariozdan ehtiyot bo'ling\n\nQo'shimcha savolingiz bormi?",
                wheat: "🌾 Bug'doy yetishtirish bo'yicha maslahatlar:\n\n1. Kuzgi ekish - sentyabr-oktyabr oylari\n2. Tuproqni chuqur haydang\n3. Azotli o'g'itlarni bahorda bering\n4. Zang kasalligiga qarshi chidamli navlarni tanlang\n5. O'z vaqtida o'rib oling",
                pest: "🐛 Zararkunandalardan himoyalanish:\n\n1. Biologik usullarni qo'llang (foydali hasharotlar)\n2. Feromon tutqichlarni o'rnatib qo'ying\n3. Insektitsidlarni oxirgi chora sifatida ishlating\n4. Ekin almashtirishni qo'llang\n5. Dalani toza saqlang",
                water: "💧 Sug'orish maslahatlari:\n\n1. Ertalab yoki kechqurun sug'oring\n2. Tomchilab sug'orish 60% suv tejaydi\n3. Tuproq namligini muntazam tekshiring\n4. Hammadan ilgari ildiz sohasini sug'oring\n5. Sho'r suvdan saqlaning",
                default: "Rahmat savolingiz uchun! Menda quyidagi mavzular bo'yicha ma'lumotlar bor:\n\n🍅 Pomidor yetishtirish\n🌾 Bug'doy yetishtirish\n🐛 Zararkunandalar\n💧 Sug'orish\n🧪 O'g'itlar\n🌱 Tuproq sifati\n\nQaysi mavzu haqida bilmoqchisiz?"
            },
            ru: {
                tomato: "🍅 Рекомендации по выращиванию помидоров:\n\n1. Выберите тёплое и солнечное место\n2. pH почвы должен быть 6.0-6.8\n3. Регулярный полив без переувлажнения\n4. Используйте удобрение NPK 5-10-10\n5. Остерегайтесь фитофтороза и фузариоза\n\nЕсть дополнительные вопросы?",
                wheat: "🌾 Советы по выращиванию пшеницы:\n\n1. Осенний посев - сентябрь-октябрь\n2. Глубокая вспашка почвы\n3. Азотные удобрения весной\n4. Выбирайте устойчивые к ржавчине сорта\n5. Своевременная уборка",
                pest: "🐛 Защита от вредителей:\n\n1. Используйте биологические методы\n2. Установите феромонные ловушки\n3. Инсектициды - как последнее средство\n4. Практикуйте севооборот\n5. Содержите поля в чистоте",
                water: "💧 Советы по поливу:\n\n1. Поливайте утром или вечером\n2. Капельный полив экономит до 60% воды\n3. Регулярно проверяйте влажность почвы\n4. В первую очередь поливайте корневую зону\n5. Избегайте солёной воды",
                default: "Спасибо за вопрос! У меня есть информация по темам:\n\n🍅 Выращивание помидоров\n🌾 Пшеница\n🐛 Вредители\n💧 Полив\n🧪 Удобрения\n🌱 Качество почвы\n\nО чём хотите узнать?"
            },
            en: {
                tomato: "🍅 Tips for growing tomatoes:\n\n1. Choose a warm, sunny location\n2. Soil pH should be 6.0-6.8\n3. Water regularly but avoid overwatering\n4. Use NPK 5-10-10 fertilizer\n5. Watch for late blight and fusarium wilt\n\nAny more questions?",
                wheat: "🌾 Wheat growing tips:\n\n1. Fall planting in September-October\n2. Deep plow the soil\n3. Apply nitrogen fertilizers in spring\n4. Choose rust-resistant varieties\n5. Harvest on time",
                pest: "🐛 Pest protection tips:\n\n1. Use biological control methods\n2. Install pheromone traps\n3. Use insecticides as last resort\n4. Practice crop rotation\n5. Keep fields clean",
                water: "💧 Irrigation tips:\n\n1. Water in morning or evening\n2. Drip irrigation saves 60% water\n3. Check soil moisture regularly\n4. Focus on root zone watering\n5. Avoid saline water",
                default: "Thanks for your question! I have information on these topics:\n\n🍅 Tomato growing\n🌾 Wheat cultivation\n🐛 Pest control\n💧 Irrigation\n🧪 Fertilizers\n🌱 Soil quality\n\nWhat would you like to know about?"
            }
        };

        const lang = responses[language] || responses.en;

        if (q.includes('pomidor') || q.includes('помидор') || q.includes('tomato')) return lang.tomato;
        if (q.includes("bug'doy") || q.includes('пшениц') || q.includes('wheat')) return lang.wheat;
        if (q.includes('zararkunanda') || q.includes('вредител') || q.includes('pest') || q.includes('qurt') || q.includes('совка')) return lang.pest;
        if (q.includes("sug'or") || q.includes('полив') || q.includes('water') || q.includes('irrig')) return lang.water;
        return lang.default;
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage = { role: 'user', content: input.trim() };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsTyping(true);

        // Simulate AI thinking time
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

        const response = getAIResponse(userMessage.content);
        setMessages(prev => [...prev, { role: 'assistant', content: response }]);
        setIsTyping(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const quickQuestions = language === 'uz'
        ? ["Pomidor yetishtirish", "Zararkunandalardan himoya", "Sug'orish usullari"]
        : language === 'ru'
            ? ["Выращивание помидоров", "Защита от вредителей", "Методы полива"]
            : ["Growing tomatoes", "Pest protection", "Irrigation methods"];

    return (
        <div className="page-container animate-fade-in" style={{ padding: 0, maxWidth: '100%' }}>
            <div className="chat-container" style={{ margin: '24px', maxWidth: 800, marginLeft: 'auto', marginRight: 'auto' }}>
                {/* Chat Header */}
                <div style={{
                    padding: '16px 24px',
                    borderBottom: '1px solid var(--gray-200)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    background: 'linear-gradient(135deg, var(--green-50), white)'
                }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--green-500), var(--green-600))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white'
                    }}>
                        <Bot size={22} />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{t('aiAssistant')}</h3>
                        <p style={{ fontSize: '0.75rem', color: 'var(--green-600)' }}>
                            {language === 'uz' ? "Online • Tezkor javob" : language === 'ru' ? "Онлайн • Быстрый ответ" : "Online • Quick response"}
                        </p>
                    </div>
                </div>

                {/* Messages */}
                <div className="chat-messages">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`chat-message ${msg.role}`}>
                            {msg.content.split('\n').map((line, i) => (
                                <span key={i}>{line}<br /></span>
                            ))}
                        </div>
                    ))}

                    {isTyping && (
                        <div className="chat-message assistant" style={{ opacity: 0.7 }}>
                            <span style={{ display: 'inline-flex', gap: 4 }}>
                                <span style={{ animation: 'pulse 1s infinite' }}>●</span>
                                <span style={{ animation: 'pulse 1s infinite 0.2s' }}>●</span>
                                <span style={{ animation: 'pulse 1s infinite 0.4s' }}>●</span>
                            </span>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Quick Questions */}
                {messages.length <= 1 && (
                    <div style={{ padding: '0 24px 12px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {quickQuestions.map((q, i) => (
                            <button
                                key={i}
                                className="filter-chip"
                                onClick={() => { setInput(q); setTimeout(() => handleSend(), 100); }}
                                style={{ fontSize: '0.75rem' }}
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                )}

                {/* Input */}
                <div className="chat-input-area">
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder={t('typeMessage')}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                    <button className="chat-send-btn" onClick={handleSend} disabled={!input.trim()}>
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}
