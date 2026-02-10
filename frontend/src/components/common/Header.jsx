import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiBell, FiUser, FiSearch, FiMenu, FiMoon, FiSun, FiChevronDown, FiGlobe } from 'react-icons/fi';

const Header = ({ onMenuClick }) => {
    const { user } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const { t, i18n } = useTranslation();
    const location = useLocation();
    const [langOpen, setLangOpen] = useState(false);

    const languages = [
        { code: 'ja', name: '日本語', flag: '🇯🇵' },
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' }
    ];

    const changeLanguage = (code) => {
        i18n.changeLanguage(code);
        setLangOpen(false);
    };

    // Map routes to titles as seen in screenshots
    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/') return `${t('common.dashboard')} - ${t('common.summary')}`;
        if (path === '/transactions') return `${t('common.transactions')} - ${t('common.summary')}`;
        // if (path === '/reports') return '収支報告書 - 取引管理';
        return 'Money Manager';
    };

    const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

    return (
        <header className="h-24 bg-emerald-50/10 dark:bg-slate-900/90 border-b border-slate-100 dark:border-slate-800 sticky top-0 z-30 px-8 flex items-center justify-between transition-colors duration-300">
            <div className="flex items-center space-x-6">
                <button
                    onClick={onMenuClick}
                    className="p-2 text-slate-800 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                    <FiMenu className="w-8 h-8" />
                </button>
                <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                    {getPageTitle()}
                </h1>
            </div>

            <div className="flex items-center space-x-6">
                {/* Language Switcher */}
                <div className="relative">
                    <button
                        onClick={() => setLangOpen(!langOpen)}
                        className="flex items-center space-x-2 p-2 text-slate-500 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-colors"
                    >
                        <FiGlobe className="w-6 h-6" />
                        <span className="text-xs font-black uppercase">{currentLang.code}</span>
                    </button>

                    {langOpen && (
                        <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl z-50 py-2 animate-fadeIn">
                            {languages.map((lang) => (
                                <button
                                    key={lang.code}
                                    onClick={() => changeLanguage(lang.code)}
                                    className={`w-full flex items-center space-x-3 px-4 py-2 text-sm font-bold transition-all ${i18n.language === lang.code
                                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                        }`}
                                >
                                    <span>{lang.flag}</span>
                                    <span>{lang.name}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <button
                    onClick={toggleTheme}
                    className="p-2 text-slate-500 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                    {isDark ? <FiSun className="w-6 h-6" /> : <FiMoon className="w-6 h-6" />}
                </button>

                <button className="p-2 text-slate-500 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-colors relative">
                    <FiBell className="w-6 h-6" />
                </button>

                <Link to="/profile" className="flex items-center space-x-3 pl-4 border-l border-slate-100 dark:border-slate-800 hover:opacity-80 transition-opacity">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <FiUser className="text-slate-400 w-6 h-6" />
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-slate-800 dark:text-white">{user?.name || 'Admin'}</span>
                        <FiChevronDown className="text-slate-400 group-hover:text-primary transition-colors" />
                    </div>
                </Link>
            </div>
        </header>
    );
};

export default Header;
