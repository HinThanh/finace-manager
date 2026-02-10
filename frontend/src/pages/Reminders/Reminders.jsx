import React, { useState, useEffect } from 'react';
import { FiPlus, FiClock, FiCheckCircle, FiBell } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { formatCurrency } from '../../utils/format';

const Reminders = () => {
    const { t, i18n } = useTranslation();
    const [reminders, setReminders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReminders();
    }, []);

    const fetchReminders = async () => {
        try {
            const response = await api.get('/reminders');
            setReminders(response.data.data);
        } catch (error) {
            toast.error(t('reminders.error_loading'));
        } finally {
            setLoading(false);
        }
    };

    const markAsComplete = async (id) => {
        try {
            await api.post(`/reminders/${id}/complete`);
            toast.success(t('reminders.mark_success'));
            fetchReminders();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    if (loading) return <div className="flex items-center justify-center h-96"><div className="spinner"></div></div>;

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">{t('reminders.title')}</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{t('reminders.subtitle')}</p>
                </div>
                <button className="flex items-center justify-center space-x-2 px-6 py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all">
                    <FiPlus className="w-5 h-5" />
                    <span>{t('reminders.add_new')}</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reminders.map((reminder) => {
                    const isOverdue = new Date(reminder.next_reminder_date) < new Date() && reminder.is_active;

                    return (
                        <div key={reminder.id} className="bg-white dark:bg-slate-900 p-8 rounded-xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 border-none!">
                            <div className="flex items-center justify-between mb-8">
                                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl shadow-lg ${!reminder.is_active ? 'bg-emerald-100 text-emerald-600' : isOverdue ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                                    {!reminder.is_active ? <FiCheckCircle /> : <FiClock />}
                                </div>
                                {isOverdue && reminder.is_active && (
                                    <span className="px-3 py-1 bg-rose-50 text-rose-500 rounded-full text-[10px] font-semibold uppercase tracking-wider">{t('reminders.overdue')}</span>
                                )}
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-xl font-semibold text-slate-950 dark:text-white mb-1">{reminder.title}</h3>
                                    <p className="text-2xl font-semibold text-primary tracking-tight">{formatCurrency(reminder.amount, i18n.language)}</p>
                                </div>

                                <div className="flex items-center space-x-3 text-slate-500 font-medium text-sm bg-white dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                                    <FiBell className="text-primary" />
                                    <span>{t('reminders.deadline')}: {new Date(reminder.next_reminder_date).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : i18n.language === 'ja' ? 'ja-JP' : 'en-US')}</span>
                                </div>

                                {reminder.is_active && (
                                    <button
                                        onClick={() => markAsComplete(reminder.id)}
                                        className="w-full py-4 bg-slate-900 dark:bg-slate-800 text-white font-semibold rounded-xl hover:bg-primary transition-all shadow-lg hover:shadow-primary/30"
                                    >
                                        {t('reminders.mark_paid')}
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Reminders;
