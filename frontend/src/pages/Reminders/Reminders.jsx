import React, { useState, useEffect } from 'react';
import { FiPlus, FiClock, FiCheckCircle, FiBell, FiEdit2, FiTrash2, FiX, FiRepeat } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { formatCurrency } from '../../utils/format';

const emptyForm = {
    title: '',
    amount: '',
    category_id: '',
    wallet_id: '',
    type: 'expense',
    recurrence: 'monthly',
    next_reminder_date: new Date().toISOString().split('T')[0],
};

const Reminders = () => {
    const { t, i18n } = useTranslation();
    const [reminders, setReminders] = useState([]);
    const [categories, setCategories] = useState([]);
    const [wallets, setWallets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingReminder, setEditingReminder] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [remRes, catRes, walRes] = await Promise.all([
                api.get('/reminders'),
                api.get('/categories'),
                api.get('/wallets'),
            ]);
            setReminders(remRes.data.data);
            setCategories(catRes.data.data);
            setWallets(walRes.data.data);
        } catch (error) {
            toast.error(t('reminders.error_loading'));
        } finally {
            setLoading(false);
        }
    };

    const openAdd = () => {
        setEditingReminder(null);
        setForm(emptyForm);
        setShowModal(true);
    };

    const openEdit = (reminder) => {
        setEditingReminder(reminder);
        setForm({
            title: reminder.title || '',
            amount: reminder.amount || '',
            category_id: reminder.category_id || '',
            wallet_id: reminder.wallet_id || '',
            type: reminder.type || 'expense',
            recurrence: reminder.recurrence || 'monthly',
            next_reminder_date: reminder.next_reminder_date?.split('T')[0] || '',
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                amount: form.amount ? parseFloat(form.amount) : null,
                category_id: form.category_id || null,
                wallet_id: form.wallet_id || null,
            };

            if (editingReminder) {
                await api.put(`/reminders/${editingReminder.id}`, payload);
                toast.success(t('reminders.updated') || t('common.success'));
            } else {
                await api.post('/reminders', payload);
                toast.success(t('reminders.created') || t('common.success'));
            }
            setShowModal(false);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/reminders/${id}`);
            toast.success(t('reminders.deleted') || t('common.success'));
            setDeleteConfirm(null);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const markAsComplete = async (id) => {
        try {
            await api.post(`/reminders/${id}/complete`);
            toast.success(t('reminders.mark_success'));
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const recurrenceOptions = [
        { value: 'once', label: t('reminders.once') || 'Một lần' },
        { value: 'daily', label: t('reminders.daily') || 'Hằng ngày' },
        { value: 'weekly', label: t('reminders.weekly') || 'Hằng tuần' },
        { value: 'monthly', label: t('reminders.monthly') || 'Hằng tháng' },
        { value: 'yearly', label: t('reminders.yearly') || 'Hằng năm' },
    ];

    const getRecurrenceLabel = (value) => {
        return recurrenceOptions.find(o => o.value === value)?.label || value;
    };

    if (loading) return <div className="flex items-center justify-center h-96"><div className="spinner"></div></div>;

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">{t('reminders.title')}</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{t('reminders.subtitle')}</p>
                </div>
                <button
                    onClick={openAdd}
                    className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 sm:py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all text-sm"
                >
                    <FiPlus className="w-5 h-5" />
                    <span>{t('reminders.add_new')}</span>
                </button>
            </div>

            {reminders.length === 0 ? (
                <div className="text-center py-20">
                    <FiBell className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-500 dark:text-slate-400 text-lg">{t('reminders.no_reminders') || 'Chưa có nhắc nhở nào'}</p>
                    <button onClick={openAdd} className="mt-4 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-colors">
                        {t('reminders.add_new')}
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {reminders.map((reminder) => {
                        const isOverdue = new Date(reminder.next_reminder_date) < new Date() && reminder.is_active;

                        return (
                            <div key={reminder.id} className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 group">
                                <div className="flex items-center justify-between mb-6">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-lg ${!reminder.is_active ? 'bg-emerald-100 text-emerald-600' : isOverdue ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                                        {!reminder.is_active ? <FiCheckCircle /> : <FiClock />}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {isOverdue && reminder.is_active && (
                                            <span className="px-3 py-1 bg-rose-50 text-rose-500 rounded-full text-[10px] font-semibold uppercase tracking-wider">{t('reminders.overdue')}</span>
                                        )}
                                        <button onClick={() => openEdit(reminder)} className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors sm:opacity-0 sm:group-hover:opacity-100">
                                            <FiEdit2 className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => setDeleteConfirm(reminder.id)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors sm:opacity-0 sm:group-hover:opacity-100">
                                            <FiTrash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-slate-950 dark:text-white mb-1">{reminder.title}</h3>
                                        {reminder.amount > 0 && (
                                            <p className="text-xl font-semibold text-primary tracking-tight">{formatCurrency(reminder.amount, i18n.language)}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2 text-xs">
                                        <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg flex items-center space-x-1">
                                            <FiRepeat className="w-3 h-3" />
                                            <span>{getRecurrenceLabel(reminder.recurrence)}</span>
                                        </span>
                                        {reminder.category && (
                                            <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg">
                                                {reminder.category.icon} {reminder.category.name}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center space-x-3 text-slate-500 font-medium text-sm bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
                                        <FiBell className="text-primary shrink-0" />
                                        <span>{t('reminders.deadline')}: {new Date(reminder.next_reminder_date).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : i18n.language === 'ja' ? 'ja-JP' : 'en-US')}</span>
                                    </div>

                                    {reminder.is_active && (
                                        <button
                                            onClick={() => markAsComplete(reminder.id)}
                                            className="w-full py-3 bg-slate-900 dark:bg-slate-800 text-white font-semibold rounded-xl hover:bg-primary transition-all shadow-lg hover:shadow-primary/30"
                                        >
                                            {t('reminders.mark_paid')}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md p-5 sm:p-8 rounded-xl shadow-2xl animate-slideUp overflow-y-auto max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold text-slate-950 dark:text-white">
                                {editingReminder ? (t('reminders.edit') || 'Sửa nhắc nhở') : t('reminders.add_new')}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                                <FiX className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Title */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    {t('reminders.label_title') || 'Tiêu đề'} *
                                </label>
                                <input
                                    type="text"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    required
                                    placeholder={t('reminders.placeholder_title') || 'VD: Tiền điện, Tiền internet...'}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                />
                            </div>

                            {/* Amount */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    {t('reminders.label_amount') || 'Số tiền'}
                                </label>
                                <input
                                    type="number"
                                    value={form.amount}
                                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                    placeholder="0"
                                    min="0"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                />
                            </div>

                            {/* Type */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    {t('common.type') || 'Loại'}
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, type: 'expense' })}
                                        className={`py-3 rounded-xl font-medium transition-all ${form.type === 'expense' ? 'bg-rose-500 text-white shadow-lg shadow-rose-200' : 'bg-slate-50 dark:bg-slate-800 text-slate-500'}`}
                                    >
                                        {t('common.expense') || 'Chi tiêu'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, type: 'income' })}
                                        className={`py-3 rounded-xl font-medium transition-all ${form.type === 'income' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-slate-50 dark:bg-slate-800 text-slate-500'}`}
                                    >
                                        {t('common.income') || 'Thu nhập'}
                                    </button>
                                </div>
                            </div>

                            {/* Category */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    {t('common.category') || 'Danh mục'}
                                </label>
                                <select
                                    value={form.category_id}
                                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                >
                                    <option value="">{t('reminders.select_category') || '-- Chọn danh mục --'}</option>
                                    {categories.filter(c => c.type === form.type).map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Wallet */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    {t('common.wallet') || 'Ví'}
                                </label>
                                <select
                                    value={form.wallet_id}
                                    onChange={(e) => setForm({ ...form, wallet_id: e.target.value })}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                >
                                    <option value="">{t('reminders.select_wallet') || '-- Chọn ví --'}</option>
                                    {wallets.map(w => (
                                        <option key={w.id} value={w.id}>{w.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Recurrence */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    {t('reminders.label_recurrence') || 'Lặp lại'}
                                </label>
                                <select
                                    value={form.recurrence}
                                    onChange={(e) => setForm({ ...form, recurrence: e.target.value })}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                >
                                    {recurrenceOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Next Reminder Date */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    {t('reminders.label_date') || 'Ngày nhắc'} *
                                </label>
                                <input
                                    type="date"
                                    value={form.next_reminder_date}
                                    onChange={(e) => setForm({ ...form, next_reminder_date: e.target.value })}
                                    required
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex space-x-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                                >
                                    {t('common.cancel') || 'Hủy'}
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all disabled:opacity-50"
                                >
                                    {saving ? '...' : (editingReminder ? (t('common.save') || 'Lưu') : t('reminders.add_new'))}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
                    <div className="bg-white dark:bg-slate-900 w-full max-w-sm p-8 rounded-xl shadow-2xl animate-slideUp" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold text-slate-950 dark:text-white mb-2">{t('common.confirm_delete') || 'Xác nhận xóa'}</h3>
                        <p className="text-slate-500 dark:text-slate-400 mb-6">{t('reminders.delete_confirm') || 'Bạn có chắc muốn xóa nhắc nhở này?'}</p>
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium rounded-xl transition-all"
                            >
                                {t('common.cancel') || 'Hủy'}
                            </button>
                            <button
                                onClick={() => handleDelete(deleteConfirm)}
                                className="flex-1 py-3 bg-rose-500 text-white font-medium rounded-xl shadow-lg shadow-rose-500/30 transition-all"
                            >
                                {t('common.delete') || 'Xóa'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reminders;
