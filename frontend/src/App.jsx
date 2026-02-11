import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import Transactions from './pages/Transactions/Transactions';
import Categories from './pages/Categories/Categories';
import Wallets from './pages/Wallets/Wallets';
import Budgets from './pages/Budgets/Budgets';
import Reminders from './pages/Reminders/Reminders';
import Profile from './pages/Profile/Profile';
import Statistics from './pages/Statistics/Statistics';
import AdminDashboard from './pages/Admin/AdminDashboard';
import DailyReminder from './components/common/DailyReminder';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) return (
        <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
            <div className="relative">
                <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-4 h-4 bg-primary rounded-full animate-pulse"></div>
                </div>
            </div>
        </div>
    );

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <DashboardLayout>{children}<DailyReminder /></DashboardLayout>;
};

const AppContent = () => {
    const { isDark } = useTheme();

    return (
        <>
            <Routes>
                {/* Auth routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected routes */}
                <Route path="/" element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                } />
                <Route path="/transactions" element={
                    <ProtectedRoute>
                        <Transactions />
                    </ProtectedRoute>
                } />
                <Route path="/categories" element={
                    <ProtectedRoute>
                        <Categories />
                    </ProtectedRoute>
                } />
                <Route path="/statistics" element={
                    <ProtectedRoute>
                        <Statistics />
                    </ProtectedRoute>
                } />
                <Route path="/wallets" element={
                    <ProtectedRoute>
                        <Wallets />
                    </ProtectedRoute>
                } />
                <Route path="/budgets" element={
                    <ProtectedRoute>
                        <Budgets />
                    </ProtectedRoute>
                } />
                <Route path="/reminders" element={
                    <ProtectedRoute>
                        <Reminders />
                    </ProtectedRoute>
                } />
                <Route path="/profile" element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                } />
                <Route path="/admin" element={
                    <ProtectedRoute>
                        <AdminDashboard />
                    </ProtectedRoute>
                } />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme={isDark ? "dark" : "light"}
            />
        </>
    );
};

const App = () => {
    return (
        <BrowserRouter>
            <ThemeProvider>
                <AuthProvider>
                    <AppContent />
                </AuthProvider>
            </ThemeProvider>
        </BrowserRouter>
    );
};

export default App;
