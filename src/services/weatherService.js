// Real weather service using Open-Meteo API (free, no API key needed)
// + OpenStreetMap Nominatim for reverse geocoding

const WEATHER_CACHE_KEY = 'agrotestor_weather_cache';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

// WMO Weather interpretation codes
const weatherCodes = {
    0: { uz: 'Ochiq osmon', ru: 'Ясно', en: 'Clear sky', icon: '☀️' },
    1: { uz: 'Asosan ochiq', ru: 'Преимущественно ясно', en: 'Mainly clear', icon: '🌤️' },
    2: { uz: 'Qisman bulutli', ru: 'Переменная облачность', en: 'Partly cloudy', icon: '⛅' },
    3: { uz: 'Bulutli', ru: 'Пасмурно', en: 'Overcast', icon: '☁️' },
    45: { uz: 'Tumanli', ru: 'Туман', en: 'Foggy', icon: '🌫️' },
    48: { uz: 'Qirov tuman', ru: 'Изморозь', en: 'Depositing rime fog', icon: '🌫️' },
    51: { uz: 'Yengil yomg\'ir', ru: 'Лёгкая морось', en: 'Light drizzle', icon: '🌦️' },
    53: { uz: 'O\'rtacha yomg\'ir', ru: 'Умеренная морось', en: 'Moderate drizzle', icon: '🌧️' },
    55: { uz: 'Kuchli yomg\'ir', ru: 'Сильная морось', en: 'Dense drizzle', icon: '🌧️' },
    61: { uz: 'Yengil yomg\'ir', ru: 'Небольшой дождь', en: 'Slight rain', icon: '🌦️' },
    63: { uz: 'O\'rtacha yomg\'ir', ru: 'Умеренный дождь', en: 'Moderate rain', icon: '🌧️' },
    65: { uz: 'Kuchli yomg\'ir', ru: 'Сильный дождь', en: 'Heavy rain', icon: '🌧️' },
    71: { uz: 'Yengil qor', ru: 'Небольшой снег', en: 'Slight snow', icon: '🌨️' },
    73: { uz: 'O\'rtacha qor', ru: 'Умеренный снег', en: 'Moderate snow', icon: '🌨️' },
    75: { uz: 'Kuchli qor', ru: 'Сильный снег', en: 'Heavy snow', icon: '❄️' },
    80: { uz: 'Yengil jala', ru: 'Небольшой ливень', en: 'Slight rain showers', icon: '🌦️' },
    81: { uz: 'O\'rtacha jala', ru: 'Умеренный ливень', en: 'Moderate rain showers', icon: '🌧️' },
    82: { uz: 'Kuchli jala', ru: 'Сильный ливень', en: 'Violent rain showers', icon: '⛈️' },
    95: { uz: 'Momaqaldiroq', ru: 'Гроза', en: 'Thunderstorm', icon: '⛈️' },
    96: { uz: 'Do\'l bilan momaqaldiroq', ru: 'Гроза с градом', en: 'Thunderstorm with hail', icon: '⛈️' },
    99: { uz: 'Kuchli do\'l', ru: 'Гроза с сильным градом', en: 'Thunderstorm with heavy hail', icon: '⛈️' },
};

const dayNames = {
    uz: ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'],
    ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

function getWeatherInfo(code) {
    return weatherCodes[code] || weatherCodes[0];
}

// Get user's location via browser geolocation API
export function getUserLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation not supported'));
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                });
            },
            (error) => {
                // Default to Tashkent if location denied
                resolve({ latitude: 41.2995, longitude: 69.2401 });
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 600000 }
        );
    });
}

