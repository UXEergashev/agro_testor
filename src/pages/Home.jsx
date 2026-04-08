import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { Camera, Clock, Lightbulb, CloudSun, Leaf, Bug, Droplets, MapPin } from 'lucide-react';
import { fetchWeather, getUserLocation, getCityName } from '../services/weatherService';

export default function Home() {
    const { t, user, diagnosisHistory, getLocalized, language } = useApp();
    const [weather, setWeather] = useState(null);
    const [cityInfo, setCityInfo] = useState(null);
    const [weatherLoading, setWeatherLoading] = useState(true);

    useEffect(() => {
        const loadWeather = async () => {
            try {
                const loc = await getUserLocation();
                const [w, city] = await Promise.all([
                    fetchWeather(loc.latitude, loc.longitude),
                    getCityName(loc.latitude, loc.longitude)
                ]);
                setWeather(w);
                setCityInfo(city);
            } catch (e) {
                console.error('Weather load error:', e);
            } finally {
                setWeatherLoading(false);
            }
        };
        loadWeather();
    }, []);

    const tips = [
        {
            uz: "Ertalab sug'orish suv sarfini kamaytiradi va kasalliklarni oldini oladi.",
            ru: "Утренний полив сокращает расход воды и предотвращает болезни.",
            en: "Morning irrigation reduces water usage and prevents diseases."
        },
        {
            uz: "Almashlab ekish tuproq unumdorligini oshiradi.",
            ru: "Севооборот повышает плодородие почвы.",
            en: "Crop rotation improves soil fertility."
        },
        {
            uz: "Organik o'g'itlar tuproq tuzilmasini yaxshilaydi.",
            ru: "Органические удобрения улучшают структуру почвы.",
            en: "Organic fertilizers improve soil structure."
        }
    ];

    return (
        <div className="page-container animate-fade-in">
            {/* Welcome Banner */}
            <div style={{
                background: 'linear-gradient(135deg, #166534, #22c55e)',
                borderRadius: 'var(--radius-xl)',
                padding: '32px',
                color: 'white',
                marginBottom: 24,
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ position: 'absolute', top: '-40%', right: '-10%', width: 250, height: 250, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                <div style={{ position: 'absolute', bottom: '-30%', left: '30%', width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 className="welcome-banner-title" style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: 4 }}>
                        {t('welcome')}, {user?.name || 'Fermer'} 👋
                    </h1>
                    <p style={{ opacity: 0.9, fontSize: '0.95rem' }}>{t('appSlogan')}</p>
                    <Link to="/detection" className="btn" style={{
                        marginTop: 20,
                        background: 'white',
                        color: '#166534',
                        fontWeight: 700,
                        padding: '14px 28px',
                        borderRadius: 'var(--radius-lg)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        textDecoration: 'none',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    }}>
                        <Camera size={20} /> {t('scanPlant')}
                    </Link>
                </div>
            </div>

            {/* Quick Actions */}
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, color: 'var(--gray-800)' }}>
                {t('quickActions')}
            </h2>
            <div className="grid grid-4 quick-actions-grid" style={{ marginBottom: 32 }}>
                <Link to="/detection" className="quick-action">
                    <div className="quick-action-icon"><Camera size={24} /></div>
                    <span>{t('scanPlant')}</span>
                </Link>
                <Link to="/history" className="quick-action">
                    <div className="quick-action-icon"><Clock size={24} /></div>
                    <span>{t('viewHistory')}</span>
                </Link>
                <Link to="/advice" className="quick-action">
                    <div className="quick-action-icon"><Lightbulb size={24} /></div>
                    <span>{t('getAdvice')}</span>
                </Link>
                <Link to="/weather" className="quick-action">
                    <div className="quick-action-icon"><CloudSun size={24} /></div>
                    <span>{t('checkWeather')}</span>
                </Link>
            </div>

            <div className="grid grid-2" style={{ marginBottom: 32 }}>
                {/* Weather Summary - REAL DATA */}
                <div className="card">
                    <div className="card-header">
                        <h3>🌤️ {t('weatherSummary')}</h3>
                        <Link to="/weather" className="btn btn-ghost btn-sm">{t('checkWeather')} →</Link>
                    </div>
                    <div className="card-body">
                        {weatherLoading ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0' }}>
                                <div className="spinner" style={{ width: 24, height: 24 }} />
                                <span style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>{t('loading')}</span>
                            </div>
                        ) : weather ? (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                    <span style={{ fontSize: '3rem' }}>{weather.current.weatherInfo.icon}</span>
                                    <div>
                                        <div style={{ fontSize: '2rem', fontWeight: 800 }}>{weather.current.temp}°C</div>
                                        <div style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>
                                            {weather.current.weatherInfo[language] || weather.current.weatherInfo.en}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 20, marginTop: 12, flexWrap: 'wrap' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--gray-500)', fontSize: '0.8rem' }}>
                                        <Droplets size={14} /> {weather.current.humidity}%
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--gray-500)', fontSize: '0.8rem' }}>
                                        💨 {weather.current.windSpeed} km/h
                                    </div>
                                    {cityInfo && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--gray-400)', fontSize: '0.75rem' }}>
                                            <MapPin size={12} /> {cityInfo.city || cityInfo.state}
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>
                                {language === 'uz' ? "Ob-havo yuklanmadi" : language === 'ru' ? "Погода не загрузилась" : "Weather unavailable"}
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats */}
                <div className="card">
                    <div className="card-header">
                        <h3>📊 {language === 'uz' ? 'Statistika' : language === 'ru' ? 'Статистика' : 'Statistics'}</h3>
                    </div>
                    <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div className="stat-card">
                            <div className="stat-icon green"><Leaf size={24} /></div>
                            <div className="stat-info">
                                <h4>{t('recentDiagnoses')}</h4>
                                <div className="stat-value">{diagnosisHistory.length}</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon orange"><Bug size={20} /></div>
                            <div className="stat-info">
                                <h4>{language === 'uz' ? 'Aniqlangan kasalliklar' : language === 'ru' ? 'Обнаружено болезней' : 'Diseases Found'}</h4>
                                <div className="stat-value">{new Set(diagnosisHistory.map(d => d.diseaseName)).size}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Diagnoses */}
            <div className="card" style={{ marginBottom: 32 }}>
                <div className="card-header">
                    <h3>🔬 {t('recentDiagnoses')}</h3>
                    <Link to="/history" className="btn btn-ghost btn-sm">{t('viewHistory')} →</Link>
                </div>
                <div className="card-body">
                    {diagnosisHistory.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">🔍</div>
                            <h3>{t('noHistory')}</h3>
                            <p>{language === 'uz' ? "Birinchi tekshiruvni boshlang!" : language === 'ru' ? "Начните первую диагностику!" : "Start your first diagnosis!"}</p>
                            <Link to="/detection" className="btn btn-primary" style={{ marginTop: 16 }}>
                                <Camera size={18} /> {t('scanPlant')}
                            </Link>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {diagnosisHistory.slice(0, 3).map((item) => (
                                <div key={item.id} className="history-item">
                                    {item.image && <img src={item.image} className="history-img" alt="" />}
                                    <div className="history-info">
                                        <h4>{item.diseaseName}</h4>
                                        <p>{item.plant}</p>
                                        <span className="history-date">{item.date}</span>
                                    </div>
                                    <div className={`damage-badge ${item.damageLevel}`}>
                                        {t(item.damageLevel)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Farming Tips */}
            <div className="card">
                <div className="card-header">
                    <h3>💡 {t('farmingTips')}</h3>
                </div>
                <div className="card-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {tips.map((tip, idx) => (
                            <div key={idx} className="advice-card">
                                <div className="advice-icon">💡</div>
                                <div className="advice-content">
                                    <p>{getLocalized(tip)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
