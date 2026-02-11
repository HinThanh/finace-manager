import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiEdit3, FiX, FiBell } from 'react-icons/fi';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const REMINDER_HOUR = 20; // 8 PM
const CHECK_INTERVAL = 60 * 1000; // Check every 1 minute

const DailyReminder = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [show, setShow] = useState(false);
    const [dismissed, setDismissed] = useState(false);

    const getTodayKey = () => {
        const d = new Date();
        return `daily_reminder_${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    };

    const checkReminder = useCallback(async () => {
        if (!user || dismissed) return;

        const now = new Date();
        const currentHour = now.getHours();

        // Only check if it's 8 PM or later
        if (currentHour < REMINDER_HOUR) {
            setShow(false);
            return;
        }

        // Check if already dismissed today
        const todayKey = getTodayKey();
        if (localStorage.getItem(todayKey) === 'dismissed') {
            return;
        }

        try {
            const today = now.toISOString().split('T')[0];
            const res = await api.get('/transactions', {
                params: { start_date: today, end_date: today }
            });

            const transactions = res.data?.data || [];
            if (transactions.length === 0) {
                setShow(true);
            } else {
                setShow(false);
            }
        } catch (error) {
            // Silently fail - don't bother user with errors for a reminder
            console.error('Daily reminder check failed:', error);
        }
    }, [user, dismissed]);

    useEffect(() => {
        // Initial check
        checkReminder();

        // Set up periodic checking
        const interval = setInterval(checkReminder, CHECK_INTERVAL);

        return () => clearInterval(interval);
    }, [checkReminder]);

    const handleDismiss = () => {
        setShow(false);
        setDismissed(true);
        localStorage.setItem(getTodayKey(), 'dismissed');
    };

    const handleAddTransaction = () => {
        handleDismiss();
        navigate('/transactions');
    };

    if (!show) return null;

    return (
        <div className="fixed bottom-6 right-6 z-50 animate-fadeIn max-w-sm">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-amber-200 dark:border-amber-800 overflow-hidden">
                {/* Glowing top accent */}
                <div className="h-1 bg-linear-to-r from-amber-400 via-orange-500 to-amber-400 animate-pulse"></div>

                <div className="p-5">
                    <div className="flex items-start gap-4">
                        {/* Bell icon with animation */}
                        <div className="shrink-0 w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center relative">
                            <FiBell className="w-6 h-6 text-amber-500 animate-bounce" />
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></span>
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                        </div>

                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-slate-800 dark:text-white text-sm">
                                {t('daily_reminder.title')}
                            </h4>
                            <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 leading-relaxed">
                                {t('daily_reminder.message')}
                            </p>
                        </div>

                        {/* Close button */}
                        <button
                            onClick={handleDismiss}
                            className="shrink-0 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            <FiX className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-3 mt-4">
                        <button
                            onClick={handleDismiss}
                            className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            {t('daily_reminder.dismiss')}
                        </button>
                        <button
                            onClick={handleAddTransaction}
                            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-primary hover:bg-primary-dark rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all flex items-center justify-center gap-2"
                        >
                            <FiEdit3 className="w-4 h-4" />
                            {t('daily_reminder.add_now')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DailyReminder;
