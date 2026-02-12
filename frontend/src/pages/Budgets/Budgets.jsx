import React, { useState, useEffect } from 'react';
import { FiPlus, FiTarget, FiAlertCircle, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { formatCurrency } from '../../utils/format';

const Budgets = () => {
    const { t, i18n } = useTranslation();
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [newBudget, setNewBudget] = useState({
        category_id: '',
        amount: '',
        period: 'monthly',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        notify_at_percent: 80
    });
    const [editingBudget, setEditingBudget] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [budgetRes, catRes] = await Promise.all([
                api.get('/budgets'),
                api.get('/categories')
            ]);
            setBudgets(budgetRes.data.data);
            setCategories(catRes.data.data);
        } catch (error) {
            toast.error(t('budgets.error_loading') || 'Không thể tải danh sách ngân sách');
        } finally {
            setLoading(false);
        }
    };

    const handleAddBudget = async (e) => {
        e.preventDefault();
        try {
            await api.post('/budgets', newBudget);
            toast.success(t('budgets.add_success'));
            setIsAddModalOpen(false);
            setNewBudget({
                category_id: '',
                amount: '',
                period: 'monthly',
                start_date: new Date().toISOString().split('T')[0],
                end_date: '',
                notify_at_percent: 80
            });
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const handleUpdateBudget = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/budgets/${editingBudget.id}`, editingBudget);
            toast.success(t('budgets.update_success'));
            setIsEditModalOpen(false);
            setEditingBudget(null);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('budgets.confirm_delete'))) return;
        try {
            await api.delete(`/budgets/${id}`);
            toast.success(t('budgets.delete_success'));
            fetchData();
        } catch (error) {
            toast.error(t('common.error_occurred'));
        }
    };

    if (loading && budgets.length === 0) return <div className="flex items-center justify-center h-96"><div className="spinner"></div></div>;

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">{t('budgets.title')}</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{t('budgets.subtitle')}</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 sm:py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all text-sm"
                >
                    <FiPlus className="w-5 h-5" />
                    <span>{t('budgets.add_new')}</span>
                </button>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900 text-white">
                                <th className="px-4 sm:px-8 py-4 sm:py-5 font-medium text-sm tracking-wider">{t('budgets.category_label')}</th>
                                <th className="px-4 sm:px-8 py-4 sm:py-5 font-medium text-sm tracking-wider">{t('budgets.amount_label')}</th>
                                <th className="px-4 sm:px-8 py-4 sm:py-5 font-medium text-sm tracking-wider hidden sm:table-cell">{t('budgets.period_label')}</th>
                                <th className="px-4 sm:px-8 py-4 sm:py-5 font-medium text-sm tracking-wider hidden md:table-cell">{t('budgets.start_date')}</th>
                                <th className="px-4 sm:px-8 py-4 sm:py-5 font-medium text-sm tracking-wider hidden md:table-cell">{t('budgets.end_date')}</th>
                                <th className="px-4 sm:px-8 py-4 sm:py-5 font-medium text-sm tracking-wider text-center">{t('budgets.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                            {budgets.map((budget) => (
                                <tr key={budget.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all group">
                                    <td className="px-4 sm:px-8 py-4 sm:py-5">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-xl">
                                                <FiTarget />
                                            </div>
                                            <span className="font-medium text-slate-800 dark:text-slate-200">
                                                {budget.category?.name || t('budgets.all_categories')}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 sm:px-8 py-4 sm:py-5">
                                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                                            {formatCurrency(budget.amount, i18n.language)}
                                        </p>
                                        <p className="text-[10px] text-rose-500 font-medium">
                                            {t('budgets.spent')}: {formatCurrency(budget.spent_amount, i18n.language)}
                                        </p>
                                    </td>
                                    <td className="px-4 sm:px-8 py-4 sm:py-5 hidden sm:table-cell">
                                        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-xs font-semibold uppercase tracking-wider">
                                            {t(`budgets.${budget.period}`)}
                                        </span>
                                    </td>
                                    <td className="px-4 sm:px-8 py-4 sm:py-5 text-sm text-slate-500 whitespace-nowrap hidden md:table-cell">
                                        {new Date(budget.start_date).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : (i18n.language === 'ja' ? 'ja-JP' : 'en-US'))}
                                    </td>
                                    <td className="px-4 sm:px-8 py-4 sm:py-5 text-sm text-slate-500 whitespace-nowrap hidden md:table-cell">
                                        {budget.end_date ? new Date(budget.end_date).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : (i18n.language === 'ja' ? 'ja-JP' : 'en-US')) : '--'}
                                    </td>
                                    <td className="px-4 sm:px-8 py-4 sm:py-5">
                                        <div className="flex items-center justify-center space-x-3 sm:opacity-0 sm:group-hover:opacity-100 transition-all">
                                            <button
                                                onClick={() => {
                                                    setEditingBudget(budget);
                                                    setIsEditModalOpen(true);
                                                }}
                                                className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                                            >
                                                <FiEdit2 className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(budget.id)}
                                                className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                                            >
                                                <FiTrash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {budgets.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                        <FiTarget className="w-16 h-16 mb-4 opacity-10" />
                        <p className="font-medium text-lg">{t('common.no_budgets')}</p>
                    </div>
                )}
            </div>

            {/* Add Budget Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-xl p-5 sm:p-8 rounded-xl shadow-2xl animate-slideUp overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t('budgets.add_new')}</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <FiX className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleAddBudget} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.category_label')}</label>
                                    <select
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={newBudget.category_id}
                                        onChange={(e) => setNewBudget({ ...newBudget, category_id: e.target.value })}
                                    >
                                        <option value="">{t('transactions.select_category')}</option>
                                        {categories.filter(c => c.type === 'expense').map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.amount_label')}</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white font-semibold text-lg"
                                        placeholder="0"
                                        value={newBudget.amount}
                                        onChange={(e) => setNewBudget({ ...newBudget, amount: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.period_label')}</label>
                                    <select
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={newBudget.period}
                                        onChange={(e) => setNewBudget({ ...newBudget, period: e.target.value })}
                                    >
                                        <option value="daily">{t('budgets.daily')}</option>
                                        <option value="weekly">{t('budgets.weekly')}</option>
                                        <option value="monthly">{t('budgets.monthly')}</option>
                                        <option value="yearly">{t('budgets.yearly')}</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.alert_at')}</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="100"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={newBudget.notify_at_percent}
                                        onChange={(e) => setNewBudget({ ...newBudget, notify_at_percent: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.start_date')}</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={newBudget.start_date}
                                        onChange={(e) => setNewBudget({ ...newBudget, start_date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.end_date')}</label>
                                    <input
                                        type="date"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={newBudget.end_date}
                                        onChange={(e) => setNewBudget({ ...newBudget, end_date: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                                >
                                    {t('wallets.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all"
                                >
                                    {t('budgets.add_new')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Budget Modal */}
            {isEditModalOpen && editingBudget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-xl p-8 rounded-xl shadow-2xl animate-slideUp overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t('budgets.edit_budget')}</h2>
                            <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <FiX className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleUpdateBudget} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.category_label')}</label>
                                    <input
                                        type="text"
                                        disabled
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 text-slate-400 cursor-not-allowed"
                                        value={editingBudget.category?.name}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.amount_label')}</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white font-semibold text-lg"
                                        value={editingBudget.amount}
                                        onChange={(e) => setEditingBudget({ ...editingBudget, amount: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.period_label')}</label>
                                    <select
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={editingBudget.period}
                                        onChange={(e) => setEditingBudget({ ...editingBudget, period: e.target.value })}
                                    >
                                        <option value="daily">{t('budgets.daily')}</option>
                                        <option value="weekly">{t('budgets.weekly')}</option>
                                        <option value="monthly">{t('budgets.monthly')}</option>
                                        <option value="yearly">{t('budgets.yearly')}</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.alert_at')}</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="100"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={editingBudget.notify_at_percent}
                                        onChange={(e) => setEditingBudget({ ...editingBudget, notify_at_percent: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.start_date')}</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={editingBudget.start_date?.split('T')[0]}
                                        onChange={(e) => setEditingBudget({ ...editingBudget, start_date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('budgets.end_date')}</label>
                                    <input
                                        type="date"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={editingBudget.end_date?.split('T')[0] || ''}
                                        onChange={(e) => setEditingBudget({ ...editingBudget, end_date: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all"
                                >
                                    {t('common.confirm')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Budgets;