// Reverse geocoding to get city name
export async function getCityName(lat, lon) {
    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=en`
        );
        const data = await res.json();
        const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || '';
        const state = data.address?.state || '';
        const country = data.address?.country || '';
        return { city, state, country, displayName: city ? `${city}, ${country}` : `${state}, ${country}` };
    } catch {
        return { city: 'Tashkent', state: 'Tashkent', country: 'Uzbekistan', displayName: 'Tashkent, Uzbekistan' };
    }
}

// Fetch real weather data from Open-Meteo API
export async function fetchWeather(latitude, longitude) {
    // Check cache
    const cached = localStorage.getItem(WEATHER_CACHE_KEY);
    if (cached) {
        const cacheData = JSON.parse(cached);
        if (Date.now() - cacheData.timestamp < CACHE_DURATION &&
            Math.abs(cacheData.lat - latitude) < 0.1 &&
            Math.abs(cacheData.lon - longitude) < 0.1) {
            return cacheData.data;
        }
    }

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset&timezone=auto&forecast_days=7`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather API error');
    const data = await res.json();

    const result = {
        current: {
            temp: Math.round(data.current.temperature_2m),
            feelsLike: Math.round(data.current.apparent_temperature),
            humidity: data.current.relative_humidity_2m,
            windSpeed: Math.round(data.current.wind_speed_10m),
            weatherCode: data.current.weather_code,
            precipitation: data.current.precipitation,
            weatherInfo: getWeatherInfo(data.current.weather_code),
        },
        daily: data.daily.time.map((date, i) => {
            const d = new Date(date);
            const dayIndex = d.getDay();
            return {
                date,
                dayName: {
                    uz: dayNames.uz[dayIndex],
                    ru: dayNames.ru[dayIndex],
                    en: dayNames.en[dayIndex],
                },
                high: Math.round(data.daily.temperature_2m_max[i]),
                low: Math.round(data.daily.temperature_2m_min[i]),
                weatherCode: data.daily.weather_code[i],
                weatherInfo: getWeatherInfo(data.daily.weather_code[i]),
                precipitationSum: data.daily.precipitation_sum[i],
                precipitationProb: data.daily.precipitation_probability_max[i],
                windSpeedMax: Math.round(data.daily.wind_speed_10m_max[i]),
                sunrise: data.daily.sunrise[i],
                sunset: data.daily.sunset[i],
            };
        }),
    };

    // Cache the result
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({
        timestamp: Date.now(),
        lat: latitude,
        lon: longitude,
        data: result,
    }));

    return result;
}

