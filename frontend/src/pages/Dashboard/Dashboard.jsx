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
    const { t } = useTranslation();
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [summaryRes, periodsRes] = await Promise.all([
                    api.get('/statistics/summary'),
                    api.get('/statistics/by-period?limit=6')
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
                tension: 0,
            },
            {
                label: t('common.expense'),
                data: summary?.period_data?.expense || [0, 0, 0, 0],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                fill: true,
                tension: 0,
            }
        ]
    };

    if (loading) return <div className="flex items-center justify-center h-full sm:h-96"><div className="spinner"></div></div>;

    return (
        <div className="space-y-10 animate-fadeIn p-2 sm:p-4">
            {/* Overview Section */}
            <section className="space-y-6">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white">{t('common.summary')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <SummaryCard
                        title={t('common.total_income')}
                        amount={summary?.total_income || 0}
                        bgColor="bg-emerald-accent"
                        textColor="text-slate-800"
                    />
                    <SummaryCard
                        title={t('common.total_expense')}
                        amount={summary?.total_expense || 0}
                        bgColor="bg-rose-accent"
                        textColor="text-slate-800"
                    />
                    <SummaryCard
                        title={t('common.total_balance')}
                        amount={summary?.balance || 0}
                        bgColor="bg-indigo-accent"
                        textColor="text-slate-800"
                    />
                </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Savings Progress */}
                <section className="space-y-6">
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white">{t('common.savings_progress')}</h2>
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-6">
                        <ProgressItem label={`${t('dashboard.achievement_rate')} 16.67%`} percent={16.67} />
                        <ProgressItem label={`${t('dashboard.achievement_rate')} 50%`} percent={50} />
                        <div className="space-y-2">
                            <p className="text-slate-400 text-sm font-bold">{t('dashboard.self_con_saving')}</p>
                            <ProgressItem label={`${t('dashboard.achievement_rate')} 28.57%`} percent={28.57} />
                        </div>
                    </div>
                </section>

                {/* Budget Alerts */}
                <section className="space-y-6">
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white">{t('common.budget_alerts')}</h2>
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center min-h-[200px] text-slate-400">
                        <FiBell className="w-12 h-12 mb-4 opacity-20" />
                        <p className="font-bold">{t('dashboard.no_new_notifications')}</p>
                    </div>
                </section>
            </div>

            {/* Income/Expense Graph */}
            <section className="space-y-6">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white">{t('common.recent_graph')}</h2>
                <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                    <div className="h-80 w-full">
                        <Line
                            data={lineData}
                            options={{
                                maintainAspectRatio: false,
                                plugins: { legend: { display: true, position: 'bottom', align: 'end', labels: { boxWidth: 20, font: { weight: 'bold' } } } },
                                scales: {
                                    y: { grid: { borderDash: [5, 5] }, ticks: { callback: (val) => '¥' + val.toLocaleString() } },
                                    x: { grid: { display: false } }
                                }
                            }}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
};

const SummaryCard = ({ title, amount, bgColor, textColor }) => (
    <div className={`${bgColor} p-6 rounded-2xl flex items-center justify-between`}>
        <span className={`text-lg font-bold ${textColor}`}>{title}</span>
        <span className={`text-2xl font-black ${textColor}`}>
            ¥{new Intl.NumberFormat('ja-JP').format(amount)}
        </span>
    </div>
);

const ProgressItem = ({ label, percent }) => (
    <div className="space-y-2">
        <div className="h-10 w-full bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden relative">
            <div
                className="h-full bg-blue-400 transition-all duration-1000"
                style={{ width: `${percent}%` }}
            ></div>
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-white drop-shadow-sm">
                {label}
            </span>
        </div>
    </div>
);

export default Dashboard;
