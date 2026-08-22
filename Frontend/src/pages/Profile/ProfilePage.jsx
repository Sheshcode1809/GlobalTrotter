// src/pages/Profile/ProfilePage.jsx
// Matches wireframe Screen 7: User Profile Page
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import TripCard from '../../components/trips/TripCard';
import Loader from '../../components/common/Loader';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const mockUser = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '555-0123',
    city: 'San Francisco',
    country: 'USA',
};

const mockTrips = [
    { id: '1', name: 'Tokyo & Kyoto Escape', startDate: '2026-03-10', endDate: '2026-03-22', dateRange: 'Mar 10 – Mar 22, 2026' },
    { id: '2', name: 'European Grand Tour', startDate: '2026-12-01', endDate: '2026-12-20', dateRange: 'Dec 1 – Dec 20, 2026' },
    { id: '3', name: 'New York City Break', startDate: '2025-01-05', endDate: '2025-01-10', dateRange: 'Jan 5 – Jan 10, 2025' },
];

function getTripStatus(trip, today = new Date()) {
    const startDateStr = trip.startDate || trip.start_date;
    const endDateStr = trip.endDate || trip.end_date;
    if (!startDateStr || !endDateStr) return 'upcoming';

    const start = new Date(startDateStr + 'T00:00:00');
    const end = new Date(endDateStr + 'T00:00:00');
    const todayNorm = new Date(today);
    todayNorm.setHours(0, 0, 0, 0);

    if (todayNorm < start) return 'upcoming';
    if (todayNorm > end) return 'completed';
    return 'ongoing';
}

function ProfilePage() {
    const { user: authUser, isAuthenticated } = useAuth();
    const [user, setUser] = useState(null);
    const [trips, setTrips] = useState([]);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editedUser, setEditedUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        const userData = authUser
            ? {
                  firstName: authUser.first_name,
                  lastName: authUser.last_name,
                  email: authUser.email,
                  phone: authUser.phone_number,
                  city: authUser.city,
                  country: authUser.country,
              }
            : mockUser;

        setUser(userData);
        setEditedUser(userData);

        if (isAuthenticated) {
            api.getTrips()
                .then((data) => {
                    const formatted = data.map((t) => ({
                        id: t.id,
                        name: t.name,
                        startDate: t.start_date,
                        endDate: t.end_date,
                        dateRange: `${t.start_date} – ${t.end_date}`,
                        place: t.place,
                    }));
                    setTrips(formatted.length > 0 ? formatted : mockTrips);
                })
                .catch(() => setTrips(mockTrips))
                .finally(() => setIsLoading(false));
        } else {
            setTrips(mockTrips);
            setIsLoading(false);
        }
    }, [authUser, isAuthenticated]);

    function handleEditToggle() {
        if (isEditMode) {
            setUser(editedUser);
        }
        setIsEditMode(!isEditMode);
    }

    function handleCancel() {
        setEditedUser(user);
        setIsEditMode(false);
    }

    const set = (field) => (e) =>
        setEditedUser((prev) => ({ ...prev, [field]: e.target.value }));

    // Bucket trips by status
    const enrichedTrips = trips.map((trip) => ({
        ...trip,
        status: getTripStatus(trip),
    }));
    const preplannedTrips = enrichedTrips.filter((t) => t.status === 'upcoming');
    const previousTrips = enrichedTrips.filter((t) => t.status === 'completed');

    const inputClass = isEditMode
        ? 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500'
        : 'w-full px-3 py-2 border border-transparent rounded-lg text-sm text-gray-700 bg-gray-50 cursor-default';

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Page header */}
            <div className="bg-white border-b border-gray-100 px-4 sm:px-8 py-4">
                <h1 className="text-xl font-bold text-gray-900">Profile</h1>
            </div>

            {isLoading ? (
                <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12">
                    <Loader label="Loading your profile…" />
                </div>
            ) : (
                <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 flex flex-col gap-8">
                    {/* Top section: User info */}
                    <div className="bg-white border border-gray-200 rounded-xl p-6">
                        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6">
                            {/* Profile photo */}
                            <div className="flex justify-center md:justify-start">
                                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center">
                                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                        />
                                    </svg>
                                </div>
                            </div>

                            {/* Details card */}
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between mb-2">
                                    <h2 className="text-lg font-semibold text-gray-900">User Details</h2>
                                    <div className="flex gap-2">
                                        {isEditMode ? (
                                            <>
                                                <button
                                                    onClick={handleCancel}
                                                    className="px-4 py-1.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleEditToggle}
                                                    className="px-4 py-1.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
                                                >
                                                    Save
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                onClick={handleEditToggle}
                                                className="px-4 py-1.5 text-sm font-medium text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
                                            >
                                                Edit
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">First Name</label>
                                        <input
                                            type="text"
                                            value={editedUser?.firstName || ''}
                                            onChange={set('firstName')}
                                            disabled={!isEditMode}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">Last Name</label>
                                        <input
                                            type="text"
                                            value={editedUser?.lastName || ''}
                                            onChange={set('lastName')}
                                            disabled={!isEditMode}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
                                        <input
                                            type="email"
                                            value={editedUser?.email || ''}
                                            onChange={set('email')}
                                            disabled={!isEditMode}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">Phone</label>
                                        <input
                                            type="tel"
                                            value={editedUser?.phone || ''}
                                            onChange={set('phone')}
                                            disabled={!isEditMode}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">City</label>
                                        <input
                                            type="text"
                                            value={editedUser?.city || ''}
                                            onChange={set('city')}
                                            disabled={!isEditMode}
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">Country</label>
                                        <input
                                            type="text"
                                            value={editedUser?.country || ''}
                                            onChange={set('country')}
                                            disabled={!isEditMode}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Preplanned Trips section */}
                    <section>
                        <h2 className="text-base font-semibold text-gray-800 mb-3">Preplanned Trips</h2>
                        {preplannedTrips.length === 0 ? (
                            <p className="text-sm text-gray-400 italic py-4">No upcoming trips planned yet.</p>
                        ) : (
                            <div className="flex gap-4 overflow-x-auto pb-2">
                                {preplannedTrips.map((trip) => (
                                    <div key={trip.id} className="flex-shrink-0 w-64">
                                        <TripCard trip={trip} />
                                        <Link
                                            to={`/trips/${trip.id}`}
                                            className="block mt-2 w-full text-center py-2 px-4 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
                                        >
                                            View
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Previous Trips section */}
                    <section>
                        <h2 className="text-base font-semibold text-gray-800 mb-3">Previous Trips</h2>
                        {previousTrips.length === 0 ? (
                            <p className="text-sm text-gray-400 italic py-4">No completed trips yet.</p>
                        ) : (
                            <div className="flex gap-4 overflow-x-auto pb-2">
                                {previousTrips.map((trip) => (
                                    <div key={trip.id} className="flex-shrink-0 w-64">
                                        <TripCard trip={trip} />
                                        <Link
                                            to={`/trips/${trip.id}`}
                                            className="block mt-2 w-full text-center py-2 px-4 bg-gray-600 hover:bg-gray-700 text-white text-sm font-medium rounded-lg transition-colors"
                                        >
                                            View
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            )}
        </div>
    );
}

export default ProfilePage;
