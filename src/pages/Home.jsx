import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import SignupForm from '../components/SignupForm';

import { db } from '../firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

const Home = () => {
    const { t } = useTranslation();
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        const fetchGroups = async () => {
            try {
                const q = query(collection(db, "groups"), orderBy("title"));
                const querySnapshot = await getDocs(q);
                const fetchedGroups = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setGroups(fetchedGroups);
            } catch (error) {
                console.error("Error fetching groups:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchGroups();
    }, []);

    return (
        <div className="space-y-8">
            <div className="text-center max-w-3xl mx-auto">
                <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                    {t('welcome')}
                </h2>
                <p className="mt-4 text-lg text-gray-500">
                    {t('description')}
                </p>
                <p className="mt-2 text-md text-indigo-600 font-medium">
                    {t('spanish_note')}
                </p>
            </div>

            {loading ? (
                <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <p className="mt-2 text-gray-500">Loading groups...</p>
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
                    {groups.map((group) => {
                        const isFull = group.filled >= group.total;

                        return (
                            <div key={group.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-300 border border-gray-100 flex flex-col">
                                <div className="px-4 py-5 sm:p-6 flex-grow">
                                    <h3 className="text-lg leading-6 font-bold text-gray-900">
                                        {group.title}
                                    </h3>
                                    <div className="mt-2 text-sm text-gray-500 space-y-1">
                                        <p className="font-medium text-indigo-600">{group.startDate}</p>
                                        <p>{group.time}</p>
                                    </div>

                                    <div className="mt-4">
                                        <div className="relative pt-1">
                                            <div className="flex mb-2 items-center justify-between">
                                                <div>
                                                    <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-indigo-600 bg-indigo-200">
                                                        {isFull ? 'Full' : 'Open'}
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-xs font-semibold inline-block text-indigo-600">
                                                        {Math.round((group.filled / group.total) * 100)}%
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-indigo-200">
                                                <div style={{ width: `${(group.filled / group.total) * 100}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-500"></div>
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-500 text-center">
                                            {isFull
                                                ? t('all_slots_filled', { total: group.total })
                                                : t('slots_filled', { count: group.filled, total: group.total })}
                                        </p>
                                        {group.waitlist > 0 && (
                                            <p className="text-xs text-red-500 text-center font-medium mt-1">
                                                {t('waitlist_count', { count: group.waitlist })}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="px-4 py-4 bg-gray-50 border-t border-gray-100">
                                    <button
                                        onClick={() => setSelectedGroup(group)}
                                        className={`w-full inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm ${isFull ? 'bg-gray-400 hover:bg-gray-500' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                                    >
                                        {isFull ? t('join_waitlist') : t('signup')}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {selectedGroup && (
                <SignupForm
                    group={selectedGroup}
                    onClose={() => setSelectedGroup(null)}
                />
            )}
        </div>
    );
};

export default Home;
