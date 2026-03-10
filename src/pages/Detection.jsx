import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Camera, Upload, X, Save, Share2, Loader, ImagePlus, Scan } from 'lucide-react';

export default function Detection() {
    const { t, language, diseaseDatabase, addDiagnosis, getLocalized } = useApp();
    const [selectedImage, setSelectedImage] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState(null);
    const [saved, setSaved] = useState(false);
    const fileInputRef = useRef(null);
    const cameraInputRef = useRef(null);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onload = (ev) => setSelectedImage(ev.target.result);
            reader.readAsDataURL(file);
            setResult(null);
            setSaved(false);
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
        }
    };

    const analyzeImage = async () => {
        setAnalyzing(true);
        // Simulate AI analysis with random disease result
        await new Promise(resolve => setTimeout(resolve, 2500));

        const randomDisease = diseaseDatabase[Math.floor(Math.random() * diseaseDatabase.length)];
        const confidence = Math.floor(Math.random() * 20) + 78; // 78-97%

        setResult({
            disease: randomDisease,
            confidence,
            analyzedAt: new Date().toISOString()
        });
        setAnalyzing(false);
    };

    const saveResult = () => {
        if (!result) return;
        addDiagnosis({
            id: Date.now(),
            image: selectedImage,
            diseaseName: getLocalized(result.disease.name),
            plant: getLocalized(result.disease.plant),
            confidence: result.confidence,
            damageLevel: result.disease.damageLevel,
            treatment: getLocalized(result.disease.treatment),
            date: new Date().toLocaleDateString(),
            diseaseId: result.disease.id
        });
        setSaved(true);
    };

    const shareResult = () => {
        if (!result) return;
        const text = `🌱 AgroTestor\n\n${t('diseaseName')}: ${getLocalized(result.disease.name)}\n${t('confidence')}: ${result.confidence}%\n${t('treatment')}: ${getLocalized(result.disease.treatment)}`;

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
        }
    };

    return (
        <div className="page-container animate-fade-in">
            <div style={{ maxWidth: 700, margin: '0 auto' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8, color: 'var(--gray-800)' }}>
                    🔬 {t('detectDisease')}
                </h1>
                <p style={{ color: 'var(--gray-500)', marginBottom: 24, fontSize: '0.9rem' }}>
                    {language === 'uz' ? "O'simlik suratini yuklang va kasallikni aniqlang" :
                        language === 'ru' ? "Загрузите фото растения для определения болезни" :
                            "Upload a plant photo to detect disease"}
                </p>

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
                        <p>{language === 'uz' ? "Rasmni bu yerga tashlang yoki bosing" :
                            language === 'ru' ? "Перетащите фото или нажмите" :
                                "Drag and drop a photo or click here"}</p>

                        <div className="upload-actions">
                            <button className="btn btn-primary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                                <Upload size={18} /> {t('uploadFromGallery')}
                            </button>
                            <button className="btn btn-secondary" onClick={(e) => { e.stopPropagation(); cameraInputRef.current?.click(); }}>
                                <Camera size={18} /> {t('takePhoto')}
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

                <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFileSelect} />
                <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" hidden onChange={handleCameraCapture} />

                {/* Analyze Button */}
                {selectedImage && !result && !analyzing && (
                    <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 16 }} onClick={analyzeImage}>
                        <Scan size={20} /> {language === 'uz' ? "Tahlil qilish" : language === 'ru' ? "Анализировать" : "Analyze"}
                    </button>
                )}

                {/* Loading */}
                {analyzing && (
                    <div className="loading-overlay" style={{ marginTop: 24 }}>
                        <div className="spinner" style={{ width: 48, height: 48 }} />
                        <p style={{ fontSize: '1rem', fontWeight: 600 }}>{t('analyzing')}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                            {language === 'uz' ? "Sun'iy intellekt suratni tahlil qilmoqda..." :
                                language === 'ru' ? "ИИ анализирует изображение..." :
                                    "AI is analyzing the image..."}
                        </p>
                    </div>
                )}

                {/* Result */}
                {result && (
                    <div className="disease-result animate-slide-up" style={{ marginTop: 24 }}>
                        <div className="disease-result-header" style={{ background: `linear-gradient(135deg, ${result.disease.color}, ${result.disease.color}dd)` }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span style={{ fontSize: '2rem' }}>{result.disease.icon}</span>
                                <div>
                                    <h2>{getLocalized(result.disease.name)}</h2>
                                    <div className="confidence">{t('confidence')}: {result.confidence}%</div>
                                </div>
                            </div>
                            <div className="confidence-bar">
                                <div className="confidence-fill" style={{ width: `${result.confidence}%` }} />
                            </div>
                        </div>

                        <div className="result-section">
                            <h4>⚠️ {t('damageLevel')}</h4>
                            <span className={`damage-badge ${result.disease.damageLevel}`}>
                                {t(result.disease.damageLevel)}
                            </span>
                        </div>

                        <div className="result-section">
                            <h4>🔍 {t('symptoms')}</h4>
                            <p>{getLocalized(result.disease.symptoms)}</p>
                        </div>

                        <div className="result-section">
                            <h4>❓ {t('causes')}</h4>
                            <p>{getLocalized(result.disease.causes)}</p>
                        </div>

                        <div className="result-section">
                            <h4>💊 {t('treatment')}</h4>
                            <p>{getLocalized(result.disease.treatment)}</p>
                        </div>

                        <div className="result-section">
                            <h4>🛡️ {t('prevention')}</h4>
                            <p>{getLocalized(result.disease.prevention)}</p>
                        </div>

                        <div className="result-section">
                            <h4>🧪 {t('fertilizers')}</h4>
                            <p>{getLocalized(result.disease.fertilizers)}</p>
                        </div>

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
