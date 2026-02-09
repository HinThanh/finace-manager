import React, { useState, useEffect } from 'react';
import { FiPlus, FiCreditCard, FiTrendingUp, FiArrowRight } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const Wallets = () => {
    const [wallets, setWallets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWallets();
    }, []);

    const fetchWallets = async () => {
        try {
            const response = await api.get('/wallets');
            setWallets(response.data.data);
        } catch (error) {
            toast.error('Không thể tải danh sách ví');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="flex items-center justify-center h-96"><div className="spinner"></div></div>;

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">Ví của tôi</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Quản lý các nguồn tiền của bạn</p>
                </div>
                <div className="flex items-center space-x-3">
                    <button className="flex items-center justify-center space-x-2 px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-white font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
                        <FiArrowRight className="w-5 h-5" />
                        <span>Chuyển tiền</span>
                    </button>
                    <button className="flex items-center justify-center space-x-2 px-6 py-4 bg-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all">
                        <FiPlus className="w-5 h-5" />
                        <span>Thêm ví mới</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {wallets.map((wallet) => (
                    <div key={wallet.id} className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-[2.5rem] shadow-2xl text-white group hover:-translate-y-2 transition-all duration-300">
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-12">
                                <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-2xl">
                                    <FiCreditCard />
                                </div>
                                <span className="text-sm font-black uppercase tracking-widest text-slate-400">{wallet.type}</span>
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 font-bold text-sm tracking-wide">Số dư hiện tại</p>
                                <h3 className="text-3xl font-black tracking-tight">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(wallet.balance)}</h3>
                            </div>
                            <div className="mt-12 flex items-center justify-between">
                                <p className="text-xl font-black">{wallet.name}</p>
                                <FiTrendingUp className="text-emerald-400 text-2xl" />
                            </div>
                        </div>
                        {/* Decorative circles */}
                        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-colors"></div>
                        <div className="absolute -left-10 -top-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-colors"></div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Wallets;
