import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, MapPin, Tractor } from 'lucide-react';

export default function Login() {
    const { t, loginUser, language, setLanguage } = useApp();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email || !password) {
            setError(language === 'uz' ? "Barcha maydonlarni to'ldiring" : language === 'ru' ? "Заполните все поля" : "Fill all fields");
            return;
        }
        const result = loginUser(email, password);
        if (!result.success) {
            setError(language === 'uz' ? "Email yoki parol noto'g'ri" : language === 'ru' ? "Неверный email или пароль" : "Invalid email or password");
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <img src="/logo.png" className="logo-img-large" alt="AgroTestor Logo" />
                    <h1>AgroTestor</h1>
                    <p>{t('appSlogan')}</p>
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
                    <div className="form-group">
                        <label className="form-label">{t('email')}</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                            <input
                                type="email"
                                className="form-input"
                                style={{ paddingLeft: 44 }}
                                placeholder="farmer@example.com"
                                value={email}
                                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">{t('password')}</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="form-input"
                                style={{ paddingLeft: 44, paddingRight: 44 }}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-block btn-lg">
                        {t('loginBtn')}
                    </button>
                </form>

                <div className="auth-footer">
                    {t('noAccount')} <Link to="/register">{t('registerBtn')}</Link>
                </div>
            </div>
        </div>
    );
}
