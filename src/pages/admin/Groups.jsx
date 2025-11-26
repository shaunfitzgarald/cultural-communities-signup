import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminGroups() {
    const { currentUser } = useAuth();
    const [groupsData, setGroupsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentGroup, setCurrentGroup] = useState(null); // null for Add, object for Edit

    // Initial Seed Data
    const seedData = [
        { title: "Monday Men's ENGLISH", time: "6:00pm PST", endTime: "8:00pm PST", startDate: "10/20/2025", endDate: "08/20/2026", filled: 4, total: 15, waitlist: 0, members: [] },
        { title: "Monday Women's JAPANESE", time: "7:00pm PST", endTime: "9:00pm PST", startDate: "11/03/2025", endDate: "09/03/2026", filled: 15, total: 15, waitlist: 2, members: [] },
        { title: "Monday Men's JAPANESE", time: "7:00pm PST", endTime: "9:00pm PST", startDate: "11/03/2025", endDate: "09/03/2026", filled: 7, total: 15, waitlist: 0, members: [] },
        { title: "Tuesday Women's ENGLISH", time: "6:00pm PST", endTime: "8:00pm PST", startDate: "10/21/2025", endDate: "08/21/2026", filled: 15, total: 15, waitlist: 11, members: [] },
        { title: "Wednesday Men's ENGLISH", time: "6:00pm EST", endTime: "8:00pm EST", startDate: "10/22/2025", endDate: "08/22/2026", filled: 4, total: 15, waitlist: 0, members: [] },
        { title: "Wednesday Women's ENGLISH", time: "7:00pm EST", endTime: "9:00pm EST", startDate: "10/22/2025", endDate: "08/22/2026", filled: 15, total: 15, waitlist: 11, members: [] },
        { title: "Thursday Women's JAPANESE", time: "6:00 PST", endTime: "8:00pm PST", startDate: "11/06/2025", endDate: "09/06/2026", filled: 12, total: 15, waitlist: 0, members: [] },
        { title: "Todos los grupos de español", time: "Varies", endTime: "Varies", startDate: "TBD", endDate: "TBD", filled: 14, total: 60, waitlist: 0, isSpanish: true, members: [] },
        { title: "Waiting List", time: "N/A", endTime: "N/A", startDate: "N/A", endDate: "N/A", filled: 3, total: 40, waitlist: 0, isWaitlist: true, members: [] }
    ];

    const fetchGroups = async () => {
        try {
            setLoading(true);
            const querySnapshot = await getDocs(collection(db, "groups"));
            const groups = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setGroupsData(groups);
        } catch (error) {
            console.error("Error fetching groups:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    const seedDatabase = async () => {
        if (!window.confirm("This will add default groups to the database. Continue?")) return;
        try {
            const batch = writeBatch(db);
            seedData.forEach(group => {
                const docRef = doc(collection(db, "groups"));
                batch.set(docRef, group);
            });
            await batch.commit();
            alert("Database seeded successfully!");
            fetchGroups();
        } catch (error) {
            console.error("Error seeding database:", error);
            alert("Failed to seed database. User: " + (currentUser ? currentUser.uid : 'None') + ". Error: " + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this group?")) return;
        try {
            await deleteDoc(doc(db, "groups", id));
            fetchGroups();
        } catch (error) {
            console.error("Error deleting group:", error);
            alert("Failed to delete group: " + error.message);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const groupData = {
            title: formData.get('title'),
            language: formData.getAll('language'), // Capture all selected checkboxes
            gender: formData.get('gender'),
            day: formData.get('day'),
            startDate: formData.get('startDate'),
            endDate: formData.get('endDate'),
            time: formData.get('time'),
            endTime: formData.get('endTime'),
            total: parseInt(formData.get('total')),
            filled: parseInt(formData.get('filled')),
            waitlist: parseInt(formData.get('waitlist')),
            members: currentGroup?.members || []
        };

        try {
            if (currentGroup) {
                // Update
                await updateDoc(doc(db, "groups", currentGroup.id), groupData);
            } else {
                // Add
                await addDoc(collection(db, "groups"), groupData);
            }
            setIsModalOpen(false);
            fetchGroups();
        } catch (error) {
            console.error("Error saving group:", error);
            alert("Failed to save group: " + error.message);
        }
    };

    const openModal = (group = null) => {
        setCurrentGroup(group);
        setIsModalOpen(true);
    };

    const filteredGroups = groupsData.filter(group =>
        group.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Manage Groups</h1>
                        <p className="mt-2 text-sm text-gray-600">
                            Create, edit, and manage cultural community groups.
                        </p>
                    </div>
                    <div className="mt-4 md:mt-0 flex space-x-3">
                        <button
                            onClick={seedDatabase}
                            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                        >
                            <svg className="-ml-1 mr-2 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                            </svg>
                            Seed Data
                        </button>
                        <button
                            onClick={() => openModal()}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                        >
                            <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Add Group
                        </button>
                    </div>
                </div>

                {/* Toolbar & Search */}
                <div className="bg-white rounded-t-xl shadow-sm border-b border-gray-200 p-4">
                    <div className="relative max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                            placeholder="Search groups..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Custom Table */}
                <div className="bg-white rounded-b-xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Group Title</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {loading ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">Loading groups...</td>
                                    </tr>
                                ) : filteredGroups.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">No groups found.</td>
                                    </tr>
                                ) : (
                                    filteredGroups.map((group) => {
                                        const percentage = group.total > 0 ? Math.min(100, Math.round((group.filled / group.total) * 100)) : 0;
                                        let colorClass = 'bg-green-500';
                                        if (percentage >= 100) colorClass = 'bg-red-500';
                                        else if (percentage >= 80) colorClass = 'bg-yellow-500';

                                        return (
                                            <tr key={group.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{group.title}</div>
                                                    <div className="text-xs text-gray-500">ID: {group.id}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900 font-medium">{group.time}</div>
                                                    <div className="text-xs text-gray-500">
                                                        {group.startDate} - {group.endDate}
                                                    </div>
                                                    {group.endTime && <div className="text-xs text-gray-400">Ends at {group.endTime}</div>}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap align-middle">
                                                    <div className="w-full max-w-xs mx-auto">
                                                        <div className="flex justify-between text-xs mb-1">
                                                            <span className="text-gray-600 font-medium">{group.filled} / {group.total}</span>
                                                            <span className="font-bold text-gray-800">{percentage}%</span>
                                                        </div>
                                                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                                                            <div className={`${colorClass} h-full rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
                                                        </div>
                                                        {group.waitlist > 0 && (
                                                            <div className="text-xs text-red-600 mt-1 font-bold text-center">Waitlist: {group.waitlist}</div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <button
                                                        onClick={() => openModal(group)}
                                                        className="text-indigo-600 hover:text-indigo-900 mr-4 transition-colors"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(group.id)}
                                                        className="text-red-600 hover:text-red-900 transition-colors"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setIsModalOpen(false)}></div>

                        {/* This element is to trick the browser into centering the modal contents. */}
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                        <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <form onSubmit={handleSave}>
                                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                    <div className="sm:flex sm:items-start">
                                        <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                            <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                                                {currentGroup ? 'Edit Group' : 'Add New Group'}
                                            </h3>
                                            <div className="mt-4 grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-2">
                                                <div>
                                                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">Group Title</label>
                                                    <input type="text" name="title" id="title" required defaultValue={currentGroup?.title} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border" />
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">Languages</label>
                                                    <div className="flex flex-wrap gap-4">
                                                        {['English', 'Spanish', 'Japanese'].map((lang) => (
                                                            <div key={lang} className="flex items-center">
                                                                <input
                                                                    id={`lang-${lang}`}
                                                                    name="language"
                                                                    type="checkbox"
                                                                    value={lang}
                                                                    defaultChecked={
                                                                        Array.isArray(currentGroup?.language)
                                                                            ? currentGroup.language.includes(lang)
                                                                            : currentGroup?.language === lang
                                                                    }
                                                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                                />
                                                                <label htmlFor={`lang-${lang}`} className="ml-2 block text-sm text-gray-900">
                                                                    {lang}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div>
                                                    <label htmlFor="gender" className="block text-sm font-medium text-gray-700">Gender</label>
                                                    <select name="gender" id="gender" defaultValue={currentGroup?.gender || 'All'} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border">
                                                        <option value="All">All</option>
                                                        <option value="Men's">Men's</option>
                                                        <option value="Women's">Women's</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label htmlFor="day" className="block text-sm font-medium text-gray-700">Day</label>
                                                    <select name="day" id="day" defaultValue={currentGroup?.day || 'Monday'} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border">
                                                        <option value="Monday">Monday</option>
                                                        <option value="Tuesday">Tuesday</option>
                                                        <option value="Wednesday">Wednesday</option>
                                                        <option value="Thursday">Thursday</option>
                                                        <option value="Friday">Friday</option>
                                                        <option value="Saturday">Saturday</option>
                                                        <option value="Sunday">Sunday</option>
                                                        <option value="Varies">Varies</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
                                                    <input type="text" name="startDate" id="startDate" placeholder="MM/DD/YYYY" defaultValue={currentGroup?.startDate} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border" />
                                                </div>
                                                <div>
                                                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date</label>
                                                    <input type="text" name="endDate" id="endDate" placeholder="MM/DD/YYYY" defaultValue={currentGroup?.endDate} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border" />
                                                </div>
                                                <div>
                                                    <label htmlFor="time" className="block text-sm font-medium text-gray-700">Start Time</label>
                                                    <input type="text" name="time" id="time" required placeholder="e.g. 6:00pm PST" defaultValue={currentGroup?.time} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border" />
                                                </div>
                                                <div>
                                                    <label htmlFor="endTime" className="block text-sm font-medium text-gray-700">End Time</label>
                                                    <input type="text" name="endTime" id="endTime" placeholder="e.g. 8:00pm PST" defaultValue={currentGroup?.endTime} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border" />
                                                </div>
                                                <div className="sm:col-span-2 border-t border-gray-200 pt-4 mt-2">
                                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Capacity Management</h4>
                                                </div>
                                                <div>
                                                    <label htmlFor="total" className="block text-sm font-medium text-gray-700">Total Capacity</label>
                                                    <input type="number" name="total" id="total" required defaultValue={currentGroup?.total} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border" />
                                                </div>
                                                <div>
                                                    <label htmlFor="filled" className="block text-sm font-medium text-gray-700">Filled Spots</label>
                                                    <input type="number" name="filled" id="filled" defaultValue={currentGroup?.filled || 0} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border" />
                                                </div>
                                                <div>
                                                    <label htmlFor="waitlist" className="block text-sm font-medium text-gray-700">Waitlist</label>
                                                    <input type="number" name="waitlist" id="waitlist" defaultValue={currentGroup?.waitlist || 0} className="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                    <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm">
                                        {currentGroup ? 'Save Changes' : 'Create Group'}
                                    </button>
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
