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
                { title: t('common.reports'), path: '/statistics', icon: FiPieChart, color: 'text-purple-500' },
                { title: t('common.budgets'), path: '/budgets', icon: FiTarget, color: 'text-pink-500' },
            ]
        },
        {
            title: t('sidebar.tools'),
            items: [
                { title: t('common.categories'), path: '/categories', icon: FiTag, color: 'text-emerald-500' },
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
                <div className="px-6 mb-10">
                    <Link to="/" className="flex items-center space-x-3 transition-transform">
                        <div className="w-12 h-12 bg-linear-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
                            <FiPieChart className="text-white text-2xl" />
                        </div>
                        <div>
                            <span className="text-lg font-semibold tracking-tight text-slate-800 dark:text-white">Antigravity</span>
                            <p className="text-[10px] uppercase font-medium tracking-widest text-slate-400">Personal Finance</p>
                        </div>
                    </Link>
                </div>
                <button onClick={onClose} className="absolute top-6 right-4 p-2 lg:hidden text-slate-500 hover:bg-white dark:hover:bg-slate-800 rounded-lg">
                    <FiX className="w-6 h-6" />
                </button>

                <div className="flex flex-col h-[calc(100vh-112px)] overflow-y-auto py-4 px-4 scrollbar-hide">
                    <nav className="space-y-8">
                        {sections.map((section, sIdx) => (
                            <div key={sIdx} className="space-y-3">
                                {section.title && (
                                    <p className="px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-widest">{section.title}</p>
                                )}
                                <div className="space-y-1">
                                    {section.items.map((item) => (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            onClick={onClose}
                                            className={({ isActive }) => `flex items-center space-x-3 px-4 py-4 rounded-2xl transition-all duration-300 group ${isActive
                                                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 shadow-sm'
                                                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-white'
                                                }`}
                                        >
                                            {({ isActive }) => (
                                                <>
                                                    <div className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-white dark:bg-slate-800 shadow-sm' : 'bg-transparent'}`}>
                                                        <item.icon className="text-xl" />
                                                    </div>
                                                    <span className={`text-sm tracking-wide ${isActive ? 'font-semibold' : 'font-medium'}`}>
                                                        {item.title}
                                                    </span>
                                                </>
                                            )}
                                        </NavLink>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </nav>

                    <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800">
                        <button
                            onClick={logout}
                            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-slate-500 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/10 transition-all group text-sm"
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
