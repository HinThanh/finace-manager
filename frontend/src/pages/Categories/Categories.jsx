import React, { useState, useEffect } from 'react';
import { FiPlus, FiGrid, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

const Categories = () => {
    const { t } = useTranslation();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [newCategory, setNewCategory] = useState({
        name: '',
        type: 'expense',
        icon: '📁',
        color: '#6366f1'
    });
    const [editingCategory, setEditingCategory] = useState(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            setCategories(response.data.data);
        } catch (error) {
            toast.error(t('categories.error_loading') || 'Không thể tải danh sách danh mục');
        } finally {
            setLoading(false);
        }
    };

    const handleAddCategory = async (e) => {
        e.preventDefault();
        try {
            await api.post('/categories', newCategory);
            toast.success(t('categories.add_success'));
            setIsAddModalOpen(false);
            setNewCategory({ name: '', type: 'expense', icon: '📁', color: '#6366f1' });
            fetchCategories();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const handleUpdateCategory = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/categories/${editingCategory.id}`, editingCategory);
            toast.success(t('categories.update_success'));
            setIsEditModalOpen(false);
            setEditingCategory(null);
            fetchCategories();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('categories.confirm_delete'))) return;
        try {
            await api.delete(`/categories/${id}`);
            toast.success(t('categories.delete_success'));
            fetchCategories();
        } catch (error) {
            toast.error(error.response?.data?.message || t('common.error_occurred'));
        }
    };

    if (loading && categories.length === 0) return <div className="flex items-center justify-center h-96"><div className="spinner"></div></div>;

    const incomeCategories = categories.filter(cat => cat.type === 'income');
    const expenseCategories = categories.filter(cat => cat.type === 'expense');

    return (
        <div className="space-y-12 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">{t('categories.title')}</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{t('categories.subtitle')}</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 sm:py-4 bg-primary text-white font-medium rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all text-sm"
                >
                    <FiPlus className="w-5 h-5" />
                    <span>{t('categories.add_new')}</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-12">
                {/* Expense Categories */}
                <section className="space-y-6">
                    <div className="flex items-center space-x-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div className="w-2 h-8 bg-rose-500 rounded-full"></div>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{t('common.expense')}</h2>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {expenseCategories.map((category) => (
                            <div key={category.id} className="group relative bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all">
                                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4" style={{ backgroundColor: `${category.color}15`, color: category.color }}>
                                    {category.icon}
                                </div>
                                <h3 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{category.name}</h3>
                                {category.is_default && <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{t('common.default')}</span>}

                                {!category.is_default && (
                                    <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex space-x-1 sm:opacity-0 sm:group-hover:opacity-100 transition-all">
                                        <button
                                            onClick={() => {
                                                setEditingCategory(category);
                                                setIsEditModalOpen(true);
                                            }}
                                            className="p-1.5 text-slate-400 hover:text-primary transition-colors"
                                        >
                                            <FiEdit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(category.id)}
                                            className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                                        >
                                            <FiTrash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Income Categories */}
                <section className="space-y-6">
                    <div className="flex items-center space-x-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{t('common.income')}</h2>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {incomeCategories.map((category) => (
                            <div key={category.id} className="group relative bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all">
                                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4" style={{ backgroundColor: `${category.color}15`, color: category.color }}>
                                    {category.icon}
                                </div>
                                <h3 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{category.name}</h3>
                                {category.is_default && <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{t('common.default')}</span>}

                                {!category.is_default && (
                                    <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex space-x-1 sm:opacity-0 sm:group-hover:opacity-100 transition-all">
                                        <button
                                            onClick={() => {
                                                setEditingCategory(category);
                                                setIsEditModalOpen(true);
                                            }}
                                            className="p-1.5 text-slate-400 hover:text-primary transition-colors"
                                        >
                                            <FiEdit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(category.id)}
                                            className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                                        >
                                            <FiTrash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Add Category Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-sm p-8 rounded-xl shadow-2xl animate-slideUp">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t('categories.add_new')}</h2>
                            <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <FiX className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleAddCategory} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('categories.name_label')}</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    placeholder={t('categories.name_placeholder')}
                                    value={newCategory.name}
                                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('categories.type_label')}</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setNewCategory({ ...newCategory, type: 'expense' })}
                                        className={`py-3 rounded-xl font-medium transition-all ${newCategory.type === 'expense' ? 'bg-rose-500 text-white shadow-lg shadow-rose-200' : 'bg-slate-50 dark:bg-slate-800 text-slate-500'}`}
                                    >
                                        {t('common.expense')}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setNewCategory({ ...newCategory, type: 'income' })}
                                        className={`py-3 rounded-xl font-medium transition-all ${newCategory.type === 'income' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-slate-50 dark:bg-slate-800 text-slate-500'}`}
                                    >
                                        {t('common.income')}
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('categories.icon_label')}</label>
                                    <input
                                        type="text"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 text-center text-2xl"
                                        value={newCategory.icon}
                                        onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('categories.color_label')}</label>
                                    <input
                                        type="color"
                                        className="w-full h-[60px] bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-1 cursor-pointer"
                                        value={newCategory.color}
                                        onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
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
                                    {t('common.add')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Category Modal */}
            {isEditModalOpen && editingCategory && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-sm p-8 rounded-xl shadow-2xl animate-slideUp">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">{t('categories.edit_category')}</h2>
                            <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <FiX className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleUpdateCategory} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('categories.name_label')}</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-primary/20 transition-all text-slate-800 dark:text-white"
                                    value={editingCategory.name}
                                    onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('categories.icon_label')}</label>
                                    <input
                                        type="text"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 text-center text-2xl"
                                        value={editingCategory.icon}
                                        onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t('categories.color_label')}</label>
                                    <input
                                        type="color"
                                        className="w-full h-[60px] bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-1 cursor-pointer"
                                        value={editingCategory.color}
                                        onChange={(e) => setEditingCategory({ ...editingCategory, color: e.target.value })}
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
                                    {t('common.save')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Categories;
