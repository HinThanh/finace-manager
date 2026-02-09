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
    FiMoreVertical
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const { t } = useTranslation();

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const response = await api.get('/transactions');
            const transactionsData = response.data.data?.data || response.data.data || [];
            setTransactions(transactionsData);
        } catch (error) {
            toast.error(t('transactions.error_loading_tx'));
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('transactions.confirm_delete'))) return;
        try {
            await api.delete(`/transactions/${id}`);
            toast.success(t('transactions.delete_success'));
            fetchTransactions();
        } catch (error) {
            toast.error(t('transactions.delete_error'));
        }
    };

    const filteredTransactions = transactions.filter(tx =>
        tx.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="flex items-center justify-center min-h-[400px]"><div className="spinner"></div></div>;

    return (
        <div className="space-y-8 animate-fadeIn p-4 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center space-x-4">
                    <h1 className="text-3xl font-black text-slate-800 dark:text-white">{t('common.transactions')}</h1>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="relative group">
                        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            placeholder={t('common.search')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-12 pr-6 py-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500/20 w-full sm:w-72 transition-all outline-none"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-300px)] scrollbar-hide">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900 text-white sticky top-0 z-10">
                                <th className="px-8 py-5 font-bold text-sm tracking-wider w-48">{t('common.memo')}</th>
                                <th className="px-8 py-5 font-bold text-sm tracking-wider w-40">{t('common.amount')}</th>
                                <th className="px-8 py-5 font-bold text-sm tracking-wider">{t('common.content')}</th>
                                <th className="px-8 py-5 font-bold text-sm tracking-wider w-40">{t('common.date')}</th>
                                <th className="px-8 py-5 font-bold text-sm tracking-wider w-40 text-center">{t('common.receipt')}</th>
                                <th className="px-8 py-5 font-bold text-sm tracking-wider w-32 text-center">{t('common.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                            {filteredTransactions.map((tx) => (
                                <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                                                <span className="text-lg" role="img" aria-label="icon">
                                                    {tx.category?.icon || '📁'}
                                                </span>
                                            </div>
                                            <span className="font-bold text-slate-700 dark:text-slate-300">
                                                {tx.category?.name || t('transactions.other')}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`font-black text-lg ${tx.type === 'income' ? 'text-blue-500' : 'text-red-500'}`}>
                                            {tx.type === 'income' ? '+' : '-'} {new Intl.NumberFormat('ja-JP').format(tx.amount)}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <p className="text-sm font-bold text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                                            {tx.description || '--'}
                                        </p>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center space-x-2 text-slate-400 dark:text-slate-500">
                                            <FiCalendar className="w-4 h-4" />
                                            <span className="text-sm font-bold whitespace-nowrap">
                                                {new Date(tx.transaction_date).toLocaleDateString('ja-JP')}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-center">
                                        <div className="flex justify-center">
                                            <FiPaperclip className="text-slate-300 w-5 h-5" />
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-center">
                                        <div className="flex items-center justify-center space-x-3 opacity-0 group-hover:opacity-100 transition-all">
                                            <button className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all">
                                                <FiEdit2 className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(tx.id)}
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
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
                        <p className="font-bold">{t('common.no_transactions')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Transactions;