// Generate farming advice based on real weather data
export function generateFarmingAdvice(weatherData, language = 'uz') {
    const advice = [];
    const current = weatherData.current;
    const daily = weatherData.daily;

    // Rain check for next days
    const rainyDays = daily.filter((d, i) => i > 0 && i <= 3 && d.precipitationProb > 50);
    const dryDays = daily.filter((d, i) => i > 0 && i <= 3 && d.precipitationProb < 30);

    if (rainyDays.length > 0) {
        const rainDayNames = rainyDays.map(d => d.dayName[language]).join(', ');
        advice.push({
            icon: '🌧️',
            title: {
                uz: "Yomg'irga tayyorlaning",
                ru: "Готовьтесь к дождю",
                en: "Prepare for Rain"
            },
            content: {
                uz: `${rainDayNames} kunlari yomg'ir kutilmoqda (ehtimollik ${rainyDays[0].precipitationProb}%). Sug'orishni kamaytiring, pestitsid purkamang. Ekinlarni suv bosishdan himoya qiling.`,
                ru: `Дождь ожидается ${rainDayNames} (вероятность ${rainyDays[0].precipitationProb}%). Уменьшите полив, не опрыскивайте пестициды. Защитите посевы от подтопления.`,
                en: `Rain expected on ${rainDayNames} (probability ${rainyDays[0].precipitationProb}%). Reduce irrigation, don't spray pesticides. Protect crops from flooding.`
            }
        });
    }

    if (dryDays.length > 0) {
        const dryDayNames = dryDays.map(d => d.dayName[language]).join(', ');
        advice.push({
            icon: '💧',
            title: {
                uz: "Sug'orish tavsiya etiladi",
                ru: "Рекомендуется полив",
                en: "Irrigation Recommended"
            },
            content: {
                uz: `${dryDayNames} kunlari quruq ob-havo kutilmoqda. Bu kunlarda sug'orish va pestitsid purkash uchun qulay. Ertalab sug'oring.`,
                ru: `Сухая погода ожидается ${dryDayNames}. Эти дни подходят для полива и опрыскивания. Поливайте утром.`,
                en: `Dry weather expected on ${dryDayNames}. These days are suitable for irrigation and spraying. Water in the morning.`
            }
        });
    }

    // Temperature-based advice
    const maxTemp = Math.max(...daily.slice(0, 3).map(d => d.high));
    const minTemp = Math.min(...daily.slice(0, 3).map(d => d.low));

    if (maxTemp > 35) {
        advice.push({
            icon: '🌡️',
            title: {
                uz: "Issiqlikdan himoyalaning",
                ru: "Защита от жары",
                en: "Heat Protection"
            },
            content: {
                uz: `Harorat ${maxTemp}°C gacha ko'tarilishi kutilmoqda. Ekinlarni soya qiling, sug'orishni kechqurun bajaring. Mulcha qo'llang.`,
                ru: `Ожидается повышение до ${maxTemp}°C. Притените посевы, поливайте вечером. Используйте мульчу.`,
                en: `Temperature expected up to ${maxTemp}°C. Shade crops, irrigate in evening. Apply mulch.`
            }
        });
    }

    if (minTemp < 5) {
        advice.push({
            icon: '❄️',
            title: {
                uz: "Sovuqdan himoyalaning",
                ru: "Защита от холода",
                en: "Cold Protection"
            },
            content: {
                uz: `Harorat ${minTemp}°C gacha tushishi kutilmoqda. Issiqxona va nozik ekinlarni himoya qiling. Qoplama material ishlating.`,
                ru: `Ожидается понижение до ${minTemp}°C. Защитите тепличные растения. Используйте укрывной материал.`,
                en: `Temperature may drop to ${minTemp}°C. Protect greenhouse and tender crops. Use covering material.`
            }
        });
    }

    // Wind-based advice
    if (current.windSpeed > 25) {
        advice.push({
            icon: '💨',
            title: {
                uz: "Kuchli shamol",
                ru: "Сильный ветер",
                en: "Strong Wind"
            },
            content: {
                uz: `Shamol tezligi ${current.windSpeed} km/s. Pestitsid purkamang - shamol tarqatib yuboradi. Daraxtlarni mustahkamlang.`,
                ru: `Скорость ветра ${current.windSpeed} км/ч. Не опрыскивайте - ветер разнесёт. Укрепите деревья.`,
                en: `Wind speed ${current.windSpeed} km/h. Don't spray pesticides - wind will scatter them. Secure trees.`
            }
        });
    }

    // Humidity-based advice
    if (current.humidity > 80) {
        advice.push({
            icon: '🦠',
            title: {
                uz: "Zamburug' kasalliklari xavfi",
                ru: "Риск грибковых заболеваний",
                en: "Fungal Disease Risk"
            },
            content: {
                uz: `Namlik yuqori (${current.humidity}%). Fitoftoroz va un shudring xavfi ortgan. Ekinlarni tekshiring, fungitsid tayyorlab qo'ying.`,
                ru: `Высокая влажность (${current.humidity}%). Повышен риск фитофтороза и мучнистой росы. Проверьте посевы, подготовьте фунгициды.`,
                en: `High humidity (${current.humidity}%). Increased risk of late blight and powdery mildew. Check crops, prepare fungicides.`
            }
        });
    }

    // General advice if no specific conditions
    if (advice.length === 0) {
        advice.push({
            icon: '✅',
            title: {
                uz: "Ob-havo qulay",
                ru: "Хорошая погода",
                en: "Favorable Weather"
            },
            content: {
                uz: `Bugungi ob-havo dehqonchilik ishlari uchun qulay. Harorat ${current.temp}°C, namlik ${current.humidity}%. Kundalik ishlarni rejaga muvofiq bajaring.`,
                ru: `Сегодняшняя погода благоприятна для полевых работ. Температура ${current.temp}°C, влажность ${current.humidity}%. Работайте по плану.`,
                en: `Today's weather is favorable for farming. Temperature ${current.temp}°C, humidity ${current.humidity}%. Proceed with planned activities.`
            }
        });
    }

    return advice;
}
