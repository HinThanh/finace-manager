import React, { useState, useEffect } from 'react';
import {
    FiArrowUpRight,
    FiArrowDownLeft,
    FiTrendingUp,
    FiTarget,
    FiActivity,
    FiCalendar,
    FiChevronRight,
    FiBell
} from 'react-icons/fi';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Filler
} from 'chart.js';
import { Link } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatCurrency } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Filler
);

const Dashboard = () => {
    const { isDark } = useTheme();
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const [summary, setSummary] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [activePeriod, setActivePeriod] = useState('day');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [summaryRes, periodsRes, suggestionsRes] = await Promise.all([
                    api.get('/statistics/summary'),
                    api.get('/statistics/by-period?limit=6'),
                    api.get('/suggestions')
                ]);

                const summaryData = summaryRes.data.data;
                const periodsData = periodsRes.data.data.periods;

                setSummary({
                    total_income: summaryData.total_income,
                    total_expense: summaryData.total_expense,
                    balance: summaryData.total_wallet_balance,
                    period_data: {
                        labels: periodsData.map(p => p.period),
                        income: periodsData.map(p => p.income),
                        expense: periodsData.map(p => p.expense)
                    }
                });
                setSuggestions(suggestionsRes.data.data || []);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                toast.error(t('dashboard.error_loading_dashboard'));
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [t]);

    const lineData = {
        labels: summary?.period_data?.labels || ['2025/11', '2025/12', '2026/01', '2026/02'],
        datasets: [
            {
                label: t('common.income'),
                data: summary?.period_data?.income || [0, 0, 0, 0],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#10b981',
                pointBorderColor: '#fff',
                pointHoverRadius: 6,
            },
            {
                label: t('common.expense'),
                data: summary?.period_data?.expense || [0, 0, 0, 0],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#ef4444',
                pointBorderColor: '#fff',
                pointHoverRadius: 6,
            }
        ]
    };

    if (loading) return <div className="flex items-center justify-center h-full sm:h-96"><div className="spinner"></div></div>;

    return (
        <div className="space-y-12 animate-fadeIn p-2 sm:p-4">
            {/* Header with Welcome */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl sm:text-4xl font-semibold text-slate-800 dark:text-white tracking-tight italic">
                        {t('dashboard.hello')} <span className="text-blue-600">{user?.name || 'User'}</span>
                    </h1>
                    <p className="text-slate-500 font-normal mt-1 uppercase tracking-widest text-xs">{t('dashboard.welcome_back_subtitle')}</p>
                </div>
                <div className="hidden sm:flex p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    {[
                        { key: 'day', label: t('dashboard.day') },
                        { key: 'week', label: t('dashboard.week') },
                        { key: 'month', label: t('dashboard.month') },
                    ].map((period) => (
                        <button
                            key={period.key}
                            onClick={() => setActivePeriod(period.key)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activePeriod === period.key
                                ? 'bg-white dark:bg-slate-800 shadow-sm text-slate-800 dark:text-white'
                                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                }`}
                        >
                            {period.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Overview Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <SummaryCard
                    title={t('common.total_income')}
                    amount={summary?.total_income || 0}
                    icon={FiArrowUpRight}
                    color="from-emerald-400 to-emerald-600"
                    trend="+12%"
                />
                <SummaryCard
                    title={t('common.total_expense')}
                    amount={summary?.total_expense || 0}
                    icon={FiArrowDownLeft}
                    color="from-rose-400 to-rose-600"
                    trend="+5%"
                />
                <SummaryCard
                    title={t('common.total_balance')}
                    amount={summary?.balance || 0}
                    icon={FiActivity}
                    color="from-blue-400 to-blue-600"
                    trend={t('dashboard.stable')}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Income/Expense Graph */}
                <section className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t('common.recent_graph')}</h2>
                        <Link to="/statistics" className="text-blue-500 text-sm font-medium hover:underline underline-offset-4 flex items-center gap-1">
                            {t('common.view_all')} <FiChevronRight />
                        </Link>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-4 sm:p-8 rounded-xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="h-56 sm:h-80 w-full">
                            <Line
                                data={lineData}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: {
                                        y: { grid: { borderDash: [5, 5], color: isDark ? '#1e293b' : '#f1f5f9' }, ticks: { callback: (val) => formatCurrency(val, i18n.language), color: isDark ? '#64748b' : '#94a3b8', font: { weight: 'bold' } } },
                                        x: { grid: { display: false }, ticks: { color: isDark ? '#64748b' : '#94a3b8', font: { weight: 'bold' } } }
                                    }
                                }}
                            />
                        </div>
                    </div>
                </section>

                <div className="space-y-10">
                    {/* Savings Progress */}
                    <section className="space-y-6">
                        <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t('common.savings_progress')}</h2>
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-6">
                            <ProgressItem label="Macbook M3 Max" percent={45} color="bg-blue-500" />
                            <ProgressItem label="Travel Japan" percent={80} color="bg-emerald-500" />
                            <ProgressItem label="Emergency Fund" percent={20} color="bg-rose-500" />
                        </div>
                    </section>

                    {/* Budget Alerts */}
                    <section className="space-y-6">
                        <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t('common.budget_alerts')}</h2>
                        <div className="bg-linear-to-br from-slate-900 to-slate-800 p-8 rounded-xl flex flex-col items-center justify-center min-h-[200px] text-white relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl group-hover:bg-blue-500/30 transition-all"></div>
                            <FiBell className="w-12 h-12 mb-4 text-blue-400 animate-bounce" />
                            <p className="font-normal text-center">{t('dashboard.no_new_notifications')}</p>
                            <p className="text-[10px] text-slate-400 mt-2 uppercase tracking-widest">{t('dashboard.encouragement')}</p>
                        </div>
                    </section>
                </div>
            </div>

            {/* Smart Suggestions */}
            {suggestions.length > 0 && (
                <section className="space-y-6">
                    <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">💡 {t('dashboard.smart_tips') || 'Smart Tips'}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {suggestions.map((tip, index) => (
                            <div key={index} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-100 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-none hover:border-blue-500/30 transition-all group">
                                <div className="flex items-start space-x-4">
                                    <div className="text-3xl shrink-0 group-hover:scale-110 transition-transform">{tip.icon}</div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{tip.message}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

const SummaryCard = ({ title, amount, icon: Icon, color, trend }) => {
    const { i18n } = useTranslation();
    return (
        <div className="relative group overflow-hidden bg-white dark:bg-slate-900 p-5 sm:p-8 rounded-xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none hover:border-blue-500/30 transition-all cursor-default">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-linear-to-br opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity"></div>
            <div className="relative z-10 flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                    <div className={`p-4 rounded-xl bg-linear-to-br ${color} text-white shadow-lg shadow-current/20 group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-medium uppercase text-slate-400 tracking-widest">{trend}</span>
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-400 uppercase tracking-widest mb-1">{title}</p>
                    <h4 className="text-xl sm:text-3xl font-semibold text-slate-800 dark:text-white flex items-baseline gap-1">
                        {formatCurrency(amount, i18n.language)}
                    </h4>
                </div>
            </div>
        </div>
    );
};

const ProgressItem = ({ label, percent, color }) => (
    <div className="space-y-3">
        <div className="flex justify-between items-end">
            <span className="text-sm font-normal text-slate-700 dark:text-slate-300">{label}</span>
            <span className="text-xs font-medium text-slate-400">{percent}%</span>
        </div>
        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
                className={`h-full ${color} rounded-full transition-all duration-1000 ease-out`}
                style={{ width: `${percent}%` }}
            ></div>
        </div>
    </div>
);

export default Dashboard;
