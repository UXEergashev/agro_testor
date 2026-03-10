import { useApp } from '../context/AppContext';
import { Cloud, Droplets, Wind, Sun, Thermometer, Eye } from 'lucide-react';

export default function Weather() {
    const { t, language, getLocalized } = useApp();

    const currentWeather = {
        temp: 24,
        feelsLike: 22,
        condition: { uz: "Qisman bulutli", ru: "Переменная облачность", en: "Partly Cloudy" },
        humidity: 45,
        wind: 12,
        visibility: 10,
        icon: '⛅'
    };

    const forecast = [
        { day: { uz: 'Dushanba', ru: 'Понедельник', en: 'Monday' }, icon: '☀️', high: 26, low: 14 },
        { day: { uz: 'Seshanba', ru: 'Вторник', en: 'Tuesday' }, icon: '⛅', high: 23, low: 12 },
        { day: { uz: 'Chorshanba', ru: 'Среда', en: 'Wednesday' }, icon: '🌧️', high: 18, low: 10 },
        { day: { uz: 'Payshanba', ru: 'Четверг', en: 'Thursday' }, icon: '🌧️', high: 16, low: 9 },
        { day: { uz: 'Juma', ru: 'Пятница', en: 'Friday' }, icon: '⛅', high: 20, low: 11 },
        { day: { uz: 'Shanba', ru: 'Суббота', en: 'Saturday' }, icon: '☀️', high: 25, low: 13 },
        { day: { uz: 'Yakshanba', ru: 'Воскресенье', en: 'Sunday' }, icon: '☀️', high: 27, low: 15 },
    ];

    const farmAdvice = [
        {
            title: { uz: "Yomg'irga tayyorlaning", ru: "Готовьтесь к дождю", en: "Prepare for Rain" },
            content: {
                uz: "Chorshanba va payshanba kunlari yomg'ir kutilmoqda. Sug'orishni kamaytiring va ekinlarni himoya qiling.",
                ru: "В среду и четверг ожидается дождь. Уменьшите полив и защитите посевы.",
                en: "Rain expected on Wednesday and Thursday. Reduce irrigation and protect crops."
            },
            icon: '🌧️'
        },
        {
            title: { uz: "Quruq kunlarda sug'oring", ru: "Поливайте в сухие дни", en: "Irrigate on Dry Days" },
            content: {
                uz: "Dushanba va hafta oxiriga sug'orishni rejalashtiring - quyoshli va quruq ob-havo.",
                ru: "Планируйте полив на понедельник и выходные - солнечная и сухая погода.",
                en: "Plan irrigation for Monday and weekend - sunny and dry weather."
            },
            icon: '💧'
        },
        {
            title: { uz: "Pestitsid purkash", ru: "Опрыскивание пестицидами", en: "Pesticide Spraying" },
            content: {
                uz: "Yomg'irdan oldin pestitsid purkamang. Dushanba yoki shanba kuni purkash yaxshiroq.",
                ru: "Не опрыскивайте пестициды перед дождём. Лучше делать это в понедельник или субботу.",
                en: "Don't spray pesticides before rain. Better to spray on Monday or Saturday."
            },
            icon: '🧴'
        }
    ];

    return (
        <div className="page-container animate-fade-in">
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8, color: 'var(--gray-800)' }}>
                🌤️ {t('weatherForecast')}
            </h1>
            <p style={{ color: 'var(--gray-500)', marginBottom: 24, fontSize: '0.9rem' }}>
                {language === 'uz' ? "Toshkent, O'zbekiston" : language === 'ru' ? "Ташкент, Узбекистан" : "Tashkent, Uzbekistan"}
            </p>

            {/* Current Weather */}
            <div className="weather-main">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                    <div>
                        <div className="temp">{currentWeather.temp}°<span className="temp-unit">C</span></div>
                        <div className="condition">{getLocalized(currentWeather.condition)}</div>
                        <div style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: 4 }}>
                            {language === 'uz' ? "His qilinishi" : language === 'ru' ? "Ощущается" : "Feels like"}: {currentWeather.feelsLike}°C
                        </div>
                    </div>
                    <span style={{ fontSize: '4rem' }}>{currentWeather.icon}</span>
                </div>

                <div className="weather-details">
                    <div className="weather-detail-item">
                        <div className="label"><Droplets size={16} style={{ verticalAlign: 'middle', marginRight: 4 }} />{t('humidity')}</div>
                        <div className="value">{currentWeather.humidity}%</div>
                    </div>
                    <div className="weather-detail-item">
                        <div className="label"><Wind size={16} style={{ verticalAlign: 'middle', marginRight: 4 }} />{language === 'uz' ? 'Shamol' : language === 'ru' ? 'Ветер' : 'Wind'}</div>
                        <div className="value">{currentWeather.wind} km/h</div>
                    </div>
                    <div className="weather-detail-item">
                        <div className="label"><Eye size={16} style={{ verticalAlign: 'middle', marginRight: 4 }} />{language === 'uz' ? "Ko'rinish" : language === 'ru' ? 'Видимость' : 'Visibility'}</div>
                        <div className="value">{currentWeather.visibility} km</div>
                    </div>
                </div>
            </div>

            {/* 7 Day Forecast */}
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, color: 'var(--gray-800)' }}>
                📅 {language === 'uz' ? "7 kunlik prognoz" : language === 'ru' ? "7-дневный прогноз" : "7-Day Forecast"}
            </h2>
            <div className="grid grid-4" style={{ marginBottom: 32 }}>
                {forecast.map((day, idx) => (
                    <div key={idx} className="forecast-card">
                        <div className="day">{getLocalized(day.day)}</div>
                        <div className="forecast-icon">{day.icon}</div>
                        <div className="forecast-temp">{day.high}° / {day.low}°</div>
                    </div>
                ))}
            </div>

            {/* Farming Advice based on Weather */}
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, color: 'var(--gray-800)' }}>
                🌾 {t('farmingAdvice')}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {farmAdvice.map((advice, idx) => (
                    <div key={idx} className="advice-card">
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
