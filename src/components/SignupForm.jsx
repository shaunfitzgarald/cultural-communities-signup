import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function SignupForm({ group, onClose }) {
    const { t } = useTranslation();
    const { currentUser, userProfile, updateUserProfile } = useAuth();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        cityState: '',
        culturalCommunity: '',
        timeZone: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (currentUser) {
            setFormData(prev => ({
                ...prev,
                email: currentUser.email,
                firstName: userProfile?.firstName || '',
                lastName: userProfile?.lastName || '',
                phone: userProfile?.phone || '',
                cityState: userProfile?.cityState || '',
                culturalCommunity: userProfile?.culturalCommunity || '',
                timeZone: userProfile?.timeZone || ''
            }));
        }
    }, [currentUser, userProfile]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // 1. Save signup to Firestore
            await addDoc(collection(db, "signups"), {
                userId: currentUser ? currentUser.uid : null,
                groupTitle: group.title,
                groupTime: group.time,
                ...formData,
                createdAt: new Date().toISOString()
            });

            // 2. Update user profile if logged in
            if (currentUser) {
                await updateUserProfile({
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    phone: formData.phone,
                    cityState: formData.cityState,
                    culturalCommunity: formData.culturalCommunity,
                    timeZone: formData.timeZone
                });
            }

            setSuccess(true);
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (err) {
            console.error("Error signing up:", err);
            setError("Failed to sign up. Please try again.");
        }
        setLoading(false);
    };

    if (!group) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="sm:flex sm:items-start">
                            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                                    {t('signup_for')} {group.title}
                                </h3>
                                <div className="mt-2">
                                    <p className="text-sm text-gray-500">
                                        {group.time}
                                    </p>
                                </div>

                                {success ? (
                                    <div className="mt-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative">
                                        <strong className="font-bold">Success!</strong>
                                        <span className="block sm:inline"> You have signed up successfully.</span>
                                    </div>
                                ) : (
                                    <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
                                        {error && <div className="text-red-600 text-sm">{error}</div>}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">{t('first_name')}</label>
                                                <input type="text" name="firstName" id="firstName" required value={formData.firstName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                                            </div>
                                            <div>
                                                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">{t('last_name')}</label>
                                                <input type="text" name="lastName" id="lastName" required value={formData.lastName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">{t('email')}</label>
                                            <input type="email" name="email" id="email" required value={formData.email} onChange={handleChange} disabled={!!currentUser} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-100" />
                                        </div>

                                        <div>
                                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">{t('phone')}</label>
                                            <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                                        </div>

                                        <div>
                                            <label htmlFor="cityState" className="block text-sm font-medium text-gray-700">{t('city_state')}</label>
                                            <input type="text" name="cityState" id="cityState" required value={formData.cityState} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                                        </div>

                                        <div>
                                            <label htmlFor="culturalCommunity" className="block text-sm font-medium text-gray-700">{t('cultural_community')}</label>
                                            <select name="culturalCommunity" id="culturalCommunity" required value={formData.culturalCommunity} onChange={handleChange} className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                                                <option value="">Select...</option>
                                                <option value="African American">African American</option>
                                                <option value="Hispanic/Latino">Hispanic/Latino</option>
                                                <option value="Asian/Pacific Islander">Asian/Pacific Islander</option>
                                                <option value="Native American">Native American</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label htmlFor="timeZone" className="block text-sm font-medium text-gray-700">{t('timezone')}</label>
                                            <select name="timeZone" id="timeZone" required value={formData.timeZone} onChange={handleChange} className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                                                <option value="">Select...</option>
                                                <option value="EST">Eastern Standard Time (EST)</option>
                                                <option value="CST">Central Standard Time (CST)</option>
                                                <option value="MST">Mountain Standard Time (MST)</option>
                                                <option value="PST">Pacific Standard Time (PST)</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                                            <button type="submit" disabled={loading} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm">
                                                {loading ? 'Signing up...' : t('sign_up')}
                                            </button>
                                            <button type="button" onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm">
                                                {t('cancel')}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
