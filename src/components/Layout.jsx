import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
    Home, Scan, Clock, Lightbulb, BookOpen, CloudSun,
    MessageCircle, Calculator, User, Bell, Menu, X, LogOut, AlertTriangle
} from 'lucide-react';

export default function Layout() {
    const {
        t, language, setLanguage, user,
        unreadNotificationCount, sidebarOpen, setSidebarOpen, logoutUser
    } = useApp();
    const location = useLocation();

    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/') return t('home');
        if (path === '/detection') return t('detection');
        if (path === '/history') return t('history');
        if (path === '/advice') return t('advice');
        if (path === '/library') return t('library');
        if (path === '/weather') return t('weather');
        if (path === '/chat') return t('chat');
        if (path === '/calculator') return t('calculator');
        if (path === '/notifications') return t('notifications');
        if (path === '/profile') return t('profile');
        return t('appName');
    };

    const mainNavItems = [
        { path: '/', icon: Home, label: t('home') },
        { path: '/detection', icon: Scan, label: t('detection') },
        { path: '/history', icon: Clock, label: t('history') },
        { path: '/advice', icon: Lightbulb, label: t('advice') },
        { path: '/library', icon: BookOpen, label: t('library') },
    ];

    const toolNavItems = [
        { path: '/weather', icon: CloudSun, label: t('weather') },
        { path: '/chat', icon: MessageCircle, label: t('chat') },
        { path: '/calculator', icon: Calculator, label: t('calculator') },
        { path: '/notifications', icon: Bell, label: t('notifications'), badge: unreadNotificationCount },
    ];

    return (
        <div className="app-layout">
            {/* Sidebar Overlay */}
            <div
                className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`}
                onClick={() => setSidebarOpen(false)}
            />

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <NavLink to="/" className="sidebar-logo" onClick={() => setSidebarOpen(false)}>
                        <img src="/logo.png" className="logo-img" alt="AgroTestor Logo" />
                        <div className="logo-text">
                            <h1>AgroTestor</h1>
                            <p>{t('appSlogan')}</p>
                        </div>
                    </NavLink>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section">
                        <div className="nav-section-title">
                            {language === 'uz' ? 'Asosiy' : language === 'ru' ? 'Основное' : 'Main'}
                        </div>
                        {mainNavItems.map(item => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                                end={item.path === '/'}
                            >
                                <item.icon size={20} />
                                {item.label}
                            </NavLink>
                        ))}
                    </div>

                    <div className="nav-section">
                        <div className="nav-section-title">
                            {language === 'uz' ? 'Asboblar' : language === 'ru' ? 'Инструменты' : 'Tools'}
                        </div>
                        {toolNavItems.map(item => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                                style={{ position: 'relative' }}
                            >
                                <item.icon size={20} />
                                {item.label}
                                {item.badge > 0 && (
                                    <span style={{
                                        marginLeft: 'auto',
                                        background: '#ef4444',
                                        color: 'white',
                                        borderRadius: 999,
                                        padding: '2px 8px',
                                        fontSize: '0.7rem',
                                        fontWeight: 700,
                                        minWidth: 20,
                                        textAlign: 'center'
                                    }}>
                                        {item.badge}
                                    </span>
                                )}
                            </NavLink>
                        ))}
                    </div>

                    <div className="nav-section">
                        <div className="nav-section-title">
                            {language === 'uz' ? 'Profil' : language === 'ru' ? 'Профиль' : 'Profile'}
                        </div>
                        <NavLink
                            to="/profile"
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <User size={20} />
                            {t('profile')}
                        </NavLink>
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <button className="nav-link" onClick={logoutUser} style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}>
                        <LogOut size={20} />
                        {t('logout')}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="main-content">
                {/* Header */}
                <header className="app-header">
                    <div className="header-left">
                        <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                        <h2 className="page-title">{getPageTitle()}</h2>
                    </div>

                    <div className="header-right">
                        <div className="lang-selector">
                            {['uz', 'ru', 'en'].map(lang => (
                                <button
                                    key={lang}
                                    className={`lang-btn ${language === lang ? 'active' : ''}`}
                                    onClick={() => setLanguage(lang)}
                                >
                                    {lang}
                                </button>
                            ))}
                        </div>

                        <NavLink to="/notifications" className="notification-btn">
                            <Bell size={22} />
                            {unreadNotificationCount > 0 && (
                                <span className="notification-badge">{unreadNotificationCount}</span>
                            )}
                        </NavLink>

                        <NavLink to="/profile" style={{ textDecoration: 'none' }}>
                            <div style={{
                                width: 36, height: 36, borderRadius: '50%',
                                background: 'linear-gradient(135deg, var(--green-400), var(--green-600))',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white', fontSize: '0.85rem', fontWeight: 700
                            }}>
                                {user?.name ? user.name[0].toUpperCase() : '👨‍🌾'}
                            </div>
                        </NavLink>
                    </div>
                </header>

                {/* Page Content */}
                <Outlet />
            </div>
        </div>
    );
}
