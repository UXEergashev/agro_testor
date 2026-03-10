import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lightbulb, Leaf, Droplets, Sun, FlaskConical } from 'lucide-react';

export default function Advice() {
    const { t, language, farmingAdviceData, getLocalized } = useApp();
    const [activeTab, setActiveTab] = useState('soil');

    const tabs = [
        { key: 'soil', label: t('soilImprovement'), icon: '🌍' },
        { key: 'fertilizer', label: t('fertilizerSuggestions'), icon: '🧪' },
        { key: 'irrigation', label: t('irrigationTips'), icon: '💧' },
        { key: 'seasonal', label: t('seasonalTips'), icon: '🌸' }
    ];

    const getAdviceItems = () => {
        switch (activeTab) {
            case 'soil': return farmingAdviceData.soilImprovement;
            case 'fertilizer': return farmingAdviceData.fertilizer;
            case 'irrigation': return farmingAdviceData.irrigation;
            case 'seasonal': return farmingAdviceData.seasonal;
            default: return [];
        }
    };

    const extraTips = {
        soil: [
            {
                title: { uz: "Vermikultura", ru: "Вермикультура", en: "Vermiculture" },
                content: {
                    uz: "Chuvalchanglar yordamida biogumus tayyorlash tuproq sifatini sezilarli yaxshilaydi.",
                    ru: "Приготовление биогумуса с помощью червей значительно улучшает качество почвы.",
                    en: "Producing vermicompost with earthworms significantly improves soil quality."
                },
                icon: '🪱'
            },
            {
                title: { uz: "Mulchalash", ru: "Мульчирование", en: "Mulching" },
                content: {
                    uz: "Tuproqni mulcha bilan qoplash namlikni saqlaydi va begona o'tlarni kamaytiradi.",
                    ru: "Покрытие почвы мульчей сохраняет влагу и уменьшает сорняки.",
                    en: "Covering soil with mulch retains moisture and reduces weeds."
                },
                icon: '🍂'
            }
        ],
        fertilizer: [
            {
                title: { uz: "Barglardan oziqlantrish", ru: "Листовая подкормка", en: "Foliar Feeding" },
                content: {
                    uz: "O'g'itni to'g'ridan to'g'ri barglarga purkash tezkor natija beradi.",
                    ru: "Опрыскивание удобрений прямо на листья даёт быстрый результат.",
                    en: "Spraying fertilizer directly on leaves gives quick results."
                },
                icon: '🌿'
            }
        ],
        irrigation: [
            {
                title: { uz: "Suv sifati", ru: "Качество воды", en: "Water Quality" },
                content: {
                    uz: "Sho'r suv bilan sug'orish tuproq tuzlanishiga olib keladi. Suv sifatini tekshiring.",
                    ru: "Полив солёной водой приводит к засолению почвы. Проверяйте качество воды.",
                    en: "Irrigating with salty water leads to soil salinization. Check water quality."
                },
                icon: '🧊'
            }
        ],
        seasonal: [
            {
                title: { uz: "Kuzgi tayyorgarlik", ru: "Осенняя подготовка", en: "Fall Preparation" },
                content: {
                    uz: "Kuzda sideratlarni eking - ular tuproqni boyitadi va keyingi yil uchun tayyorlaydi.",
                    ru: "Осенью сажайте сидераты - они обогащают почву и готовят её к следующему году.",
                    en: "Plant cover crops in fall - they enrich soil and prepare it for next year."
                },
                icon: '🍁'
            }
        ]
    };

    const allItems = [...getAdviceItems(), ...(extraTips[activeTab] || [])];

    return (
        <div className="page-container animate-fade-in">
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8, color: 'var(--gray-800)' }}>
                💡 {t('smartAdvice')}
            </h1>
            <p style={{ color: 'var(--gray-500)', marginBottom: 24, fontSize: '0.9rem' }}>
                {language === 'uz' ? "Sun'iy intellekt asosidagi dehqonchilik maslahatlari" :
                    language === 'ru' ? "Советы по земледелию на основе ИИ" :
                        "AI-powered farming advice"}
            </p>

            {/* Tabs */}
            <div className="tabs">
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.key)}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            {/* Advice Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {allItems.map((item, idx) => (
                    <div key={idx} className="advice-card animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                        <div className="advice-icon">{item.icon}</div>
                        <div className="advice-content">
                            <h4>{getLocalized(item.title)}</h4>
                            <p>{getLocalized(item.content)}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
