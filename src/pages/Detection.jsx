import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { analyzePlantImage } from '../services/geminiService';
import { Camera, Upload, X, Save, Share2, Scan, ImagePlus, AlertTriangle } from 'lucide-react';

export default function Detection() {
    const { t, language, addDiagnosis } = useApp();
    const [selectedImage, setSelectedImage] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');

    const fileInputRef = useRef(null);
    const cameraInputRef = useRef(null);

    // Camera input ni to'g'ri qilish - iOS va Android uchun
    useEffect(() => {
        if (cameraInputRef.current) {
            cameraInputRef.current.setAttribute('capture', 'environment');
        }
    }, []);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onload = (ev) => setSelectedImage(ev.target.result);
            reader.readAsDataURL(file);
            setResult(null);
            setSaved(false);
            setError('');
        }
    };

    const handleCameraCapture = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onload = (ev) => setSelectedImage(ev.target.result);
            reader.readAsDataURL(file);
            setResult(null);
            setSaved(false);
            setError('');
        }
    };


    const analyzeImage = async () => {
        if (!imageFile) return;

        setAnalyzing(true);
        setError('');

        try {
            const aiResult = await analyzePlantImage(imageFile, language);

            if (!aiResult.isPlant) {
                setError(language === 'uz' ? "Rasmda o'simlik aniqlanmadi. Iltimos, o'simlik bargining aniq rasmini yuklang." :
                    language === 'ru' ? "Растение не обнаружено на изображении. Загрузите чёткое фото листа растения." :
                        "No plant detected in the image. Please upload a clear photo of a plant leaf.");
                setAnalyzing(false);
                return;
            }

            setResult(aiResult);
        } catch (err) {
            console.error('Analysis error:', err);
            if (err.message === 'QUOTA_EXCEEDED' || err.message?.includes('429') || err.message?.includes('quota') || err.message?.includes('QUOTA') || err.message?.includes('Resource has been exhausted')) {
                setError(language === 'uz'
                    ? "⚠️ API kalit limiti tugagan (429). Iltimos, keyinroq urinib ko'ring."
                    : language === 'ru'
                    ? "⚠️ Лимит API исчерпан (429). Повторите попытку позже."
                    : "⚠️ API quota exceeded (429). Please try again later.");
            } else {
                setError(language === 'uz' ? `Xatolik yuz berdi. Qaytadan urinib ko'ring.` :
                    language === 'ru' ? `Произошла ошибка. Попробуйте снова.` :
                        `Error occurred. Please try again.`);
            }
        } finally {
            setAnalyzing(false);
        }
    };

    const saveResult = () => {
        if (!result) return;
        addDiagnosis({
            id: Date.now(),
            image: selectedImage,
            diseaseName: result.hasDisease ? result.diseaseName : result.plantName,
            plant: result.plantName || '',
            confidence: result.confidence || 0,
            damageLevel: result.hasDisease ? (result.damageLevel || 'low') : 'low',
            treatment: result.treatment || '',
            symptoms: result.symptoms || '',
            causes: result.causes || '',
            prevention: result.prevention || '',
            fertilizers: result.recommendedFertilizers || '',
            healthStatus: result.healthStatus || '',
            date: new Date().toLocaleDateString(),
        });
        setSaved(true);
    };

    const shareResult = () => {
        if (!result) return;
        const text = `🌱 AgroTestor - ${language === 'uz' ? "O'simlik tahlili" : language === 'ru' ? 'Анализ растения' : 'Plant Analysis'}\n\n` +
            `🌿 ${result.plantName}\n` +
            (result.hasDisease ? `🔬 ${result.diseaseName}\n📊 ${t('confidence')}: ${result.confidence}%\n⚠️ ${t('damageLevel')}: ${t(result.damageLevel)}\n\n` : '') +
            `📋 ${result.symptoms || ''}\n\n` +
            `💊 ${result.treatment || ''}\n\n` +
            `🛡️ ${result.prevention || ''}`;

        if (navigator.share) {
            navigator.share({ title: 'AgroTestor', text });
        } else {
            navigator.clipboard.writeText(text);
            alert(language === 'uz' ? 'Nusxa olindi!' : language === 'ru' ? 'Скопировано!' : 'Copied!');
        }
    };

    const removeImage = () => {
        setSelectedImage(null);
        setImageFile(null);
        setResult(null);
        setSaved(false);
        setError('');
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onload = (ev) => setSelectedImage(ev.target.result);
            reader.readAsDataURL(file);
            setResult(null);
            setSaved(false);
            setError('');
        }
    };

    const getDamageLevelColor = (level) => {
        switch (level) {
            case 'low': return '#22c55e';
            case 'medium': return '#f59e0b';
            case 'high': return '#ef4444';
            case 'critical': return '#7f1d1d';
            default: return '#22c55e';
        }
    };

    return (
        <div className="page-container animate-fade-in">
            <div style={{ maxWidth: 700, margin: '0 auto' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8, color: 'var(--gray-800)' }}>
                    🔬 {t('detectDisease')}
                </h1>
                <p style={{ color: 'var(--gray-500)', marginBottom: 24, fontSize: '0.9rem' }}>
                    {language === 'uz' ? "Gemini AI yordamida o'simlik kasalligini aniqlang" :
                        language === 'ru' ? "Определите болезнь растения с помощью Gemini AI" :
                            "Detect plant disease using Gemini AI"}
                </p>


                {/* Error Message */}
                {error && (
                    <div style={{
                        background: 'var(--danger-light)',
                        border: '1px solid #fecaca',
                        borderRadius: 'var(--radius-md)',
                        padding: '14px 18px',
                        marginBottom: 20,
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        color: '#b91c1c',
                        fontSize: '0.85rem'
                    }}>
                        <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 1 }} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Image Upload Area */}
                {!selectedImage ? (
                    <div
                        className="upload-zone"
                        onDrop={handleDrop}
                        onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }}
                        onDragLeave={(e) => { e.currentTarget.classList.remove('drag-over'); }}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <div className="upload-zone-icon">
                            <ImagePlus size={32} style={{ color: 'var(--green-600)' }} />
                        </div>
                        <h3>{t('uploadPhoto')}</h3>
                        <p>{language === 'uz' ? "O'simlik bargining aniq rasmini yuklang" :
                            language === 'ru' ? "Загрузите чёткое фото листа растения" :
                                "Upload a clear photo of a plant leaf"}</p>

                        <div className="upload-actions">
                            <button className="btn btn-secondary upload-action-btn" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                                <Upload size={20} /> {t('uploadFromGallery')}
                            </button>
                            <button className="btn btn-primary upload-action-btn" onClick={(e) => { e.stopPropagation(); cameraInputRef.current?.click(); }}>
                                <Camera size={20} /> {t('takePhoto')}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="preview-container">
                        <img src={selectedImage} alt="Plant" className="preview-image" />
                        <button className="preview-remove" onClick={removeImage}>
                            <X size={18} />
                        </button>
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFileSelect}
                />
                <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    hidden
                    onChange={handleCameraCapture}
                />

                {/* Analyze Button */}
                {selectedImage && !result && !analyzing && (
                    <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 16 }} onClick={analyzeImage}>
                        <Scan size={20} /> {language === 'uz' ? "Gemini AI bilan tahlil qilish" : language === 'ru' ? "Анализ с Gemini AI" : "Analyze with Gemini AI"}
                    </button>
                )}

                {/* Loading */}
                {analyzing && (
                    <div className="loading-overlay" style={{ marginTop: 24 }}>
                        <div className="spinner" style={{ width: 48, height: 48 }} />
                        <p style={{ fontSize: '1rem', fontWeight: 600 }}>{t('analyzing')}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                            {language === 'uz' ? "Gemini AI rasmni tahlil qilmoqda..." :
                                language === 'ru' ? "Gemini AI анализирует изображение..." :
                                    "Gemini AI is analyzing the image..."}
                        </p>
                    </div>
                )}

                {/* Result */}
                {result && (
                    <div className="disease-result animate-slide-up" style={{ marginTop: 24 }}>
                        {/* Header */}
                        <div className="disease-result-header" style={{
                            background: result.hasDisease
                                ? `linear-gradient(135deg, ${getDamageLevelColor(result.damageLevel)}, ${getDamageLevelColor(result.damageLevel)}cc)`
                                : 'linear-gradient(135deg, #22c55e, #16a34a)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span style={{ fontSize: '2.2rem' }}>
                                    {result.hasDisease ? '🦠' : '✅'}
                                </span>
                                <div>
                                    <h2 style={{ fontSize: '1.3rem' }}>
                                        {result.hasDisease ? result.diseaseName : (language === 'uz' ? "Sog'lom o'simlik" : language === 'ru' ? "Здоровое растение" : "Healthy Plant")}
                                    </h2>
                                    <div className="confidence">
                                        🌿 {result.plantName} • {t('confidence')}: {result.confidence}%
                                    </div>
                                </div>
                            </div>
                            <div className="confidence-bar">
                                <div className="confidence-fill" style={{ width: `${result.confidence}%` }} />
                            </div>
                        </div>

                        {/* Health Status */}
                        {result.healthStatus && (
                            <div className="result-section" style={{ background: result.hasDisease ? 'var(--danger-light)' : 'var(--success-light)' }}>
                                <h4>{result.hasDisease ? '⚠️' : '✅'} {language === 'uz' ? "Umumiy holat" : language === 'ru' ? "Общее состояние" : "Overall Status"}</h4>
                                <p style={{ fontWeight: 600 }}>{result.healthStatus}</p>
                            </div>
                        )}

                        {/* Damage Level */}
                        {result.hasDisease && (
                            <div className="result-section">
                                <h4>⚠️ {t('damageLevel')}</h4>
                                <span className={`damage-badge ${result.damageLevel}`}>
                                    {t(result.damageLevel || 'low')}
                                </span>
                            </div>
                        )}

                        {/* Symptoms */}
                        {result.symptoms && (
                            <div className="result-section">
                                <h4>🔍 {t('symptoms')}</h4>
                                <p>{result.symptoms}</p>
                            </div>
                        )}

                        {/* Causes */}
                        {result.causes && result.hasDisease && (
                            <div className="result-section">
                                <h4>❓ {t('causes')}</h4>
                                <p>{result.causes}</p>
                            </div>
                        )}

                        {/* Treatment */}
                        {result.treatment && (
                            <div className="result-section">
                                <h4>💊 {t('treatment')}</h4>
                                <p>{result.treatment}</p>
                            </div>
                        )}

                        {/* Prevention */}
                        {result.prevention && (
                            <div className="result-section">
                                <h4>🛡️ {t('prevention')}</h4>
                                <p>{result.prevention}</p>
                            </div>
                        )}

                        {/* Fertilizers */}
                        {result.recommendedFertilizers && (
                            <div className="result-section">
                                <h4>🧪 {t('fertilizers')}</h4>
                                <p>{result.recommendedFertilizers}</p>
                            </div>
                        )}

                        {/* Additional Info */}
                        {result.additionalInfo && (
                            <div className="result-section" style={{ background: 'var(--green-50)' }}>
                                <h4>💡 {language === 'uz' ? "Qo'shimcha maslahatlar" : language === 'ru' ? "Дополнительные советы" : "Additional Tips"}</h4>
                                <p>{result.additionalInfo}</p>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="card-footer" style={{ display: 'flex', gap: 12 }}>
                            <button
                                className={`btn ${saved ? 'btn-outline' : 'btn-primary'}`}
                                style={{ flex: 1 }}
                                onClick={saveResult}
                                disabled={saved}
                            >
                                <Save size={18} />
                                {saved ? (language === 'uz' ? "Saqlandi ✓" : language === 'ru' ? "Сохранено ✓" : "Saved ✓") : t('saveResult')}
                            </button>
                            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={shareResult}>
                                <Share2 size={18} /> {t('shareResult')}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
