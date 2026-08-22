// src/pages/Profile/ProfilePage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import TripCard from '../../components/trips/TripCard';
import Loader from '../../components/common/Loader';
import { api } from '../../services/api';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useAuth } from '../../context/AuthContext';

function AvatarInitials({ firstName, lastName }) {
    const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || '?';
    return (
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-accent-500
                        flex items-center justify-center shadow-floating">
            <span className="text-3xl font-bold text-white">{initials}</span>
        </div>
    );
}

function ProfilePage() {
    usePageTitle('Profile');
    const { user: authUser, updateProfile } = useAuth();
    const [trips, setTrips] = useState([]);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editedUser, setEditedUser] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setIsLoading(true);
        if (authUser) {
            setEditedUser({
                firstName: authUser.first_name || authUser.firstName || '',
                lastName: authUser.last_name || authUser.lastName || '',
                email: authUser.email || '',
                city: authUser.city || '',
                country: authUser.country || '',
                phoneNumber: authUser.phone_number || authUser.phone || '',
            });
        }
        api.getTrips()
            .then((tripsData) => {
                const formatted = tripsData.map((t) => ({
                    id: t.id,
                    name: t.title || t.name,
                    dateRange: `${t.start_date} – ${t.end_date}`,
                    place: t.destination_name || t.place,
                    status: t.status,
                }));
                setTrips(formatted);
            })
            .catch(() => setTrips([]))
            .finally(() => setIsLoading(false));
    }, [authUser]);

    async function handleSave() {
        setIsSaving(true);
        try {
            await updateProfile({
                first_name: editedUser.firstName,
                last_name: editedUser.lastName,
                city: editedUser.city,
                country: editedUser.country,
                phone_number: editedUser.phoneNumber,
            });
            setIsEditMode(false);
        } catch {
            alert('Failed to update profile. Please try again.');
        } finally {
            setIsSaving(false);
        }
    }

    function handleCancel() {
        if (authUser) {
            setEditedUser({
                firstName: authUser.first_name || authUser.firstName || '',
                lastName: authUser.last_name || authUser.lastName || '',
                email: authUser.email || '',
                city: authUser.city || '',
                country: authUser.country || '',
                phoneNumber: authUser.phone_number || authUser.phone || '',
            });
        }
        setIsEditMode(false);
    }

    const set = (field) => (e) =>
        setEditedUser((prev) => ({ ...prev, [field]: e.target.value }));

    const preplannedTrips = trips.filter((t) => t.status === 'upcoming' || t.status === 'planning');
    const previousTrips = trips.filter((t) => t.status === 'completed');

    const viewInputClass =
        'w-full px-3 py-2 border border-transparent rounded-xl text-sm text-gray-700 bg-gray-50 cursor-default';
    const editInputClass =
        'w-full px-3 py-2 border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition';

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            {/* Page header */}
            <div className="bg-white/70 backdrop-blur-sm border-b border-white/60 px-4 sm:px-8 py-4">
                <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
            </div>

            {isLoading ? (
                <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12">
                    <Loader label="Loading your profile…" />
                </div>
            ) : (
                <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 flex flex-col gap-8">

                    {/* ── User details card ── */}
                    <div className="bg-white border border-gray-100 rounded-2xl shadow-card p-6">
                        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6">
                            {/* Avatar */}
                            <div className="flex justify-center md:justify-start">
                                <AvatarInitials
                                    firstName={editedUser?.firstName}
                                    lastName={editedUser?.lastName}
                                />
                            </div>

                            {/* Details */}
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between mb-1">
                                    <h2 className="text-xl font-semibold text-gray-900">User Details</h2>
                                    <div className="flex gap-2">
                                        {isEditMode ? (
                                            <>
                                                <button
                                                    onClick={handleCancel}
                                                    className="px-4 py-1.5 text-sm font-medium text-gray-600
                                                               bg-white border border-gray-200 rounded-xl
                                                               hover:border-gray-300 hover:bg-gray-50 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleSave}
                                                    disabled={isSaving}
                                                    className="px-4 py-1.5 text-sm font-semibold text-white
                                                               bg-gradient-to-r from-primary-600 to-primary-500
                                                               hover:from-primary-700 hover:to-primary-600
                                                               rounded-xl shadow-card hover:shadow-floating
                                                               transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50"
                                                >
                                                    {isSaving ? 'Saving…' : 'Save'}
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                onClick={() => setIsEditMode(true)}
                                                className="px-4 py-1.5 text-sm font-medium text-primary-600
                                                           bg-white border border-primary-200 rounded-xl
                                                           hover:border-primary-400 hover:bg-primary-50 transition-colors"
                                            >
                                                Edit
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {[
                                        { label: 'First Name', field: 'firstName', type: 'text' },
                                        { label: 'Last Name', field: 'lastName', type: 'text' },
                                        { label: 'Email', field: 'email', type: 'email', disabled: true },
                                        { label: 'Phone Number', field: 'phoneNumber', type: 'text' },
                                        { label: 'City', field: 'city', type: 'text' },
                                        { label: 'Country', field: 'country', type: 'text' },
                                    ].map(({ label, field, type, disabled }) => (
                                        <div key={field}>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                                            <input
                                                type={type}
                                                value={editedUser?.[field] || ''}
                                                onChange={set(field)}
                                                disabled={!isEditMode || disabled}
                                                className={isEditMode && !disabled ? editInputClass : viewInputClass}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Preplanned Trips ── */}
                    <section>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Preplanned Trips</h2>
                        {preplannedTrips.length === 0 ? (
                            <p className="text-sm text-gray-400 italic py-4">No upcoming trips planned yet.</p>
                        ) : (
                            <div className="flex gap-4 overflow-x-auto pb-2">
                                {preplannedTrips.map((trip) => (
                                    <div key={trip.id} className="flex-shrink-0 flex flex-col gap-2">
                                        <TripCard trip={trip} />
                                        <Link
                                            to={`/trips/${trip.id}`}
                                            className="block text-center py-2 px-4 text-xs font-semibold
                                                       bg-gradient-to-r from-primary-600 to-primary-500
                                                       hover:from-primary-700 hover:to-primary-600
                                                       text-white rounded-xl shadow-card hover:shadow-floating
                                                       transition-all duration-200 hover:-translate-y-0.5"
                                        >
                                            View Trip →
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* ── Previous Trips ── */}
                    <section>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Previous Trips</h2>
                        {previousTrips.length === 0 ? (
                            <p className="text-sm text-gray-400 italic py-4">No completed trips yet.</p>
                        ) : (
                            <div className="flex gap-4 overflow-x-auto pb-2">
                                {previousTrips.map((trip) => (
                                    <div key={trip.id} className="flex-shrink-0 flex flex-col gap-2">
                                        <TripCard trip={trip} />
                                        <Link
                                            to={`/trips/${trip.id}`}
                                            className="block text-center py-2 px-4 text-xs font-medium
                                                       bg-white border border-gray-200 text-gray-700
                                                       hover:border-gray-300 hover:bg-gray-50
                                                       rounded-xl transition-colors"
                                        >
                                            View Trip →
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
