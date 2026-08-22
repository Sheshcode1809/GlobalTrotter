// src/pages/Trips/TripsListPage.jsx
import { useState, useEffect } from 'react';
import SearchBar from '../../components/common/SearchBar';
import TripListItem from '../../components/trips/TripListItem';
import { api } from '../../services/api';
import { usePageTitle } from '../../hooks/usePageTitle';
import { mockTrips } from '../../data/mockData';

// Skeleton placeholder shaped like a TripListItem
function TripListSkeleton() {
    return (
        <div className="w-full h-[72px] rounded-2xl bg-gray-200 animate-pulse" />
    );
}

function Section({ title, trips }) {
    return (
        <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">{title}</h2>
            {trips.length === 0 ? (
                <p className="text-sm text-gray-400 italic py-4">No trips here yet.</p>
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

    useEffect(() => {
        setIsLoading(true);
        api.getTrips()
            .then((data) => setTrips(data))
            .finally(() => setIsLoading(false));
    }, []);

    const enrichedTrips = trips
        .filter((trip) => filter === 'all' || trip.status === filter)
        .filter((trip) => `${trip.title} ${trip.destination_name} ${trip.country}`.toLowerCase().includes(searchQuery.toLowerCase()))
        .sort((a, b) => {
            if (sortBy === 'budget') return Number(b.budget) - Number(a.budget);
            if (sortBy === 'name') return a.title.localeCompare(b.title);
            return new Date(a.start_date) - new Date(b.start_date);
        });

    const ongoing = enrichedTrips.filter((t) => t.status === 'ongoing');
    const upcoming = enrichedTrips.filter((t) => t.status === 'upcoming');
    const completed = enrichedTrips.filter((t) => t.status === 'completed');

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            {/* Page header */}
            <div className="bg-white/70 backdrop-blur-sm border-b border-white/60 px-4 sm:px-8 py-4">
                <h1 className="text-3xl font-bold text-gray-900">My Trips</h1>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 flex flex-col gap-6">
                {/* Search bar */}
                <SearchBar
                    placeholder="Search your trips…"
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
                        {groupBy === 'grouped' && <>
                        <Section title="Ongoing" trips={ongoing} />
                        <Section title="Upcoming" trips={upcoming} />
                        <Section title="Completed" trips={completed} />
                        </>}
                    </div>
                )}
            </div>
        </div>
    );
}

export default TripsListPage;
