import React, { useState, useEffect } from 'react';
import { FiPlus, FiCreditCard, FiTrendingUp, FiArrowRight, FiEdit2, FiTrash2, FiAlertTriangle } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

import { useTranslation } from 'react-i18next';
import { formatCurrency } from '../../utils/format';

const Wallets = () => {
    const { t, i18n } = useTranslation();
    const [wallets, setWallets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    // Form states
    const [newWallet, setNewWallet] = useState({ name: '', type: 'cash', balance: 0 });
    const [editingWallet, setEditingWallet] = useState(null);
    const [transfer, setTransfer] = useState({ from_wallet_id: '', to_wallet_id: '', amount: 0, description: '' });

    useEffect(() => {
        fetchWallets();
    }, []);

    const fetchWallets = async () => {
        setLoading(true);
        try {
            const response = await api.get('/wallets');
            setWallets(response.data.data);
        } catch (error) {
            toast.error(t('wallets.error_loading'));
        } finally {
            setLoading(false);
        }
    };

    const handleAddWallet = async (e) => {
        e.preventDefault();
        try {
            await api.post('/wallets', newWallet);
            toast.success(t('wallets.add_success'));
            setIsAddModalOpen(false);
            setNewWallet({ name: '', type: 'cash', balance: 0 });
            fetchWallets();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const handleEditWallet = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/wallets/${editingWallet.id}`, editingWallet);
            toast.success(t('wallets.edit_success'));
            setIsEditModalOpen(false);
            setEditingWallet(null);
            fetchWallets();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const handleDeleteWallet = async (id) => {
        if (!window.confirm(t('wallets.confirm_delete'))) return;
        try {
            await api.delete(`/wallets/${id}`);
            toast.success(t('wallets.delete_success'));
            fetchWallets();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        try {
            await api.post('/wallets/transfer', transfer);
            toast.success(t('wallets.transfer_success'));
            setIsTransferModalOpen(false);
            setTransfer({ from_wallet_id: '', to_wallet_id: '', amount: 0, description: '' });
            fetchWallets();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    if (loading && wallets.length === 0) return <div className="flex items-center justify-center h-96"><div className="spinner"></div></div>;

    return (
        <div className="space-y-6 sm:space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">{t('wallets.title')}</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{t('wallets.subtitle')}</p>
                </div>
                <div className="flex items-center flex-wrap gap-2 sm:space-x-3">
                    <button
                        onClick={() => setIsTransferModalOpen(true)}
                        className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 sm:py-4 bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-white font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all text-sm"
                    >
                        <FiArrowRight className="w-5 h-5" />
                        <span>{t('wallets.transfer')}</span>
                    </button>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 sm:py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all text-sm"
                    >
                        <FiPlus className="w-5 h-5" />
                        <span>{t('wallets.add_new')}</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
                {wallets.map((wallet) => (
                    <div key={wallet.id} className={`relative overflow-hidden bg-linear-to-br from-slate-900 to-slate-800 p-5 sm:p-8 rounded-xl shadow-2xl text-white group hover:-translate-y-2 transition-all duration-300 ${wallet.balance < 100000 ? 'ring-2 ring-amber-500/60' : ''}`}>
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-6 sm:mb-12">
                                <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-2xl">
                                    <FiCreditCard />
                                </div>
                                <div className="flex items-center space-x-2">
                                    <span className="text-sm font-semibold uppercase tracking-widest text-slate-400">{t(`wallets.${wallet.type}`)}</span>
                                    {!wallet.is_default && (
                                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => {
                                                    setEditingWallet(wallet);
                                                    setIsEditModalOpen(true);
                                                }}
                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400 hover:text-white"
                                            >
                                                <FiEdit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteWallet(wallet.id)}
                                                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-slate-400 hover:text-red-400"
                                            >
                                                <FiTrash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 font-medium text-sm tracking-wide">{t('wallets.current_balance')}</p>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight">{formatCurrency(wallet.balance, i18n.language)}</h3>
                                    {wallet.balance < 100000 && (
                                        <div className="relative group/warn">
                                            <FiAlertTriangle className="w-6 h-6 text-amber-400 animate-pulse" />
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-amber-500 text-white text-xs font-medium rounded-lg whitespace-nowrap opacity-0 group-hover/warn:opacity-100 transition-opacity pointer-events-none">
                                                {t('wallets.low_balance_warning')}
                                                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-amber-500"></div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="mt-6 sm:mt-12 flex items-center justify-between">
                                <p className="text-xl font-semibold">{wallet.name}</p>
                                {wallet.balance < 100000 ? (
                                    <FiAlertTriangle className="text-amber-400 text-2xl" />
                                ) : (
                                    <FiTrendingUp className="text-emerald-400 text-2xl" />
                                )}
                            </div>
                        </div>
                        {/* Decorative circles */}
                        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-colors"></div>
                        <div className="absolute -left-10 -top-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-colors"></div>
                    </div>
                ))}
            </div>

            {/* Add Wallet Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md p-8 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 animate-slideUp">
                        <h2 className="text-2xl font-semibold text-slate-800 dark:text-white mb-6">{t('wallets.add_new')}</h2>
                        <form onSubmit={handleAddWallet} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('wallets.name_label')}</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    placeholder="Ví dụ: Tiền mặt, ATM..."
                                    value={newWallet.name}
                                    onChange={(e) => setNewWallet({ ...newWallet, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('wallets.type_label')}</label>
                                <select
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    value={newWallet.type}
                                    onChange={(e) => setNewWallet({ ...newWallet, type: e.target.value })}
                                >
                                    <option value="cash">{t('wallets.cash')}</option>
                                    <option value="bank">{t('wallets.bank')}</option>
                                    <option value="e_wallet">{t('wallets.e_wallet')}</option>
                                    <option value="credit_card">{t('wallets.credit_card')}</option>
                                    <option value="other">{t('wallets.other')}</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('wallets.initial_balance')}</label>
                                <input
                                    type="number"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    value={newWallet.balance}
                                    onChange={(e) => setNewWallet({ ...newWallet, balance: e.target.value })}
                                />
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
                                    {t('wallets.confirm_add')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Wallet Modal */}
            {isEditModalOpen && editingWallet && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md p-8 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 animate-slideUp">
                        <h2 className="text-2xl font-semibold text-slate-800 dark:text-white mb-6">{t('wallets.edit_wallet')}</h2>
                        <form onSubmit={handleEditWallet} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('wallets.name_label')}</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    value={editingWallet.name}
                                    onChange={(e) => setEditingWallet({ ...editingWallet, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('wallets.type_label')}</label>
                                <select
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    value={editingWallet.type}
                                    onChange={(e) => setEditingWallet({ ...editingWallet, type: e.target.value })}
                                >
                                    <option value="cash">{t('wallets.cash')}</option>
                                    <option value="bank">{t('wallets.bank')}</option>
                                    <option value="e_wallet">{t('wallets.e_wallet')}</option>
                                    <option value="credit_card">{t('wallets.credit_card')}</option>
                                    <option value="other">{t('wallets.other')}</option>
                                </select>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsEditModalOpen(false);
                                        setEditingWallet(null);
                                    }}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all"
                                >
                                    {t('wallets.confirm_edit')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Transfer Modal */}
            {isTransferModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md p-8 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 animate-slideUp">
                        <h2 className="text-2xl font-semibold text-slate-800 dark:text-white mb-6">{t('wallets.transfer')}</h2>
                        <form onSubmit={handleTransfer} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('wallets.from_wallet')}</label>
                                <select
                                    required
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    value={transfer.from_wallet_id}
                                    onChange={(e) => setTransfer({ ...transfer, from_wallet_id: e.target.value })}
                                >
                                    <option value="">{t('wallets.select_source')}</option>
                                    {wallets.map(w => <option key={w.id} value={w.id}>{w.name} ({formatCurrency(w.balance, i18n.language)})</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('wallets.to_wallet')}</label>
                                <select
                                    required
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    value={transfer.to_wallet_id}
                                    onChange={(e) => setTransfer({ ...transfer, to_wallet_id: e.target.value })}
                                >
                                    <option value="">{t('wallets.select_destination')}</option>
                                    {wallets.filter(w => w.id.toString() !== transfer.from_wallet_id).map(w => (
                                        <option key={w.id} value={w.id}>{w.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('wallets.amount')}</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    value={transfer.amount}
                                    onChange={(e) => setTransfer({ ...transfer, amount: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('wallets.description')}</label>
                                <input
                                    type="text"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    value={transfer.description}
                                    onChange={(e) => setTransfer({ ...transfer, description: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsTransferModalOpen(false)}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all"
                                >
                                    {t('wallets.confirm_transfer')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Wallets;
