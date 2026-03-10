import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Calculator, Leaf, Ruler } from 'lucide-react';

export default function FertilizerCalc() {
    const { t, language } = useApp();
    const [fieldSize, setFieldSize] = useState('');
    const [cropType, setCropType] = useState('');
    const [result, setResult] = useState(null);

    const crops = language === 'uz'
        ? [
            { value: 'tomato', label: 'Pomidor' },
            { value: 'wheat', label: "Bug'doy" },
            { value: 'cotton', label: 'Paxta' },
            { value: 'potato', label: 'Kartoshka' },
            { value: 'corn', label: "Jo'xori" },
            { value: 'onion', label: 'Piyoz' },
            { value: 'pepper', label: 'Qalampir' },
            { value: 'rice', label: 'Guruch' }
        ]
        : language === 'ru'
            ? [
                { value: 'tomato', label: 'Помидор' },
                { value: 'wheat', label: 'Пшеница' },
                { value: 'cotton', label: 'Хлопок' },
                { value: 'potato', label: 'Картофель' },
                { value: 'corn', label: 'Кукуруза' },
                { value: 'onion', label: 'Лук' },
                { value: 'pepper', label: 'Перец' },
                { value: 'rice', label: 'Рис' }
            ]
            : [
                { value: 'tomato', label: 'Tomato' },
                { value: 'wheat', label: 'Wheat' },
                { value: 'cotton', label: 'Cotton' },
                { value: 'potato', label: 'Potato' },
                { value: 'corn', label: 'Corn' },
                { value: 'onion', label: 'Onion' },
                { value: 'pepper', label: 'Pepper' },
                { value: 'rice', label: 'Rice' }
            ];

    // Fertilizer requirements per hectare (kg/ha)
    const fertilizerData = {
        tomato: { nitrogen: 150, phosphorus: 80, potassium: 200, urea: 330, superphosphate: 500, potassiumSulfate: 400 },
        wheat: { nitrogen: 120, phosphorus: 60, potassium: 40, urea: 260, superphosphate: 375, potassiumSulfate: 80 },
        cotton: { nitrogen: 200, phosphorus: 100, potassium: 80, urea: 435, superphosphate: 625, potassiumSulfate: 160 },
        potato: { nitrogen: 100, phosphorus: 120, potassium: 150, urea: 220, superphosphate: 750, potassiumSulfate: 300 },
        corn: { nitrogen: 180, phosphorus: 70, potassium: 90, urea: 390, superphosphate: 440, potassiumSulfate: 180 },
        onion: { nitrogen: 80, phosphorus: 60, potassium: 100, urea: 175, superphosphate: 375, potassiumSulfate: 200 },
        pepper: { nitrogen: 120, phosphorus: 80, potassium: 160, urea: 260, superphosphate: 500, potassiumSulfate: 320 },
        rice: { nitrogen: 160, phosphorus: 80, potassium: 60, urea: 350, superphosphate: 500, potassiumSulfate: 120 }
    };

    const calculate = () => {
        if (!fieldSize || !cropType || parseFloat(fieldSize) <= 0) return;

        const size = parseFloat(fieldSize);
        const data = fertilizerData[cropType];

        setResult({
            nitrogen: Math.round(data.nitrogen * size),
            phosphorus: Math.round(data.phosphorus * size),
            potassium: Math.round(data.potassium * size),
            urea: Math.round(data.urea * size),
            superphosphate: Math.round(data.superphosphate * size),
            potassiumSulfate: Math.round(data.potassiumSulfate * size),
            fieldSize: size,
            cropType: crops.find(c => c.value === cropType)?.label || cropType
        });
    };

    const labels = {
        uz: {
            nitrogen: 'Azot (N)',
            phosphorus: 'Fosfor (P)',
            potassium: 'Kaliy (K)',
            urea: 'Karbamid (mochovena)',
            superphosphate: 'Superfosfat',
            potassiumSulfate: 'Kaliy sulfat',
            elements: "Zarur elementlar",
            fertilizers: "O'g'it miqdori",
            kg: 'kg'
        },
        ru: {
            nitrogen: 'Азот (N)',
            phosphorus: 'Фосфор (P)',
            potassium: 'Калий (K)',
            urea: 'Карбамид (мочевина)',
            superphosphate: 'Суперфосфат',
            potassiumSulfate: 'Сульфат калия',
            elements: 'Необходимые элементы',
            fertilizers: 'Количество удобрений',
            kg: 'кг'
        },
        en: {
            nitrogen: 'Nitrogen (N)',
            phosphorus: 'Phosphorus (P)',
            potassium: 'Potassium (K)',
            urea: 'Urea',
            superphosphate: 'Superphosphate',
            potassiumSulfate: 'Potassium Sulfate',
            elements: 'Required Elements',
            fertilizers: 'Fertilizer Amounts',
            kg: 'kg'
        }
    };

    const l = labels[language] || labels.en;

    return (
        <div className="page-container animate-fade-in">
            <div style={{ maxWidth: 600, margin: '0 auto' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8, color: 'var(--gray-800)' }}>
                    🧮 {t('fertilizerCalc')}
                </h1>
                <p style={{ color: 'var(--gray-500)', marginBottom: 24, fontSize: '0.9rem' }}>
                    {language === 'uz' ? "Ekin va maydon hajmiga qarab kerakli o'g'it miqdorini hisoblang" :
                        language === 'ru' ? "Рассчитайте необходимое количество удобрений по культуре и площади" :
                            "Calculate required fertilizer amount by crop type and field size"}
                </p>

                <div className="card">
                    <div className="card-body">
                        <div className="form-group">
                            <label className="form-label">{t('cropType')}</label>
                            <select className="form-input" value={cropType} onChange={(e) => { setCropType(e.target.value); setResult(null); }}>
                                <option value="">{t('cropType')}...</option>
                                {crops.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">{t('fieldSize')}</label>
                            <div style={{ position: 'relative' }}>
                                <Ruler size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                <input
                                    type="number"
                                    className="form-input"
                                    style={{ paddingLeft: 44 }}
                                    placeholder="1.5"
                                    min="0.1"
                                    step="0.1"
                                    value={fieldSize}
                                    onChange={(e) => { setFieldSize(e.target.value); setResult(null); }}
                                />
                            </div>
                        </div>

                        <button className="btn btn-primary btn-block btn-lg" onClick={calculate} disabled={!fieldSize || !cropType}>
                            <Calculator size={20} /> {t('calculate')}
                        </button>
                    </div>
                </div>

                {result && (
                    <div className="calc-result animate-slide-up">
                        <h3>📊 {t('result')}: {result.cropType} — {result.fieldSize} {language === 'uz' ? 'gektar' : language === 'ru' ? 'га' : 'ha'}</h3>

                        <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-600)', margin: '16px 0 8px', textTransform: 'uppercase' }}>
                            🔬 {l.elements}
                        </h4>
                        <div className="calc-result-item">
                            <span className="label">{l.nitrogen}</span>
                            <span className="value">{result.nitrogen} {l.kg}</span>
                        </div>
                        <div className="calc-result-item">
                            <span className="label">{l.phosphorus}</span>
                            <span className="value">{result.phosphorus} {l.kg}</span>
                        </div>
                        <div className="calc-result-item">
                            <span className="label">{l.potassium}</span>
                            <span className="value">{result.potassium} {l.kg}</span>
                        </div>

                        <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--gray-600)', margin: '16px 0 8px', textTransform: 'uppercase' }}>
                            🧪 {l.fertilizers}
                        </h4>
                        <div className="calc-result-item">
                            <span className="label">{l.urea}</span>
                            <span className="value">{result.urea} {l.kg}</span>
                        </div>
                        <div className="calc-result-item">
                            <span className="label">{l.superphosphate}</span>
                            <span className="value">{result.superphosphate} {l.kg}</span>
                        </div>
                        <div className="calc-result-item">
                            <span className="label">{l.potassiumSulfate}</span>
                            <span className="value">{result.potassiumSulfate} {l.kg}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
