import React, { useState, useEffect } from 'react';
import { FiPlus, FiTarget, FiAlertCircle } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const Budgets = () => {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBudgets();
    }, []);

    const fetchBudgets = async () => {
        try {
            const response = await api.get('/budgets');
            setBudgets(response.data.data);
        } catch (error) {
            toast.error('Không thể tải danh sách ngân sách');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="flex items-center justify-center h-96"><div className="spinner"></div></div>;

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">Kế hoạch ngân sách</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Đừng để chi tiêu vượt quá giới hạn</p>
                </div>
                <button className="flex items-center justify-center space-x-2 px-6 py-4 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all">
                    <FiPlus className="w-5 h-5" />
                    <span>Đặt ngân sách</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {budgets.map((budget) => {
                    const percent = parseFloat(budget.spent_percent) || 0;
                    const isWarning = percent > 80;

                    return (
                        <div key={budget.id} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 border-none!">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center space-x-4">
                                    <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-2xl">
                                        <FiTarget />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-950 dark:text-white">{budget.category?.name || 'Tất cả'}</h3>
                                        <p className="text-sm font-bold text-slate-500 uppercase">Tháng {new Date().getMonth() + 1}</p>
                                    </div>
                                </div>
                                {isWarning && (
                                    <div className="flex items-center space-x-2 px-4 py-2 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-xl animate-pulse">
                                        <FiAlertCircle />
                                        <span className="text-xs font-black uppercase">Cảnh báo</span>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between text-sm font-bold">
                                    <span className="text-slate-500">Đã chi {percent.toFixed(1)}%</span>
                                    <span className="text-slate-950 dark:text-white">Giới hạn: {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(budget.amount)}</span>
                                </div>
                                <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all duration-1000 ease-out rounded-full ${isWarning ? 'bg-rose-500' : 'bg-primary'}`}
                                        style={{ width: `${percent}%` }}
                                    ></div>
                                </div>
                                <div className="flex justify-between items-end pt-2">
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">Đã dùng</p>
                                        <p className="text-xl font-black text-rose-500">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(budget.spent_amount)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">Còn lại</p>
                                        <p className="text-xl font-black text-emerald-500">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(budget.amount - budget.spent_amount)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Budgets;
