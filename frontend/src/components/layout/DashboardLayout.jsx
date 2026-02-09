import React, { useState } from 'react';
import Sidebar from '../common/Sidebar';
import Header from '../common/Header';

const DashboardLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300">
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="lg:pl-72 flex flex-col min-h-screen">
                <Header onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="flex-1 p-4 sm:p-8 animate-fadeIn">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
