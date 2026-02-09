import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiTag } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            setCategories(response.data.data);
        } catch (error) {
            toast.error('Không thể tải danh sách danh mục');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="flex items-center justify-center h-96"><div className="spinner"></div></div>;

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">Danh mục chi tiêu</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Phân loại các khoản chi tiêu của bạn</p>
                </div>
                <button className="flex items-center justify-center space-x-2 px-6 py-4 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all">
                    <FiPlus className="w-5 h-5" />
                    <span>Thêm danh mục</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((cat) => (
                    <div key={cat.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 hover-card group border-none!">
                        <div className="flex items-center justify-between mb-6">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 transition-transform" style={{ backgroundColor: cat.color + '20', color: cat.color }}>
                                <FiTag />
                            </div>
                            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"><FiEdit2 /></button>
                                <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"><FiTrash2 /></button>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-slate-950 dark:text-white mb-1">{cat.name}</h3>
                            <p className="text-slate-500 text-sm font-bold uppercase tracking-wider">{cat.type === 'expense' ? 'Chi tiêu' : 'Thu nhập'}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Categories;
