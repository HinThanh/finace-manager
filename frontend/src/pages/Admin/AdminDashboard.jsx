import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FiUsers, FiDollarSign, FiTrendingUp, FiTrendingDown, FiTrash2, FiSearch, FiShield } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { formatCurrency } from '../../utils/format';

const AdminDashboard = () => {
    const { t, i18n } = useTranslation();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [searchTerm, currentPage]);

    const fetchData = async () => {
        try {
            const res = await api.get('/admin/dashboard');
            setStats(res.data.data);
        } catch (error) {
            toast.error('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('search', searchTerm);
            params.append('page', currentPage);
            const res = await api.get(`/admin/users?${params.toString()}`);
            setUsers(res.data.data.data || []);
            setTotalPages(res.data.data.last_page || 1);
        } catch (error) {
            console.error('Failed to load users');
        }
    };

    const handleDeleteUser = async (userId, userName) => {
        if (!window.confirm(`Are you sure you want to delete user "${userName}"? All their data will be permanently removed.`)) return;
        try {
            await api.delete(`/admin/users/${userId}`);
            toast.success('User deleted successfully');
            fetchUsers();
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete user');
        }
    };

    if (loading) return <div className="flex items-center justify-center min-h-[400px]"><div className="spinner"></div></div>;

    return (
        <div className="space-y-8 animate-fadeIn p-4 sm:p-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-semibold text-slate-800 dark:text-white flex items-center gap-3">
                    <FiShield className="text-primary" />
                    Admin Dashboard
                </h1>
                <p className="text-slate-500 mt-1">Platform overview and user management</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Users"
                    value={stats?.total_users || 0}
                    icon={FiUsers}
                    color="from-blue-400 to-blue-600"
                    subtitle={`+${stats?.new_users_this_month || 0} this month`}
                />
                <StatCard
                    title="Total Transactions"
                    value={(stats?.total_transactions || 0).toLocaleString()}
                    icon={FiTrendingUp}
                    color="from-purple-400 to-purple-600"
                    subtitle={`${(stats?.transactions_this_month || 0).toLocaleString()} this month`}
                />
                <StatCard
                    title="Total Income"
                    value={formatCurrency(stats?.total_income || 0, i18n.language)}
                    icon={FiTrendingUp}
                    color="from-emerald-400 to-emerald-600"
                    subtitle="All time"
                />
                <StatCard
                    title="Total Expense"
                    value={formatCurrency(stats?.total_expense || 0, i18n.language)}
                    icon={FiTrendingDown}
                    color="from-rose-400 to-rose-600"
                    subtitle="All time"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Users Table */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-4">
                            <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Users</h2>
                            <div className="relative">
                                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search users..."
                                    value={searchTerm}
                                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                    className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-sm text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-primary/20 outline-none w-48"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-slate-800/50">
                                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">User</th>
                                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Role</th>
                                    <th className="text-center px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Transactions</th>
                                    <th className="text-center px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Wallets</th>
                                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {users.map(u => (
                                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white text-xs font-semibold">
                                                    {u.name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-700 dark:text-slate-300">{u.name}</p>
                                                    <p className="text-xs text-slate-400">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${u.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                                                {u.role || 'user'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center text-slate-600 dark:text-slate-400">{u.transactions_count ?? 0}</td>
                                        <td className="px-6 py-4 text-center text-slate-600 dark:text-slate-400">{u.wallets_count ?? 0}</td>
                                        <td className="px-6 py-4 text-right">
                                            {u.role !== 'admin' && (
                                                <button
                                                    onClick={() => handleDeleteUser(u.id, u.name)}
                                                    className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors"
                                                >
                                                    <FiTrash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-2 p-4 border-t border-slate-100 dark:border-slate-800">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${page === currentPage ? 'bg-primary text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                >
                                    {page}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Top Categories */}
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 p-6">
                    <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-6">Top Expense Categories</h2>
                    <div className="space-y-4">
                        {stats?.top_categories?.map((cat, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                                <div className="flex items-center space-x-3">
                                    <span className="text-xl">{cat.category?.icon || '📁'}</span>
                                    <div>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{cat.category?.name || 'Unknown'}</p>
                                        <p className="text-xs text-slate-400">{cat.count} transactions</p>
                                    </div>
                                </div>
                                <span className="text-sm font-semibold text-rose-500">{formatCurrency(cat.total, i18n.language)}</span>
                            </div>
                        ))}
                        {(!stats?.top_categories || stats.top_categories.length === 0) && (
                            <p className="text-sm text-slate-400 text-center py-4">No data yet</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-100 dark:border-slate-800 shadow-xl hover:border-blue-500/30 transition-all group">
        <div className="flex items-start justify-between mb-4">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${color} text-white shadow-lg group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5" />
            </div>
        </div>
        <h3 className="text-2xl font-semibold text-slate-800 dark:text-white">{value}</h3>
        <p className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-wider">{title}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-2">{subtitle}</p>}
    </div>
);

export default AdminDashboard;
