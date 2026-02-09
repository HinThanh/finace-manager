import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import {
    FiHome,
    FiRepeat,
    FiCreditCard,
    FiPieChart,
    FiTarget,
    FiTrendingDown,
    FiClock,
    FiLogOut,
    FiTag,
    FiX,
    FiDollarSign
} from 'react-icons/fi';

const Sidebar = ({ isOpen, onClose }) => {
    const { logout } = useAuth();
    const { t } = useTranslation();

    const sections = [
        {
            title: '',
            items: [
                { title: t('common.dashboard'), path: '/', icon: FiHome, color: 'text-orange-500' },
            ]
        },
        {
            title: t('sidebar.assets_management'),
            items: [
                { title: t('common.transactions'), path: '/transactions', icon: FiRepeat, color: 'text-blue-500' },
                { title: t('common.wallets'), path: '/wallets', icon: FiCreditCard, color: 'text-emerald-500' },
            ]
        },
        {
            title: t('sidebar.analysis_planning'),
            items: [
                { title: t('common.reports'), path: '/reports', icon: FiPieChart, color: 'text-purple-500' },
                { title: t('sidebar.financial_plan'), path: '/plan', icon: FiTarget, color: 'text-yellow-500' },
                { title: t('sidebar.cash_flow_mgmt'), path: '/dashboard-alt', icon: FiTrendingDown, color: 'text-rose-500' },
            ]
        },
        {
            title: t('sidebar.tools'),
            items: [
                { title: t('common.categories'), path: '/categories', icon: FiTag, color: 'text-emerald-500' },
                { title: t('common.budgets'), path: '/budgets', icon: FiTarget, color: 'text-pink-500' },
                { title: t('common.reminders'), path: '/reminders', icon: FiClock, color: 'text-blue-400' },
            ]
        }
    ];

    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden transition-opacity"
                    onClick={onClose}
                ></div>
            )}

            <aside className={`fixed inset-y-0 left-0 w-72 sidebar-bg dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 z-50 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
                <div className="h-28 flex items-center px-8">
                    <Link to="/" className="flex items-center space-x-3 group">
                        <div className="w-12 h-12 rounded-2xl bg-yellow-400 flex items-center justify-center group-hover:rotate-12 transition-transform">
                            <FiDollarSign className="text-white w-7 h-7" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-lg font-black text-slate-800 dark:text-white leading-tight uppercase tracking-wider">{t('sidebar.app_name')}</span>
                            <span className="text-lg font-black text-slate-800 dark:text-white leading-tight uppercase tracking-wider">{t('sidebar.app_subtitle')}</span>
                        </div>
                    </Link>
                    <button onClick={onClose} className="ml-auto p-2 lg:hidden text-slate-500 hover:bg-white dark:hover:bg-slate-800 rounded-lg">
                        <FiX className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex flex-col h-[calc(100vh-112px)] overflow-y-auto py-4 px-4 scrollbar-hide">
                    <nav className="space-y-8">
                        {sections.map((section, sIdx) => (
                            <div key={sIdx} className="space-y-3">
                                {section.title && (
                                    <p className="px-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">{section.title}</p>
                                )}
                                <div className="space-y-1">
                                    {section.items.map((item) => (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            onClick={onClose}
                                            className={({ isActive }) => `
                                                flex items-center space-x-3 px-4 py-3 rounded-xl font-bold transition-all duration-200 group text-sm
                                                ${isActive
                                                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20'
                                                    : 'text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'}
                                            `}
                                        >
                                            <item.icon className={`w-5 h-5 ${item.color}`} />
                                            <span>{item.title}</span>
                                        </NavLink>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </nav>

                    <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800">
                        <button
                            onClick={logout}
                            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold text-slate-500 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/10 transition-all group text-sm"
                        >
                            <FiLogOut className="w-5 h-5" />
                            <span>{t('common.logout')}</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
