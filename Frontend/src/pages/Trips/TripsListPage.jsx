// src/pages/Trips/TripsListPage.jsx
import { useState, useEffect } from 'react';
import SearchBar from '../../components/common/SearchBar';
import TripListItem from '../../components/trips/TripListItem';
import CreateTripModal from '../../components/trips/CreateTripModal';
import { api } from '../../services/api';
import { usePageTitle } from '../../hooks/usePageTitle';
import { formatCurrency } from '../../utils/formatters';

function TripListSkeleton() {
    return (
        <div className="w-full h-24 rounded-2xl bg-gray-200 animate-pulse" />
    );
}

function Section({ title, trips }) {
    return (
        <section>
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
                <span className="text-xs font-semibold text-gray-400">{trips.length} {trips.length === 1 ? 'trip' : 'trips'}</span>
            </div>
            {trips.length === 0 ? (
                <div className="bg-white/60 rounded-2xl border border-dashed border-gray-200 p-6 text-center">
                    <p className="text-sm text-gray-400 italic">No trips found in this category.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {trips.map((trip) => (
                        <TripListItem key={trip.id} trip={trip} />
                    ))}
                </div>
            )}
        </section>
    );
}

function TripsListPage() {
    usePageTitle('My Trips');
    const [trips, setTrips] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('date');
    const [filter, setFilter] = useState('all');
    const [groupBy, setGroupBy] = useState('grouped');
    const [isModalOpen, setIsModalOpen] = useState(false);

    function fetchTrips() {
        setIsLoading(true);
        api.getTrips()
            .then((data) => setTrips(data))
            .finally(() => setIsLoading(false));
    }

    useEffect(() => {
        fetchTrips();
    }, []);

    const enrichedTrips = trips
        .filter((trip) => filter === 'all' || trip.status === filter)
        .filter((trip) =>
            `${trip.title || ''} ${trip.destination_name || ''} ${trip.country || ''}`
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => {
            if (sortBy === 'budget') return Number(b.budget || 0) - Number(a.budget || 0);
            if (sortBy === 'name') return (a.title || '').localeCompare(b.title || '');
            return new Date(a.start_date) - new Date(b.start_date);
        });

    const ongoing = enrichedTrips.filter((t) => t.status === 'ongoing');
    const upcoming = enrichedTrips.filter((t) => t.status === 'upcoming' || t.status === 'planning');
    const completed = enrichedTrips.filter((t) => t.status === 'completed');

    const totalBudget = trips.reduce((sum, t) => sum + Number(t.budget || 0), 0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            {/* Page header */}
            <div className="bg-white/70 backdrop-blur-sm border-b border-white/60 px-4 sm:px-8 py-4">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Trips</h1>
                        <p className="text-sm text-gray-500 mt-0.5">Manage your itineraries and travel budgets</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold text-sm shadow-card hover:shadow-floating transition-all"
                    >
                        + Plan a trip
                    </button>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 flex flex-col gap-6">

                {/* ── Budget Summary Card ── */}
                <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-card grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Total Planned Budget</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalBudget)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Active & Upcoming Trips</p>
                        <p className="text-2xl font-bold text-primary-600 mt-1">{ongoing.length + upcoming.length}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Completed Trips</p>
                        <p className="text-2xl font-bold text-gray-600 mt-1">{completed.length}</p>
                    </div>
                </div>

                {/* Search bar */}
                <SearchBar
                    placeholder="Search your trips by title or destination…"
                    showControls
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onSortChange={setSortBy}
                    onFilterChange={setFilter}
                    onGroupChange={setGroupBy}
                    filterValue={filter}
                    groupValue={groupBy}
                />

                {isLoading ? (
                    <div className="flex flex-col gap-8">
                        {['Ongoing', 'Upcoming', 'Completed'].map((label) => (
                            <section key={label}>
                                <div className="w-28 h-6 rounded-lg bg-gray-200 animate-pulse mb-3" />
                                <div className="flex flex-col gap-3">
                                    {Array.from({ length: 2 }).map((_, i) => (
                                        <TripListSkeleton key={i} />
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col gap-8">
                        {groupBy === 'flat' && <Section title="All Trips" trips={enrichedTrips} />}
                        {groupBy === 'grouped' && (
                            <>
                                <Section title="Ongoing Trips" trips={ongoing} />
                                <Section title="Upcoming Trips" trips={upcoming} />
                                <Section title="Completed Trips" trips={completed} />
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Create Trip Modal */}
            <CreateTripModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onCreated={fetchTrips}
            />
        </div>
    );
}

export default TripsListPage;
