import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, X, ChevronRight } from 'lucide-react';

export default function Library() {
    const { t, language, diseaseDatabase, getLocalized } = useApp();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDisease, setSelectedDisease] = useState(null);

    const filtered = diseaseDatabase.filter(d => {
        const name = getLocalized(d.name).toLowerCase();
        const plant = getLocalized(d.plant).toLowerCase();
        const q = searchQuery.toLowerCase();
        return name.includes(q) || plant.includes(q);
    });

    return (
        <div className="page-container animate-fade-in">
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8, color: 'var(--gray-800)' }}>
                📚 {t('diseaseLibrary')}
            </h1>
            <p style={{ color: 'var(--gray-500)', marginBottom: 24, fontSize: '0.9rem' }}>
                {language === 'uz' ? `${diseaseDatabase.length} ta kasallik ma'lumoti` :
                    language === 'ru' ? `Информация о ${diseaseDatabase.length} болезнях` :
                        `Information about ${diseaseDatabase.length} diseases`}
            </p>

            {/* Search */}
            <div className="search-bar">
                <Search size={20} />
                <input
                    type="text"
                    placeholder={t('searchDiseases')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Disease List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filtered.map(disease => (
                    <div
                        key={disease.id}
                        className="disease-card"
                        onClick={() => setSelectedDisease(disease)}
                    >
                        <div className="disease-card-icon" style={{ background: `${disease.color}15` }}>
                            {disease.icon}
                        </div>
                        <div className="disease-card-info" style={{ flex: 1 }}>
                            <h4>{getLocalized(disease.name)}</h4>
                            <p>🌱 {getLocalized(disease.plant)} • <span className={`damage-badge ${disease.damageLevel}`} style={{ fontSize: '0.7rem', padding: '2px 8px' }}>{t(disease.damageLevel)}</span></p>
                            <p style={{ marginTop: 4 }}>{getLocalized(disease.symptoms).substring(0, 80)}...</p>
                        </div>
                        <ChevronRight size={20} style={{ color: 'var(--gray-400)', flexShrink: 0 }} />
                    </div>
                ))}
            </div>

            {filtered.length === 0 && (
                <div className="empty-state">
                    <div className="empty-icon">🔍</div>
                    <h3>{t('noData')}</h3>
                </div>
            )}

            {/* Disease Detail Modal */}
            {selectedDisease && (
                <div className="disease-detail-modal" onClick={() => setSelectedDisease(null)}>
                    <div className="disease-detail-content" onClick={(e) => e.stopPropagation()}>
                        <div style={{
                            background: `linear-gradient(135deg, ${selectedDisease.color}, ${selectedDisease.color}cc)`,
                            padding: '24px',
                            color: 'white',
                            position: 'relative'
                        }}>
                            <button
                                onClick={() => setSelectedDisease(null)}
                                style={{
                                    position: 'absolute', top: 16, right: 16,
                                    background: 'rgba(255,255,255,0.2)',
                                    border: 'none', borderRadius: '50%',
                                    width: 32, height: 32,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', color: 'white'
                                }}
                            >
                                <X size={18} />
                            </button>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span style={{ fontSize: '2.5rem' }}>{selectedDisease.icon}</span>
                                <div>
                                    <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{getLocalized(selectedDisease.name)}</h2>
                                    <p style={{ opacity: 0.9, fontSize: '0.85rem' }}>🌱 {getLocalized(selectedDisease.plant)}</p>
                                </div>
                            </div>
                        </div>

                        <div className="result-section">
                            <h4>⚠️ {t('damageLevel')}</h4>
                            <span className={`damage-badge ${selectedDisease.damageLevel}`}>{t(selectedDisease.damageLevel)}</span>
                        </div>

                        <div className="result-section">
                            <h4>🔍 {t('symptoms')}</h4>
                            <p>{getLocalized(selectedDisease.symptoms)}</p>
                        </div>

                        <div className="result-section">
                            <h4>❓ {t('causes')}</h4>
                            <p>{getLocalized(selectedDisease.causes)}</p>
                        </div>

                        <div className="result-section">
                            <h4>💊 {t('treatment')}</h4>
                            <p>{getLocalized(selectedDisease.treatment)}</p>
                        </div>

                        <div className="result-section">
                            <h4>🛡️ {t('prevention')}</h4>
                            <p>{getLocalized(selectedDisease.prevention)}</p>
                        </div>

                        <div className="result-section">
                            <h4>🧪 {t('fertilizers')}</h4>
                            <p>{getLocalized(selectedDisease.fertilizers)}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
