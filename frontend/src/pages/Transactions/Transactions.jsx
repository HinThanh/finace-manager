import React, { useState, useEffect } from 'react';
import {
    FiPlus,
    FiFilter,
    FiSearch,
    FiEdit2,
    FiTrash2,
    FiArrowUpRight,
    FiArrowDownLeft,
    FiCalendar,
    FiFileText,
    FiPaperclip,
    FiMoreVertical,
    FiX,
    FiDownload,
    FiUpload
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { formatCurrency } from '../../utils/format';

const Transactions = () => {
    const { t, i18n } = useTranslation();
    const [transactions, setTransactions] = useState([]);
    const [wallets, setWallets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [filterCategory, setFilterCategory] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [newTransaction, setNewTransaction] = useState({
        wallet_id: '',
        category_id: '',
        type: 'expense',
        amount: '',
        description: '',
        transaction_date: new Date().toISOString().split('T')[0]
    });
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [importFile, setImportFile] = useState(null);
    const [importing, setImporting] = useState(false);

    useEffect(() => {
        fetchData();
    }, [startDate, endDate]); // Add startDate and endDate to dependencies

    const fetchData = async () => {
        setLoading(true);
        try {
            const params = {};
            if (startDate) params.start_date = startDate;
            if (endDate) params.end_date = endDate;

            const [txRes, walletRes, catRes] = await Promise.all([
                api.get('/transactions', { params }),
                api.get('/wallets'),
                api.get('/categories')
            ]);

            const transactionsData = txRes.data.data?.data || txRes.data.data || [];
            setTransactions(transactionsData);
            setWallets(walletRes.data.data || []);
            setCategories(catRes.data.data || []);
        } catch (error) {
            console.error('Error:', error);
            toast.error(t('common.error_occurred'));
        } finally {
            setLoading(false);
        }
    };

    const handleAddTransaction = async (e) => {
        e.preventDefault();
        try {
            await api.post('/transactions', newTransaction);
            toast.success(t('transactions.add_success'));
            setIsAddModalOpen(false);
            setNewTransaction({
                wallet_id: '',
                category_id: '',
                type: 'expense',
                amount: '',
                description: '',
                transaction_date: new Date().toISOString().split('T')[0]
            });
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const handleUpdateTransaction = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/transactions/${editingTransaction.id}`, editingTransaction);
            toast.success(t('transactions.update_success'));
            setIsEditModalOpen(false);
            setEditingTransaction(null);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('transactions.confirm_delete'))) return;
        try {
            await api.delete(`/transactions/${id}`);
            toast.success(t('transactions.delete_success'));
            fetchData();
        } catch (error) {
            toast.error(t('transactions.delete_error'));
        }
    };

    const filteredTransactions = transactions.filter(tx => {
        const matchesSearch = tx.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tx.category?.name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || tx.type === filterType;
        const matchesCategory = filterCategory === 'all' || tx.category_id.toString() === filterCategory;
        const txDate = tx.transaction_date;
        const matchesStart = !startDate || txDate >= startDate;
        const matchesEnd = !endDate || txDate <= endDate;

        return matchesSearch && matchesType && matchesCategory && matchesStart && matchesEnd;
    });

    const handleExport = async (format) => {
        try {
            const params = new URLSearchParams();
            if (filterType !== 'all') params.append('type', filterType);
            if (filterCategory !== 'all') params.append('category_id', filterCategory);
            if (searchTerm) params.append('search', searchTerm);
            if (startDate) params.append('start_date', startDate);
            if (endDate) params.append('end_date', endDate);

            const response = await api.get(`/export/transactions/${format}?${params.toString()}`, {
                responseType: 'blob'
            });

            const ext = format === 'excel' ? 'xlsx' : 'pdf';
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `transactions_${new Date().toISOString().slice(0, 10)}.${ext}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success(t('export.success'));
        } catch (error) {
            toast.error(t('export.error'));
        }
    };

    const handleImport = async (e) => {
        e.preventDefault();
        if (!importFile) return;
        setImporting(true);
        try {
            const formData = new FormData();
            formData.append('file', importFile);
            await api.post('/import/transactions', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success(t('import.success'));
            setIsImportModalOpen(false);
            setImportFile(null);
            fetchData();
        } catch (error) {
            toast.error(t('import.error'));
        } finally {
            setImporting(false);
        }
    };

    if (loading && transactions.length === 0) return <div className="flex items-center justify-center min-h-[400px]"><div className="spinner"></div></div>;

    return (
        <div className="space-y-8 animate-fadeIn p-2 sm:p-4 md:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
                <div>
                    <h1 className="text-xl sm:text-3xl font-semibold text-slate-800 dark:text-white">{t('common.transactions')}</h1>
                    <p className="text-slate-500 mt-1 text-sm">{t('transactions.subtitle')}</p>
                </div>
                <div className="flex items-center flex-wrap gap-2 sm:space-x-3">
                    <button
                        onClick={() => handleExport('excel')}
                        className="flex items-center space-x-2 px-3 sm:px-5 py-3 sm:py-4 bg-emerald-500 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 transform hover:-translate-y-1 transition-all text-sm"
                    >
                        <FiDownload className="w-5 h-5" />
                        <span>Excel</span>
                    </button>
                    <button
                        onClick={() => handleExport('pdf')}
                        className="flex items-center space-x-2 px-3 sm:px-5 py-3 sm:py-4 bg-rose-500 text-white font-medium rounded-xl shadow-lg shadow-rose-500/30 hover:shadow-rose-500/40 transform hover:-translate-y-1 transition-all text-sm"
                    >
                        <FiFileText className="w-5 h-5" />
                        <span>PDF</span>
                    </button>
                    <button
                        onClick={() => setIsImportModalOpen(true)}
                        className="flex items-center space-x-2 px-3 sm:px-5 py-3 sm:py-4 bg-amber-500 text-white font-medium rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/40 transform hover:-translate-y-1 transition-all text-sm"
                    >
                        <FiUpload className="w-5 h-5" />
                        <span>Import</span>
                    </button>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center space-x-2 px-4 sm:px-6 py-3 sm:py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all text-sm"
                    >
                        <FiPlus className="w-5 h-5" />
                        <span>{t('transactions.add_new')}</span>
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-3 py-2">
                <div className="relative group w-full">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        placeholder={t('common.search')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-12 pr-6 py-3 sm:py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 w-full transition-all outline-none"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="px-3 sm:px-4 py-3 sm:py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 flex-1 min-w-[120px]"
                    >
                        <option value="all">{t('transactions.all_types')}</option>
                        <option value="income">{t('common.income')}</option>
                        <option value="expense">{t('common.expense')}</option>
                    </select>
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="px-3 sm:px-4 py-3 sm:py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 flex-1 min-w-[120px] max-w-full"
                    >
                        <option value="all">{t('transactions.all_categories')}</option>
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[130px]">
                        <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => { setStartDate(e.target.value); }}
                            className="pl-9 pr-3 py-3 sm:py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 w-full dark:text-white"
                            placeholder={t('transactions.from_date')}
                        />
                    </div>
                    <span className="text-slate-400">→</span>
                    <div className="relative flex-1 min-w-[130px]">
                        <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => { setEndDate(e.target.value); }}
                            className="pl-9 pr-3 py-3 sm:py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 w-full dark:text-white"
                            placeholder={t('transactions.to_date')}
                        />
                    </div>
                    {(startDate || endDate) && (
                        <button
                            onClick={() => { setStartDate(''); setEndDate(''); }}
                            className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                            title={t('transactions.clear_filter')}
                        >
                            <FiX className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900 text-white">
                                <th className="px-8 py-5 font-medium text-sm tracking-wider">{t('transactions.category_label')}</th>
                                <th className="px-8 py-5 font-medium text-sm tracking-wider">{t('common.amount')}</th>
                                <th className="px-8 py-5 font-medium text-sm tracking-wider">{t('common.content')}</th>
                                <th className="px-8 py-5 font-medium text-sm tracking-wider">{t('common.date')}</th>
                                <th className="px-8 py-5 font-medium text-sm tracking-wider text-center">{t('common.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                            {filteredTransactions.map((tx) => (
                                <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                                                <span className="text-lg">{tx.category?.icon || '📁'}</span>
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-800 dark:text-slate-200">{tx.category?.name || t('transactions.other')}</p>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-widest">{tx.wallet?.name}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`font-semibold text-lg ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                            {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount, i18n.language)}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                                            {tx.description || '--'}
                                        </p>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center space-x-2 text-slate-400 dark:text-slate-500">
                                            <FiCalendar className="w-4 h-4" />
                                            <span className="text-sm font-medium">
                                                {new Date(tx.transaction_date).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : (i18n.language === 'ja' ? 'ja-JP' : 'en-US'))}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center justify-center space-x-3 opacity-0 group-hover:opacity-100 transition-all">
                                            <button
                                                onClick={() => {
                                                    setEditingTransaction(tx);
                                                    setIsEditModalOpen(true);
                                                }}
                                                className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                                            >
                                                <FiEdit2 className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(tx.id)}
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
                {filteredTransactions.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                        <FiFileText className="w-16 h-16 mb-4 opacity-10" />
                        <p className="font-medium text-lg">{t('common.no_transactions')}</p>
                    </div>
                )}
            </div>

            {/* Add Transaction Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-xl p-8 rounded-xl shadow-2xl animate-slideUp overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t('transactions.add_new')}</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <FiX className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleAddTransaction} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('transactions.type_label')}</label>
                                    <div className="flex bg-slate-50 dark:bg-slate-800 p-1 rounded-xl">
                                        <button
                                            type="button"
                                            onClick={() => setNewTransaction({ ...newTransaction, type: 'expense' })}
                                            className={`flex-1 py-3 rounded-xl transition-all text-sm font-semibold ${newTransaction.type === 'expense' ? 'bg-white dark:bg-slate-700 text-rose-500 shadow-sm' : 'text-slate-400'}`}
                                        >
                                            {t('common.expense')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setNewTransaction({ ...newTransaction, type: 'income' })}
                                            className={`flex-1 py-3 rounded-xl transition-all text-sm font-semibold ${newTransaction.type === 'income' ? 'bg-white dark:bg-slate-700 text-emerald-500 shadow-sm' : 'text-slate-400'}`}
                                        >
                                            {t('common.income')}
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('common.amount')}</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white font-semibold text-lg"
                                        placeholder="0"
                                        value={newTransaction.amount}
                                        onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('transactions.wallet_label')}</label>
                                    <select
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={newTransaction.wallet_id}
                                        onChange={(e) => setNewTransaction({ ...newTransaction, wallet_id: e.target.value })}
                                    >
                                        <option value="">{t('common.select_wallet')}</option>
                                        {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('transactions.category_label')}</label>
                                    <select
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={newTransaction.category_id}
                                        onChange={(e) => setNewTransaction({ ...newTransaction, category_id: e.target.value })}
                                    >
                                        <option value="">{t('common.select_category')}</option>
                                        {categories.filter(c => c.type === newTransaction.type).map(c => (
                                            <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('transactions.date_label')}</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={newTransaction.transaction_date}
                                        onChange={(e) => setNewTransaction({ ...newTransaction, transaction_date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('common.content')}</label>
                                    <textarea
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white min-h-[100px]"
                                        placeholder="..."
                                        value={newTransaction.description}
                                        onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all"
                                >
                                    {t('transactions.add_new')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Transaction Modal */}
            {isEditModalOpen && editingTransaction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-xl p-8 rounded-xl shadow-2xl animate-slideUp overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t('transactions.edit_tx')}</h2>
                            <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <FiX className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleUpdateTransaction} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('transactions.type_label')}</label>
                                    <div className="flex bg-slate-50 dark:bg-slate-800 p-1 rounded-xl">
                                        <button
                                            type="button"
                                            onClick={() => setEditingTransaction({ ...editingTransaction, type: 'expense' })}
                                            className={`flex-1 py-3 rounded-xl transition-all text-sm font-semibold ${editingTransaction.type === 'expense' ? 'bg-white dark:bg-slate-700 text-rose-500 shadow-sm' : 'text-slate-400'}`}
                                        >
                                            {t('common.expense')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setEditingTransaction({ ...editingTransaction, type: 'income' })}
                                            className={`flex-1 py-3 rounded-xl transition-all text-sm font-semibold ${editingTransaction.type === 'income' ? 'bg-white dark:bg-slate-700 text-emerald-500 shadow-sm' : 'text-slate-400'}`}
                                        >
                                            {t('common.income')}
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('common.amount')}</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white font-semibold text-lg"
                                        value={editingTransaction.amount}
                                        onChange={(e) => setEditingTransaction({ ...editingTransaction, amount: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('transactions.wallet_label')}</label>
                                    <select
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={editingTransaction.wallet_id}
                                        onChange={(e) => setEditingTransaction({ ...editingTransaction, wallet_id: e.target.value })}
                                    >
                                        {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('transactions.category_label')}</label>
                                    <select
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={editingTransaction.category_id}
                                        onChange={(e) => setEditingTransaction({ ...editingTransaction, category_id: e.target.value })}
                                    >
                                        {categories.filter(c => c.type === editingTransaction.type).map(c => (
                                            <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('transactions.date_label')}</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                        value={editingTransaction.transaction_date}
                                        onChange={(e) => setEditingTransaction({ ...editingTransaction, transaction_date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('common.content')}</label>
                                    <textarea
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white min-h-[100px]"
                                        value={editingTransaction.description}
                                        onChange={(e) => setEditingTransaction({ ...editingTransaction, description: e.target.value })}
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

            {/* Import Modal */}
            {isImportModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-8 w-full max-w-md shadow-2xl border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold text-slate-800 dark:text-white">{t('import.title')}</h2>
                            <button onClick={() => { setIsImportModalOpen(false); setImportFile(null); }}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                                <FiX className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleImport} className="space-y-6">
                            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
                                <FiUpload className="w-10 h-10 mx-auto text-slate-400 mb-3" />
                                <p className="text-sm text-slate-500 mb-3">{t('import.select_file')}</p>
                                <input
                                    type="file"
                                    accept=".xlsx,.xls,.csv"
                                    onChange={(e) => setImportFile(e.target.files[0])}
                                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                                />
                                {importFile && (
                                    <p className="mt-2 text-sm text-emerald-500 font-medium">{importFile.name}</p>
                                )}
                            </div>
                            <p className="text-xs text-slate-400">{t('import.template_note')}</p>
                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => { setIsImportModalOpen(false); setImportFile(null); }}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={!importFile || importing}
                                    className="flex-1 py-4 bg-amber-500 text-white font-medium rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {importing ? t('import.importing') : t('import.title')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Transactions;
