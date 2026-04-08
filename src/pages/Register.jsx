import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, MapPin, Tractor, Wheat } from 'lucide-react';

export default function Register() {
    const { t, registerUser, language, setLanguage } = useApp();
    const [form, setForm] = useState({
        name: '', email: '', password: '', confirmPassword: '',
        region: '', farmType: '', cropsGrown: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [step, setStep] = useState(1);

    const updateForm = (key, value) => {
        setForm(prev => ({ ...prev, [key]: value }));
        setError('');
    };

    const handleNext = () => {
        if (!form.name || !form.email || !form.password || !form.confirmPassword) {
            setError(language === 'uz' ? "Barcha maydonlarni to'ldiring" : language === 'ru' ? "Заполните все поля" : "Fill all fields");
            return;
        }
        if (form.password !== form.confirmPassword) {
            setError(language === 'uz' ? "Parollar mos kelmaydi" : language === 'ru' ? "Пароли не совпадают" : "Passwords don't match");
            return;
        }
        if (form.password.length < 6) {
            setError(language === 'uz' ? "Parol kamida 6 belgidan iborat bo'lishi kerak" : language === 'ru' ? "Пароль должен быть не менее 6 символов" : "Password must be at least 6 characters");
            return;
        }
        setStep(2);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const result = registerUser(form);
        if (!result.success) {
            setError(language === 'uz' ? "Bu email allaqachon ro'yxatdan o'tgan" : language === 'ru' ? "Этот email уже зарегистрирован" : "This email is already registered");
        }
    };

    const regions = language === 'uz'
        ? ['Toshkent', 'Samarqand', 'Buxoro', 'Farg\'ona', 'Andijon', 'Namangan', 'Xorazm', 'Qashqadaryo', 'Surxondaryo', 'Navoiy', 'Jizzax', 'Sirdaryo', 'Qoraqalpog\'iston']
        : language === 'ru'
            ? ['Ташкент', 'Самарканд', 'Бухара', 'Фергана', 'Андижан', 'Наманган', 'Хорезм', 'Кашкадарья', 'Сурхандарья', 'Навои', 'Джизак', 'Сырдарья', 'Каракалпакстан']
            : ['Tashkent', 'Samarkand', 'Bukhara', 'Fergana', 'Andijan', 'Namangan', 'Khorezm', 'Kashkadarya', 'Surkhandarya', 'Navoi', 'Jizzakh', 'Sirdarya', 'Karakalpakstan'];

    const farmTypes = language === 'uz'
        ? ['Dehqon xo\'jaligi', 'Bog\'dorchilik', 'Issiqxona', 'Poliz ekinlari', 'Paxtachilik', 'G\'allachilik']
        : language === 'ru'
            ? ['Крестьянское хозяйство', 'Садоводство', 'Теплица', 'Бахчеводство', 'Хлопководство', 'Зерноводство']
            : ['Family Farm', 'Orchard', 'Greenhouse', 'Melon fields', 'Cotton farming', 'Grain farming'];

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <img src="/logo.png" className="logo-img-large" alt="AgroTestor Logo" />
                    <h1>AgroTestor</h1>
                    <p>{t('register')}</p>
                </div>

                <div className="lang-selector" style={{ justifyContent: 'center', marginBottom: 24 }}>
                    {['uz', 'ru', 'en'].map(lang => (
                        <button key={lang} className={`lang-btn ${language === lang ? 'active' : ''}`} onClick={() => setLanguage(lang)}>
                            {lang}
                        </button>
                    ))}
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    {step === 1 ? (
                        <>
                            <div className="form-group">
                                <label className="form-label">{t('fullName')}</label>
                                <div style={{ position: 'relative' }}>
                                    <User size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                    <input className="form-input" style={{ paddingLeft: 44 }}
                                        placeholder={t('fullName')} value={form.name} onChange={(e) => updateForm('name', e.target.value)} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">{t('email')}</label>
                                <div style={{ position: 'relative' }}>
                                    <Mail size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                    <input type="email" className="form-input" style={{ paddingLeft: 44 }}
                                        placeholder="farmer@example.com" value={form.email} onChange={(e) => updateForm('email', e.target.value)} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">{t('password')}</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                    <input type={showPassword ? 'text' : 'password'} className="form-input" style={{ paddingLeft: 44 }}
                                        placeholder="••••••••" value={form.password} onChange={(e) => updateForm('password', e.target.value)} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">{t('confirmPassword')}</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                    <input type={showPassword ? 'text' : 'password'} className="form-input" style={{ paddingLeft: 44 }}
                                        placeholder="••••••••" value={form.confirmPassword} onChange={(e) => updateForm('confirmPassword', e.target.value)} />
                                </div>
                            </div>

                            <button type="button" className="btn btn-primary btn-block btn-lg" onClick={handleNext}>
                                {t('next')} →
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="form-group">
                                <label className="form-label">{t('region')}</label>
                                <select className="form-input" value={form.region} onChange={(e) => updateForm('region', e.target.value)}>
                                    <option value="">{t('region')}...</option>
                                    {regions.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">{t('farmType')}</label>
                                <select className="form-input" value={form.farmType} onChange={(e) => updateForm('farmType', e.target.value)}>
                                    <option value="">{t('farmType')}...</option>
                                    {farmTypes.map(f => <option key={f} value={f}>{f}</option>)}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">{t('cropsGrown')}</label>
                                <input className="form-input"
                                    placeholder={language === 'uz' ? "Masalan: pomidor, bug'doy, paxta" : language === 'ru' ? "Например: помидор, пшеница, хлопок" : "E.g: tomato, wheat, cotton"}
                                    value={form.cropsGrown} onChange={(e) => updateForm('cropsGrown', e.target.value)} />
                            </div>

                            <div style={{ display: 'flex', gap: 12 }}>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setStep(1)}>
                                    ← {t('back')}
                                </button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                                    {t('registerBtn')}
                                </button>
                            </div>
                        </>
                    )}
                </form>

                <div className="auth-footer">
                    {t('hasAccount')} <Link to="/login">{t('loginBtn')}</Link>
                </div>
            </div>
        </div>
    );
}
