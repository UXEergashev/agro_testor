import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, Filter, Calendar, Leaf, Bug } from 'lucide-react';

export default function History() {
    const { t, language, diagnosisHistory, deleteDiagnosis } = useApp();
    const [filter, setFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState('');

    const filteredHistory = diagnosisHistory.filter(item => {
        if (filter !== 'all' && item.damageLevel !== filter) return false;
        if (dateFilter && item.date !== dateFilter) return false;
        return true;
    });

    const uniquePlants = [...new Set(diagnosisHistory.map(d => d.plant))];
    const uniqueDiseases = [...new Set(diagnosisHistory.map(d => d.diseaseName))];

    return (
        <div className="page-container animate-fade-in">
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8, color: 'var(--gray-800)' }}>
                📋 {t('plantHealthHistory')}
            </h1>
            <p style={{ color: 'var(--gray-500)', marginBottom: 24, fontSize: '0.9rem' }}>
                {language === 'uz' ? `Jami ${diagnosisHistory.length} ta tekshiruv` :
                    language === 'ru' ? `Всего ${diagnosisHistory.length} диагностик` :
                        `Total ${diagnosisHistory.length} diagnoses`}
            </p>

            {/* Filters */}
            <div className="filters-bar">
                {[
                    { value: 'all', label: language === 'uz' ? 'Barchasi' : language === 'ru' ? 'Все' : 'All' },
                    { value: 'low', label: t('low') },
                    { value: 'medium', label: t('medium') },
                    { value: 'high', label: t('high') },
                    { value: 'critical', label: t('critical') }
                ].map(f => (
                    <button
                        key={f.value}
                        className={`filter-chip ${filter === f.value ? 'active' : ''}`}
                        onClick={() => setFilter(f.value)}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* History List */}
            {filteredHistory.length === 0 ? (
                <div className="empty-state" style={{ marginTop: 48 }}>
                    <div className="empty-icon">📋</div>
                    <h3>{t('noHistory')}</h3>
                    <p>
                        {language === 'uz' ? "Kasallikni aniqlash sahifasiga o'ting va birinchi tekshiruvni boshlang." :
                            language === 'ru' ? "Перейдите на страницу диагностики и начните первую проверку." :
                                "Go to the detection page and start your first diagnosis."}
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {filteredHistory.map((item) => (
                        <div key={item.id} className="history-item">
                            {item.image && (
                                <img src={item.image} className="history-img" alt={item.diseaseName} />
                            )}
                            <div className="history-info" style={{ flex: 1 }}>
                                <h4>{item.diseaseName}</h4>
                                <p style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Leaf size={14} /> {item.plant}
                                </p>
                                {item.confidence && (
                                    <p style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <Bug size={14} /> {t('confidence')}: {item.confidence}%
                                    </p>
                                )}
                                <span className="history-date">
                                    <Calendar size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                                    {item.date}
                                </span>
                                {item.treatment && (
                                    <p style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--gray-600)', lineHeight: 1.5 }}>
                                        💊 {item.treatment}
                                    </p>
                                )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                                <span className={`damage-badge ${item.damageLevel}`}>
                                    {t(item.damageLevel)}
                                </span>
                                <button
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => deleteDiagnosis(item.id)}
                                    style={{ color: 'var(--danger)' }}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
