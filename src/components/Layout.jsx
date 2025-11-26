import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Layout = ({ children }) => {
    const { t, i18n } = useTranslation();
    const { currentUser, userProfile, logout } = useAuth();
    const navigate = useNavigate();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    async function handleLogout() {
        try {
            await logout();
            navigate('/login');
        } catch {
            console.error("Failed to log out");
        }
    }

    return (
        <div className="min-h-screen flex flex-col">
            <nav className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <Link to="/" className="text-xl font-bold text-indigo-600">CR Cultural Communities</Link>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => changeLanguage('en')}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${i18n.language === 'en' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                English
                            </button>
                            <button
                                onClick={() => changeLanguage('es')}
                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${i18n.language === 'es' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Español
                            </button>

                            {currentUser ? (
                                <div className="flex items-center space-x-4 ml-4 border-l pl-4 border-gray-200">
                                    <Link to="/profile" className="text-sm font-medium text-gray-700 hover:text-indigo-600">
                                        Profile
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="text-sm font-medium text-gray-500 hover:text-gray-700"
                                    >
                                        Log Out
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center space-x-4 ml-4 border-l pl-4 border-gray-200">
                                    <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-indigo-600">
                                        Log In
                                    </Link>
                                    <Link to="/register" className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                                        Sign Up
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
            <footer className="bg-white border-t border-gray-200 mt-auto">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center">
                    <p className="text-gray-500 text-sm">
                        &copy; {new Date().getFullYear()} Celebrate Recovery. All rights reserved.
                    </p>
                    {userProfile?.role === 'admin' && (
                        <Link to="/admin" className="text-sm text-indigo-600 hover:text-indigo-800 font-medium mt-2 sm:mt-0">
                            Admin Panel
                        </Link>
                    )}
                </div>
            </footer>
        </div>
    );
};

export default Layout;
