import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, MapPin, Tractor, Wheat, Save, Edit2, LogOut } from 'lucide-react';

export default function Profile() {
    const { t, language, user, setUser, logoutUser } = useApp();
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({
        name: user?.name || '',
        region: user?.region || '',
        farmType: user?.farmType || '',
        cropsGrown: user?.cropsGrown || ''
    });

    const handleSave = () => {
        setUser(prev => ({ ...prev, ...form }));
        setEditing(false);
    };

    return (
        <div className="page-container animate-fade-in">
            {/* Profile Header */}
            <div className="profile-header">
                <div className="profile-avatar">
                    👨‍🌾
                </div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h2>{user?.name || 'Fermer'}</h2>
                    <p>{user?.email}</p>
                    {user?.region && <p>📍 {user.region}</p>}
                </div>
            </div>

            {/* Profile Info */}
            <div className="card" style={{ marginBottom: 24 }}>
                <div className="card-header">
                    <h3>👤 {language === 'uz' ? "Shaxsiy ma'lumotlar" : language === 'ru' ? "Личные данные" : "Personal Information"}</h3>
                    {!editing && (
                        <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
                            <Edit2 size={16} /> {t('edit')}
                        </button>
                    )}
                </div>
                <div className="card-body">
                    {editing ? (
                        <>
                            <div className="form-group">
                                <label className="form-label">{t('fullName')}</label>
                                <input className="form-input" value={form.name}
                                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">{t('region')}</label>
                                <input className="form-input" value={form.region}
                                    onChange={(e) => setForm(prev => ({ ...prev, region: e.target.value }))} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">{t('farmType')}</label>
                                <input className="form-input" value={form.farmType}
                                    onChange={(e) => setForm(prev => ({ ...prev, farmType: e.target.value }))} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">{t('cropsGrown')}</label>
                                <input className="form-input" value={form.cropsGrown}
                                    onChange={(e) => setForm(prev => ({ ...prev, cropsGrown: e.target.value }))} />
                            </div>
                            <div style={{ display: 'flex', gap: 12 }}>
                                <button className="btn btn-primary" onClick={handleSave}>
                                    <Save size={16} /> {t('save')}
                                </button>
                                <button className="btn btn-outline" onClick={() => setEditing(false)}>
                                    {t('cancel')}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div className="stat-icon green"><User size={20} /></div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 600 }}>{t('fullName')}</div>
                                    <div style={{ fontWeight: 600 }}>{user?.name || '—'}</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div className="stat-icon blue"><MapPin size={20} /></div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 600 }}>{t('region')}</div>
                                    <div style={{ fontWeight: 600 }}>{user?.region || '—'}</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div className="stat-icon orange"><Tractor size={20} /></div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 600 }}>{t('farmType')}</div>
                                    <div style={{ fontWeight: 600 }}>{user?.farmType || '—'}</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div className="stat-icon earth"><Wheat size={20} /></div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 600 }}>{t('cropsGrown')}</div>
                                    <div style={{ fontWeight: 600 }}>{user?.cropsGrown || '—'}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Logout */}
            <button className="btn btn-danger btn-block" onClick={logoutUser}>
                <LogOut size={18} /> {t('logout')}
            </button>
        </div>
    );
}
