import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { fetchWeather, getUserLocation, getCityName, generateFarmingAdvice } from '../services/weatherService';
import { Droplets, Wind, Eye, Sunrise, Sunset, MapPin, RefreshCw, Loader } from 'lucide-react';

export default function Weather() {
    const { t, language, getLocalized } = useApp();
    const [weatherData, setWeatherData] = useState(null);
    const [location, setLocation] = useState(null);
    const [cityInfo, setCityInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [farmAdvice, setFarmAdvice] = useState([]);

    const loadWeather = async () => {
        setLoading(true);
        setError('');
        try {
            const loc = await getUserLocation();
            setLocation(loc);

            const [weather, city] = await Promise.all([
                fetchWeather(loc.latitude, loc.longitude),
                getCityName(loc.latitude, loc.longitude)
            ]);

            setWeatherData(weather);
            setCityInfo(city);
            setFarmAdvice(generateFarmingAdvice(weather, language));
        } catch (err) {
            console.error('Weather error:', err);
            setError(language === 'uz' ? "Ob-havo ma'lumotlarini olishda xatolik" :
                language === 'ru' ? "Ошибка загрузки данных о погоде" :
                    "Error loading weather data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadWeather();
    }, []);

    useEffect(() => {
        if (weatherData) {
            setFarmAdvice(generateFarmingAdvice(weatherData, language));
        }
    }, [language]);

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading-overlay" style={{ marginTop: 80 }}>
                    <div className="spinner" style={{ width: 48, height: 48 }} />
                    <p style={{ fontSize: '1rem', fontWeight: 600 }}>
                        {language === 'uz' ? "Ob-havo yuklanmoqda..." : language === 'ru' ? "Загрузка погоды..." : "Loading weather..."}
                    </p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                        {language === 'uz' ? "Joylashuvingiz aniqlanmoqda" : language === 'ru' ? "Определение местоположения" : "Detecting your location"}
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page-container">
                <div className="empty-state" style={{ marginTop: 80 }}>
                    <div className="empty-icon">⚠️</div>
                    <h3>{error}</h3>
                    <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={loadWeather}>
                        <RefreshCw size={18} /> {language === 'uz' ? "Qayta yuklash" : language === 'ru' ? "Перезагрузить" : "Reload"}
                    </button>
                </div>
            </div>
        );
    }

    if (!weatherData) return null;

    const current = weatherData.current;

    return (
        <div className="page-container animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-800)' }}>
                        🌤️ {t('weatherForecast')}
                    </h1>
                    <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        <MapPin size={14} /> {cityInfo?.displayName || 'Unknown'}
                    </p>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={loadWeather}>
                    <RefreshCw size={16} />
                </button>
            </div>

            {/* Current Weather */}
            <div className="weather-main">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                    <div>
                        <div className="temp">{current.temp}°<span className="temp-unit">C</span></div>
                        <div className="condition">{current.weatherInfo[language] || current.weatherInfo.en}</div>
                        <div style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: 4 }}>
                            {language === 'uz' ? "His qilinishi" : language === 'ru' ? "Ощущается" : "Feels like"}: {current.feelsLike}°C
                        </div>
                    </div>
                    <span style={{ fontSize: '4.5rem', lineHeight: 1 }}>{current.weatherInfo.icon}</span>
                </div>

                <div className="weather-details">
                    <div className="weather-detail-item">
                        <div className="label"><Droplets size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />{t('humidity')}</div>
                        <div className="value">{current.humidity}%</div>
                    </div>
                    <div className="weather-detail-item">
                        <div className="label"><Wind size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />{language === 'uz' ? 'Shamol' : language === 'ru' ? 'Ветер' : 'Wind'}</div>
                        <div className="value">{current.windSpeed} km/h</div>
                    </div>
                    <div className="weather-detail-item">
                        <div className="label"><Droplets size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />{language === 'uz' ? "Yog'ingarchilik" : language === 'ru' ? 'Осадки' : 'Precipitation'}</div>
                        <div className="value">{current.precipitation} mm</div>
                    </div>
                </div>
            </div>

            {/* 7 Day Forecast */}
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, color: 'var(--gray-800)' }}>
                📅 {language === 'uz' ? "7 kunlik prognoz" : language === 'ru' ? "7-дневный прогноз" : "7-Day Forecast"}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12, marginBottom: 32 }}>
                {weatherData.daily.map((day, idx) => (
                    <div key={idx} className="forecast-card" style={{
                        border: idx === 0 ? '2px solid var(--green-400)' : '1px solid var(--gray-200)',
                        background: idx === 0 ? 'var(--green-50)' : 'white'
                    }}>
                        <div className="day" style={{ fontWeight: idx === 0 ? 700 : 600, color: idx === 0 ? 'var(--green-700)' : 'var(--gray-500)' }}>
                            {idx === 0 ? (language === 'uz' ? 'Bugun' : language === 'ru' ? 'Сегодня' : 'Today') : (day.dayName[language] || day.dayName.en)}
                        </div>
                        <div className="forecast-icon">{day.weatherInfo.icon}</div>
                        <div className="forecast-temp">{day.high}° / {day.low}°</div>
                        {day.precipitationProb > 0 && (
                            <div style={{ fontSize: '0.7rem', color: '#3b82f6', marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                                <Droplets size={10} /> {day.precipitationProb}%
                            </div>
                        )}
                        {day.windSpeedMax > 20 && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                                <Wind size={10} /> {day.windSpeedMax} km/h
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Sun times for today */}
            {weatherData.daily[0] && (
                <div className="grid grid-2" style={{ marginBottom: 32 }}>
                    <div className="card">
                        <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Sunrise size={24} style={{ color: '#f59e0b' }} />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 600 }}>
                                    {language === 'uz' ? "Quyosh chiqishi" : language === 'ru' ? "Восход" : "Sunrise"}
                                </div>
                                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                                    {weatherData.daily[0].sunrise?.split('T')[1] || '—'}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="card">
                        <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Sunset size={24} style={{ color: '#ef4444' }} />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 600 }}>
                                    {language === 'uz' ? "Quyosh botishi" : language === 'ru' ? "Закат" : "Sunset"}
                                </div>
                                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                                    {weatherData.daily[0].sunset?.split('T')[1] || '—'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Farming Advice based on Real Weather */}
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, color: 'var(--gray-800)' }}>
                🌾 {t('farmingAdvice')}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {farmAdvice.map((advice, idx) => (
                    <div key={idx} className="advice-card animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                        <div className="advice-icon">{advice.icon}</div>
                        <div className="advice-content">
                            <h4>{getLocalized(advice.title)}</h4>
                            <p>{getLocalized(advice.content)}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
