import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Detection from './pages/Detection';
import History from './pages/History';
import Advice from './pages/Advice';
import Library from './pages/Library';
import Weather from './pages/Weather';
import Chat from './pages/Chat';
import Calculator from './pages/Calculator';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import './index.css';

function ProtectedRoute({ children }) {
    const { isAuthenticated } = useApp();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return children;
}

function AuthRoute({ children }) {
    const { isAuthenticated } = useApp();
    if (isAuthenticated) return <Navigate to="/" replace />;
    return children;
}

function AppRoutes() {
    return (
        <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
            <Route path="/register" element={<AuthRoute><Register /></AuthRoute>} />

            {/* Protected Routes */}
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route index element={<Home />} />
                <Route path="detection" element={<Detection />} />
                <Route path="history" element={<History />} />
                <Route path="advice" element={<Advice />} />
                <Route path="library" element={<Library />} />
                <Route path="weather" element={<Weather />} />
                <Route path="chat" element={<Chat />} />
                <Route path="calculator" element={<Calculator />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AppProvider>
                <AppRoutes />
            </AppProvider>
        </BrowserRouter>
    );
}
