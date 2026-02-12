import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FiUser, FiLock, FiMail, FiCamera, FiCheck, FiDownload, FiUpload, FiDatabase } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';

const Profile = () => {
    const { t } = useTranslation();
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
    const [restoreFile, setRestoreFile] = useState(null);
    const [restoring, setRestoring] = useState(false);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        const result = await updateProfile(profileData);
        if (result.success) toast.success(t('settings.update_profile_success'));
        else toast.error(result.message);
        setLoading(false);
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        const result = await changePassword(passwordData);
        if (result.success) {
            toast.success(t('settings.update_password_success'));
            setPasswordData({ current_password: '', new_password: '', new_password_confirmation: '' });
        } else {
            toast.error(result.message);
        }
        setLoading(false);
    };

    const handleBackup = async () => {
        try {
            const response = await api.get('/backup/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `backup_${new Date().toISOString().slice(0, 10)}.json`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success(t('backup.export_success'));
        } catch (error) {
            toast.error(t('backup.export_error'));
        }
    };

    const handleRestore = async () => {
        if (!restoreFile) return;
        if (!window.confirm(t('backup.confirm_restore'))) return;
        setRestoring(true);
        try {
            const formData = new FormData();
            formData.append('file', restoreFile);
            await api.post('/backup/import', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success(t('backup.import_success'));
            setRestoreFile(null);
        } catch (error) {
            toast.error(t('backup.import_error'));
        } finally {
            setRestoring(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            <div>
                <h1 className="text-xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">{t('settings.title')}</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">{t('settings.subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white dark:bg-slate-900 p-5 sm:p-8 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 text-center">
                        <div className="relative inline-block mb-4">
                            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl bg-linear-to-tr from-primary to-purple-500 flex items-center justify-center text-4xl sm:text-5xl text-white font-semibold shadow-2xl shadow-primary/20">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <button className="absolute bottom-0 right-0 p-3 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-100 dark:border-slate-700 text-primary hover:scale-110 transition-transform">
                                <FiCamera />
                            </button>
                        </div>
                        <h3 className="text-2xl font-semibold text-slate-950 dark:text-white">{user?.name}</h3>
                        <p className="text-slate-500 font-medium mb-6">{user?.email}</p>
                        <div className="px-4 py-2 bg-emerald-100 text-emerald-600 rounded-xl text-xs font-semibold uppercase tracking-wider inline-flex items-center space-x-2">
                            <FiCheck />
                            <span>{t('settings.verified')}</span>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-8">
                    {/* Profile Section */}
                    <div className="bg-white dark:bg-slate-900 p-5 sm:p-8 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 border-none!">
                        <h3 className="text-xl font-semibold text-slate-950 dark:text-white mb-8 flex items-center space-x-3">
                            <FiUser className="text-primary" />
                            <span>{t('settings.profile_info')}</span>
                        </h3>
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">{t('auth.name')}</label>
                                    <input
                                        type="text"
                                        value={profileData.name}
                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                        className="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all dark:text-white font-medium"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">{t('auth.email')}</label>
                                    <input
                                        type="email"
                                        value={profileData.email}
                                        disabled
                                        className="w-full px-5 py-4 bg-slate-100 dark:bg-slate-800/50 border-none rounded-xl text-slate-500 dark:text-slate-500 outline-none cursor-not-allowed font-medium"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-4 bg-primary text-white font-semibold rounded-xl shadow-lg shadow-primary/30 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all disabled:opacity-50"
                            >
                                {t('common.save_changes')}
                            </button>
                        </form>
                    </div>

                    {/* Security Section */}
                    <div className="bg-white dark:bg-slate-900 p-5 sm:p-8 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 border-none!">
                        <h3 className="text-xl font-semibold text-slate-950 dark:text-white mb-8 flex items-center space-x-3">
                            <FiLock className="text-primary" />
                            <span>{t('settings.change_password')}</span>
                        </h3>
                        <form onSubmit={handleChangePassword} className="space-y-6">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">{t('settings.current_password')}</label>
                                    <input
                                        type="password"
                                        required
                                        value={passwordData.current_password}
                                        onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                                        className="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all dark:text-white"
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">{t('settings.new_password')}</label>
                                        <input
                                            type="password"
                                            required
                                            value={passwordData.new_password}
                                            onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                                            className="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all dark:text-white"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">{t('settings.confirm_new_password')}</label>
                                        <input
                                            type="password"
                                            required
                                            value={passwordData.new_password_confirmation}
                                            onChange={(e) => setPasswordData({ ...passwordData, new_password_confirmation: e.target.value })}
                                            className="w-full px-5 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all dark:text-white"
                                        />
                                    </div>
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-4 bg-slate-900 dark:bg-slate-800 text-white font-semibold rounded-xl hover:bg-primary transition-all shadow-lg shadow-slate-900/10 hover:shadow-primary/30 disabled:opacity-50"
                            >
                                {t('settings.update_password')}
                            </button>
                        </form>
                    </div>

                    {/* Backup & Restore Section */}
                    <div className="bg-white dark:bg-slate-900 p-5 sm:p-8 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 border-none!">
                        <h3 className="text-xl font-semibold text-slate-950 dark:text-white mb-8 flex items-center space-x-3">
                            <FiDatabase className="text-primary" />
                            <span>{t('backup.title')}</span>
                        </h3>
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={handleBackup}
                                    className="flex-1 flex items-center justify-center space-x-3 px-6 py-4 bg-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 transform hover:-translate-y-1 transition-all"
                                >
                                    <FiDownload className="w-5 h-5" />
                                    <span>{t('backup.export_data')}</span>
                                </button>
                            </div>
                            <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-6">
                                <div className="flex flex-col sm:flex-row items-center gap-4">
                                    <div className="flex-1">
                                        <input
                                            type="file"
                                            accept=".json"
                                            onChange={(e) => setRestoreFile(e.target.files[0])}
                                            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                                        />
                                        {restoreFile && (
                                            <p className="mt-1 text-sm text-emerald-500 font-medium">{restoreFile.name}</p>
                                        )}
                                    </div>
                                    <button
                                        onClick={handleRestore}
                                        disabled={!restoreFile || restoring}
                                        className="px-6 py-3 bg-amber-500 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-amber-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                                    >
                                        <FiUpload className="w-4 h-4" />
                                        <span>{restoring ? '...' : t('backup.import_data')}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
