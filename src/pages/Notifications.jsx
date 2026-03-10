import { useApp } from '../context/AppContext';
import { Bell, Bug, Cloud, AlertTriangle } from 'lucide-react';

export default function Notifications() {
    const { t, language, notifications, markNotificationRead, getLocalized } = useApp();

    const getIcon = (type) => {
        switch (type) {
            case 'disease': return '🦠';
            case 'weather': return '⛈️';
            case 'pest': return '🐛';
            default: return '🔔';
        }
    };

    return (
        <div className="page-container animate-fade-in">
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8, color: 'var(--gray-800)' }}>
                🔔 {t('notifications')}
            </h1>
            <p style={{ color: 'var(--gray-500)', marginBottom: 24, fontSize: '0.9rem' }}>
                {language === 'uz' ? `${notifications.filter(n => !n.read).length} ta o'qilmagan xabar` :
                    language === 'ru' ? `${notifications.filter(n => !n.read).length} непрочитанных` :
                        `${notifications.filter(n => !n.read).length} unread`}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {notifications.map(notification => (
                    <div
                        key={notification.id}
                        className={`notification-item ${!notification.read ? 'unread' : ''}`}
                        onClick={() => markNotificationRead(notification.id)}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className={`notification-icon ${notification.type}`}>
                            {getIcon(notification.type)}
                        </div>
                        <div className="notification-info">
                            <h4>{getLocalized(notification.title)}</h4>
                            <p>{getLocalized(notification.message)}</p>
                            <span className="notification-date">{notification.date}</span>
                        </div>
                        {!notification.read && (
                            <div style={{
                                width: 10, height: 10, borderRadius: '50%',
                                background: 'var(--green-500)', flexShrink: 0, alignSelf: 'center'
                            }} />
                        )}
                    </div>
                ))}
            </div>

            {notifications.length === 0 && (
                <div className="empty-state">
                    <div className="empty-icon">🔔</div>
                    <h3>{t('noData')}</h3>
                </div>
            )}
        </div>
    );
}
