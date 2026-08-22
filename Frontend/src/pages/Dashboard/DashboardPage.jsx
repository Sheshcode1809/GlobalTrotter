// src/pages/Dashboard/DashboardPage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../../components/common/SearchBar';
import Card from '../../components/common/Card';
import TripCard from '../../components/trips/TripCard';
import Loader from '../../components/common/Loader';
import CreateTripModal from '../../components/trips/CreateTripModal';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const mockTrips = [
    { id: '1', name: 'Tokyo & Kyoto Escape', dateRange: 'Oct 10 – Oct 22, 2025', coverImage: null },
    { id: '2', name: 'European Grand Tour', dateRange: 'Dec 1 – Dec 20, 2025', coverImage: null },
    { id: '3', name: 'New York City Break', dateRange: 'Jan 5 – Jan 10, 2026', coverImage: null },
];

function DashboardPage() {
    const { user, isAuthenticated } = useAuth();
    const [trips, setTrips] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadTrips = () => {
        setIsLoading(true);
        if (isAuthenticated) {
            api.getTrips()
                .then((data) => {
                    const formatted = data.map((t) => ({
                        id: t.id,
                        name: t.title || t.name,
                        dateRange: `${t.start_date} – ${t.end_date}`,
                        place: t.destination_name || t.place,
                        coverImage: t.cover_image,
                    }));
                    setTrips(formatted);
                })
                .catch(() => setTrips(mockTrips))
                .finally(() => setIsLoading(false));
        } else {
            setTrips(mockTrips);
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadTrips();
    }, [isAuthenticated]);

    function handleTripCreated() {
        loadTrips();
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top bar inside page */}
            <div className="bg-white border-b border-gray-100 px-4 sm:px-8 py-3 flex items-center justify-between">
                <span className="text-lg font-bold text-primary-600 tracking-tight">
                    GlobeTrotter {user?.first_name ? `| Welcome, ${user.first_name}` : ''}
                </span>
                <Link
                    to="/profile"
                    className="w-9 h-9 rounded-full border-2 border-gray-300 flex items-center justify-center
            text-gray-500 hover:border-primary-500 hover:text-primary-600 transition-colors"
                    aria-label="Profile / Settings"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0
                002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0
                001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0
                00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0
                00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0
                00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0
                00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0
                001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                        />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </Link>
            </div>

            <div className="px-4 sm:px-8 py-6 flex flex-col gap-6">
                {/* Banner Image */}
                <div
                    className="w-full h-52 rounded-xl bg-gradient-to-r from-primary-600 to-primary-400
          flex items-center justify-center text-white"
                >
                    <div className="text-center">
                        <p className="text-2xl font-bold tracking-wide opacity-90">
                            {user?.first_name ? `Welcome back, ${user.first_name}!` : 'GlobeTrotter'}
                        </p>
                        <p className="text-sm opacity-70 mt-1">Discover your next adventure and manage your trips</p>
                    </div>
                </div>

                {/* Search + controls bar */}
                <SearchBar placeholder="Search destinations, trips…" showControls />

                {/* Top Regional Selections */}
                <section>
                    <h2 className="text-base font-semibold text-gray-800 mb-3">Top Regional Selections</h2>
                    <div className="flex gap-4 overflow-x-auto pb-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="flex-shrink-0 w-28 aspect-square">
                                <Card />
                            </div>
                        ))}
                    </div>
                </section>

                {/* Saved Trips */}
                <section>
                    <h2 className="text-base font-semibold text-gray-800 mb-3">
                        {isAuthenticated ? 'My Saved Trips' : 'Previous Trips'}
                    </h2>
                    {isLoading ? (
                        <Loader label="Loading your trips…" />
                    ) : trips.length === 0 ? (
                        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center">
                            <p className="text-gray-500 font-medium">No trips planned yet!</p>
                            <p className="text-xs text-gray-400 mt-1">Click "+ Plan a trip" below to start planning your next journey.</p>
                        </div>
                    ) : (
                        <div className="flex gap-4 overflow-x-auto pb-1">
                            {trips.map((trip) => (
                                <TripCard key={trip.id} trip={trip} />
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Floating "+ Plan a trip" FAB */}
            <button
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-primary-600 hover:bg-primary-700
          text-white font-semibold text-sm px-5 py-3 rounded-full shadow-lg hover:shadow-xl
          transition-all duration-150 active:scale-95"
                aria-label="Plan a new trip"
            >
                <span className="text-lg leading-none">+</span>
                <span>Plan a trip</span>
            </button>

            {/* Create Trip Modal */}
            <CreateTripModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onCreated={handleTripCreated}
            />
        </div>
    );
}

export default DashboardPage;
