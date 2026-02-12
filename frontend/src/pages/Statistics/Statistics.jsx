import React, { useState, useEffect } from 'react';
import {
    FiArrowUpRight,
    FiArrowDownLeft,
    FiPieChart,
    FiBarChart2,
    FiCalendar,
    FiDownload,
    FiFilter
} from 'react-icons/fi';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    PointElement,
    LineElement,
    Filler
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatCurrency } from '../../utils/format';

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    PointElement,
    LineElement,
    Filler
);

const Statistics = () => {
    const { isDark } = useTheme();
    const { t, i18n } = useTranslation();
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState(null);
    const [periodData, setPeriodData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [type, setType] = useState('expense');
    const [period, setPeriod] = useState('month');
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());

    useEffect(() => {
        fetchData();
    }, [month, year, type, period]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [summaryRes, periodRes, categoryRes] = await Promise.all([
                api.get('/statistics/summary', { params: { period: 'month', month, year } }),
                api.get('/statistics/by-period', { params: { group_by: period, limit: period === 'day' ? 31 : period === 'week' ? 12 : period === 'year' ? 5 : 12 } }),
                api.get('/statistics/by-category', { params: { type, period: 'month', month, year } })
            ]);

            setSummary(summaryRes.data.data);
            setPeriodData(periodRes.data.data.periods);
            setCategoryData(categoryRes.data.data.categories);
        } catch (error) {
            console.error('Error fetching statistics:', error);
            toast.error(t('statistics.error_loading'));
        } finally {
            setLoading(false);
        }
    };

    const barData = {
        labels: periodData.map(p => p.period),
        datasets: [
            {
                label: t('common.income'),
                data: periodData.map(p => p.income),
                backgroundColor: '#10b981',
                borderRadius: 8,
            },
            {
                label: t('common.expense'),
                data: periodData.map(p => p.expense),
                backgroundColor: '#ef4444',
                borderRadius: 8,
            }
        ]
    };

    const pieData = {
        labels: categoryData.map(c => c.category.name),
        datasets: [
            {
                data: categoryData.map(c => c.total),
                backgroundColor: categoryData.map(c => c.category.color || '#6366f1'),
                borderWidth: 0,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    color: isDark ? '#f8fafc' : '#1e293b',
                    font: { weight: 'normal' }
                }
            }
        }
    };

    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const years = [2024, 2025, 2026];

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header & Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="text-xl sm:text-3xl font-semibold text-slate-800 dark:text-white flex items-center gap-3">
                    <FiPieChart className="text-blue-500" />
                    {t('common.reports')}
                </h1>

                <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
                    <div className="flex items-center bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-1">
                        <select
                            value={month}
                            onChange={(e) => setMonth(parseInt(e.target.value))}
                            className="bg-transparent border-none text-sm font-medium px-3 py-2 focus:ring-0 text-slate-700 dark:text-slate-300"
                        >
                            {months.map(m => <option key={m} value={m}>{t('statistics.month_label', { month: m })}</option>)}
                        </select>
                        <select
                            value={year}
                            onChange={(e) => setYear(parseInt(e.target.value))}
                            className="bg-transparent border-none text-sm font-medium px-3 py-2 focus:ring-0 text-slate-700 dark:text-slate-300 border-l border-slate-100 dark:border-slate-800"
                        >
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                    <button className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-500 hover:text-blue-500 transition-colors">
                        <FiDownload />
                    </button>
                </div>
            </div>

            {/* Period Switcher */}
            <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400 mr-1">{t('statistics.view_by')}:</span>
                {['day', 'week', 'month', 'year'].map(p => (
                    <button
                        key={p}
                        onClick={() => setPeriod(p)}
                        className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${period === p ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-primary/30'}`}
                    >
                        {t(`statistics.period_${p}`)}
                    </button>
                ))}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <StatCard
                    title={t('common.total_income')}
                    amount={summary?.total_income || 0}
                    icon={FiArrowUpRight}
                    color="text-emerald-500"
                    bgColor="bg-emerald-50 dark:bg-emerald-900/10"
                />
                <StatCard
                    title={t('common.total_expense')}
                    amount={summary?.total_expense || 0}
                    icon={FiArrowDownLeft}
                    color="text-rose-500"
                    bgColor="bg-rose-50 dark:bg-rose-900/10"
                />
                <StatCard
                    title={t('common.balance')}
                    amount={summary?.net_balance || 0}
                    icon={FiBarChart2}
                    color="text-blue-500"
                    bgColor="bg-blue-50 dark:bg-blue-900/10"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
                {/* Monthly Trend Bar Chart */}
                <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-xl border border-slate-100 dark:border-slate-800 space-y-4 sm:space-y-6">
                    <h3 className="text-xl font-semibold text-slate-800 dark:text-white uppercase tracking-wider">{t(`statistics.trend_${period}`)}</h3>
                    <div className="h-64 sm:h-80">
                        <Bar
                            data={barData}
                            options={{
                                ...chartOptions,
                                maintainAspectRatio: false,
                                scales: {
                                    y: { grid: { color: isDark ? '#1e293b' : '#f1f5f9' }, ticks: { color: isDark ? '#94a3b8' : '#64748b' } },
                                    x: { grid: { display: false }, ticks: { color: isDark ? '#94a3b8' : '#64748b' } }
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Category Pie Chart */}
                <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-xl border border-slate-100 dark:border-slate-800 space-y-4 sm:space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold text-slate-800 dark:text-white uppercase tracking-wider">{t('statistics.category_share')}</h3>
                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                            <button
                                onClick={() => setType('expense')}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${type === 'expense' ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600' : 'text-slate-500'}`}
                            >
                                {t('common.expense')}
                            </button>
                            <button
                                onClick={() => setType('income')}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${type === 'income' ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-600' : 'text-slate-500'}`}
                            >
                                {t('common.income')}
                            </button>
                        </div>
                    </div>
                    <div className="h-64 sm:h-80 flex items-center justify-center">
                        {categoryData.length > 0 ? (
                            <Pie data={pieData} options={chartOptions} />
                        ) : (
                            <p className="text-slate-400 font-medium">{t('common.no_data')}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Top Categories List */}
            <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-lg sm:text-xl font-semibold text-slate-800 dark:text-white uppercase tracking-wider mb-4 sm:mb-6">{t('statistics.top_categories')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 sm:gap-x-12 gap-y-4 sm:gap-y-6">
                    {categoryData.slice(0, 6).map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform"
                                    style={{ backgroundColor: `${item.category.color}20`, color: item.category.color }}
                                >
                                    {item.category.icon}
                                </div>
                                <div>
                                    <p className="font-medium text-slate-800 dark:text-white">{item.category.name}</p>
                                    <div className="w-32 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-1 overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all duration-1000"
                                            style={{ backgroundColor: item.category.color, width: `${item.percent}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-medium text-slate-800 dark:text-white">
                                    {formatCurrency(item.total, i18n.language)}
                                </p>
                                <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">{item.percent}%</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, amount, icon: Icon, color, bgColor }) => {
    const { i18n } = useTranslation();
    return (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-xl border border-slate-100 dark:border-slate-800 group hover:border-blue-500/30 transition-all">
            <div className="flex items-start justify-between">
                <div className="space-y-1">
                    <p className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">{title}</p>
                    <h4 className="text-2xl font-semibold text-slate-800 dark:text-white">
                        {formatCurrency(amount, i18n.language)}
                    </h4>
                </div>
                <div className={`${bgColor} p-3 rounded-xl group-hover:rotate-12 transition-transform`}>
                    <Icon className={`w-6 h-6 ${color}`} />
                </div>
            </div>
        </div>
    );
};

export default Statistics;
