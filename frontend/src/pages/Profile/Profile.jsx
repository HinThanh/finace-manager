import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FiUser, FiLock, FiMail, FiCamera, FiCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';

const Profile = () => {
    const { user, updateProfile, changePassword } = useAuth();
    const [loading, setLoading] = useState(false);
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
    });
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
    });

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        const result = await updateProfile(profileData);
        if (result.success) toast.success('Cập nhật hồ sơ thành công!');
        else toast.error(result.message);
        setLoading(false);
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        const result = await changePassword(passwordData);
        if (result.success) {
            toast.success('Đổi mật khẩu thành công!');
            setPasswordData({ current_password: '', new_password: '', new_password_confirmation: '' });
        } else {
            toast.error(result.message);
        }
        setLoading(false);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            <div>
                <h1 className="text-3xl font-black text-slate-950 dark:text-white tracking-tight">Cài đặt tài khoản</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Quản lý thông tin cá nhân và bảo mật</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-200 dark:border-slate-800 text-center">
                        <div className="relative inline-block mb-4">
                            <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-tr from-primary to-purple-500 flex items-center justify-center text-5xl text-white font-black shadow-2xl shadow-primary/20">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <button className="absolute bottom-0 right-0 p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-700 text-primary hover:scale-110 transition-transform">
                                <FiCamera />
                            </button>
                        </div>
                        <h3 className="text-2xl font-black text-slate-950 dark:text-white">{user?.name}</h3>
                        <p className="text-slate-500 font-bold mb-6">{user?.email}</p>
                        <div className="px-4 py-2 bg-emerald-100 text-emerald-600 rounded-xl text-xs font-black uppercase tracking-wider inline-flex items-center space-x-2">
                            <FiCheck />
                            <span>Tài khoản đã xác thực</span>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-8">
                    {/* Profile Section */}
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-200 dark:border-slate-800 border-none!">
                        <h3 className="text-xl font-black text-slate-950 dark:text-white mb-8 flex items-center space-x-3">
                            <FiUser className="text-primary" />
                            <span>Thông tin cá nhân</span>
                        </h3>
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Họ và tên</label>
                                    <input
                                        type="text"
                                        value={profileData.name}
                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                        className="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all dark:text-white font-medium"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Email</label>
                                    <input
                                        type="email"
                                        value={profileData.email}
                                        disabled
                                        className="w-full px-5 py-4 bg-slate-100 dark:bg-slate-800/50 border-none rounded-2xl text-slate-500 dark:text-slate-500 outline-none cursor-not-allowed font-medium"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-4 bg-primary text-white font-black rounded-2xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all disabled:opacity-50"
                            >
                                Lưu thay đổi
                            </button>
                        </form>
                    </div>

                    {/* Security Section */}
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-200 dark:border-slate-800 border-none!">
                        <h3 className="text-xl font-black text-slate-950 dark:text-white mb-8 flex items-center space-x-3">
                            <FiLock className="text-primary" />
                            <span>Đổi mật khẩu</span>
                        </h3>
                        <form onSubmit={handleChangePassword} className="space-y-6">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Mật khẩu hiện tại</label>
                                    <input
                                        type="password"
                                        required
                                        value={passwordData.current_password}
                                        onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                                        className="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all dark:text-white"
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Mật khẩu mới</label>
                                        <input
                                            type="password"
                                            required
                                            value={passwordData.new_password}
                                            onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                                            className="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all dark:text-white"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Xác nhận mật khẩu mới</label>
                                        <input
                                            type="password"
                                            required
                                            value={passwordData.new_password_confirmation}
                                            onChange={(e) => setPasswordData({ ...passwordData, new_password_confirmation: e.target.value })}
                                            className="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all dark:text-white"
                                        />
                                    </div>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-4 bg-slate-900 dark:bg-slate-800 text-white font-black rounded-2xl hover:bg-primary transition-all shadow-lg shadow-slate-900/10 hover:shadow-primary/30 disabled:opacity-50"
                            >
                                Cập nhật mật khẩu
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
