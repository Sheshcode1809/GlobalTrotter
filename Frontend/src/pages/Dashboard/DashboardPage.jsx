// src/pages/Dashboard/DashboardPage.jsx
import { useState, useEffect } from 'react';
import SearchBar from '../../components/common/SearchBar';
import TripCard from '../../components/trips/TripCard';
import CreateTripModal from '../../components/trips/CreateTripModal';
import DestinationModal from '../../components/common/DestinationModal';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import { api } from '../../services/api';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useToast } from '../../components/common/Toast';
import { mockRegions } from '../../data/mockData';
import { getEstimatedBudget } from '../../utils/estimatedBudget';

// ── Skeleton loaders ──────────────────────────────────────────────────────────
function RegionSkeleton() {
    return (
        <div className="flex-shrink-0 w-36 h-36 rounded-2xl bg-gray-200 animate-pulse" />
    );
}

function TripCardSkeleton() {
    return (
        <div className="flex-shrink-0 w-56 h-40 rounded-2xl bg-gray-200 animate-pulse" />
    );
}

// ── Regional photo card ───────────────────────────────────────────────────────
function RegionCard({ region, onClick }) {
    const imgSrc = region.image_url || `https://picsum.photos/seed/${region.id || region.name}/400/400`;
    const budgetInfo = getEstimatedBudget(region);
    return (
        <button
            className="group flex-shrink-0 w-36 h-36 rounded-2xl overflow-hidden
                       shadow-card hover:shadow-card-hover hover:-translate-y-0.5
                       transition-all duration-200 focus:outline-none focus:ring-2
                       focus:ring-primary-500 focus:ring-offset-2 relative text-left"
            aria-label={`Explore ${region.name}`}
            onClick={onClick}
        >
            <ImageWithFallback
                src={imgSrc}
                alt={region.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {/* gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            
            {/* Top budget badge */}
            <div className="absolute top-2 right-2">
                <span className="bg-black/40 backdrop-blur-md border border-white/30 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                    {budgetInfo.formattedAmount}
                </span>
            </div>

            {/* city label */}
            <div className="absolute bottom-2.5 left-3 right-2">
                <p className="text-white font-semibold text-sm leading-tight truncate">{region.name}</p>
                <p className="text-white/75 text-xs truncate">{region.region_name || region.country || 'Destination'}</p>
            </div>
        </button>
    );
}

// ── Page ─────────────────────────────────────────────────────────────────────
function DashboardPage() {
    usePageTitle('Dashboard');
    const { showToast } = useToast();
    const [trips, setTrips] = useState([]);
    const [destinations, setDestinations] = useState(mockRegions);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDestination, setSelectedDestination] = useState(null);
    const [prefillDestination, setPrefillDestination] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('date');
    const [groupBy, setGroupBy] = useState('grouped');

    useEffect(() => {
        setIsLoading(true);
        Promise.all([
            api.getTrips().catch(() => []),
            api.getDestinations().catch(() => mockRegions),
        ])
            .then(([tripsData, destsData]) => {
                setTrips(tripsData);
                if (destsData && destsData.length > 0) {
                    setDestinations(destsData);
                }
            })
            .finally(() => setIsLoading(false));
    }, []);

    function handleTripCreated(newTrip) {
        const synthetic = {
            ...newTrip,
            coverImageSeed: newTrip.destination_name?.toLowerCase().replace(/\s+/g, '-') || 'trip',
        };
        setTrips((prev) => [synthetic, ...prev]);
        showToast('✈️ Trip created successfully!');
    }

    function handleRegionClick(region) {
        setSelectedDestination(region);
    }

    function handlePlanFromDestination(planData) {
        setPrefillDestination(planData);
        setIsModalOpen(true);
    }

    function handlePlanCustomCity() {
        setPrefillDestination({ destinationName: searchQuery.trim(), country: 'Custom Location' });
        setIsModalOpen(true);
    }

    const query = searchQuery.trim().toLowerCase();

    const visibleRegions = destinations.filter((region) =>
        region.name.toLowerCase().includes(query) ||
        (region.region_name && region.region_name.toLowerCase().includes(query)) ||
        (region.description && region.description.toLowerCase().includes(query))
    );

    const filteredTrips = trips.filter((trip) =>
        !query ||
        (trip.title && trip.title.toLowerCase().includes(query)) ||
        (trip.destination_name && trip.destination_name.toLowerCase().includes(query)) ||
        (trip.country && trip.country.toLowerCase().includes(query))
    );

    const sortedTrips = [...filteredTrips].sort((a, b) => {
        if (sortBy === 'budget') return Number(b.budget || 0) - Number(a.budget || 0);
        if (sortBy === 'name') return (a.title || a.name || '').localeCompare(b.title || b.name || '');
        return new Date(a.start_date) - new Date(b.start_date);
    });

    const groupedTrips = ['ongoing', 'upcoming', 'completed'].map((status) => ({
        status,
        trips: sortedTrips.filter((trip) => (trip.status || 'upcoming') === status),
    }));

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 relative overflow-x-hidden">

            {/* Soft radial glow behind banner */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px]
                            bg-primary-400 opacity-[0.12] blur-3xl rounded-full -z-10 pointer-events-none" />

            {/* ── Top bar inside page (below global Navbar) ── */}
            <div className="bg-white/70 backdrop-blur-sm border-b border-white/60 px-4 sm:px-8 py-3 flex items-center justify-between">
                <span className="text-lg font-bold text-primary-600 tracking-tight">GlobeTrotter</span>
            </div>

            <div className="px-4 sm:px-8 py-6 flex flex-col gap-8">

                {/* ── Hero Banner ── */}
                <div className="relative w-full h-52 rounded-2xl overflow-hidden shadow-card">
                    <ImageWithFallback
                        src="https://picsum.photos/seed/india-travel/1200/400"
                        alt="Discover your next adventure"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-800/75 via-primary-700/50 to-transparent" />
                    <div className="absolute inset-0 flex flex-col justify-center pl-8">
                        <p className="text-white/80 text-sm font-medium tracking-wide uppercase mb-1">Welcome back ✈️</p>
                        <h1 className="text-3xl font-bold text-white leading-tight">
                            Where to next?
                        </h1>
                        <p className="text-white/75 text-sm mt-1">Explore India and beyond — one trip at a time.</p>
                    </div>
                </div>

                {/* ── Search + controls bar ── */}
                <SearchBar
                    placeholder="Search destinations, trips, or cities…"
                    showControls
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onSortChange={setSortBy}
                    onGroupChange={setGroupBy}
                />

                {/* ── Top Regional & Featured Selections ── */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-gray-800">
                            {query ? `Destinations matching "${searchQuery}"` : 'Top Regional & Featured Selections'}
                        </h2>
                        {query && visibleRegions.length > 0 && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="text-xs font-semibold text-primary-600 hover:underline"
                            >
                                Clear search
                            </button>
                        )}
                    </div>

                    {isLoading ? (
                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                            {Array.from({ length: 5 }).map((_, i) => <RegionSkeleton key={i} />)}
                        </div>
                    ) : visibleRegions.length > 0 ? (
                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                            {visibleRegions.map((region) => (
                                <RegionCard key={region.id || region.name} region={region} onClick={() => handleRegionClick(region)} />
                            ))}
                        </div>
                    ) : (
                        /* Message displayed when searching a city not in the preset list */
                        <div className="bg-white/80 border border-primary-100 rounded-2xl p-6 text-center shadow-card max-w-2xl mx-auto my-2">
                            <span className="text-4xl block mb-2">🌍</span>
                            <h3 className="text-lg font-bold text-gray-900 mb-1">
                                &quot;{searchQuery}&quot; is not in our featured list
                            </h3>
                            <p className="text-sm text-gray-600 mb-4">
                                No pre-listed destination matches your search. But you can still plan a trip to <span className="font-semibold text-primary-600">&quot;{searchQuery}&quot;</span> right away!
                            </p>
                            <div className="flex justify-center gap-3">
                                <button
                                    onClick={handlePlanCustomCity}
                                    className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white text-sm font-semibold rounded-xl shadow-card transition-all"
                                >
                                    + Plan a trip to &quot;{searchQuery}&quot;
                                </button>
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-xl transition-colors"
                                >
                                    Clear search
                                </button>
                            </div>
                        </div>
                    )}
                </section>

                {/* ── Your Trips ── */}
                <section>
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Trips</h2>
                    {isLoading ? (
                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                            {Array.from({ length: 3 }).map((_, i) => <TripCardSkeleton key={i} />)}
                        </div>
                    ) : groupBy === 'grouped' ? (
                        groupedTrips.map(({ status, trips: statusTrips }) => statusTrips.length > 0 && (
                            <div key={status} className="mb-4">
                                <h3 className="text-sm font-semibold text-gray-500 capitalize mb-2">{status}</h3>
                                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                                    {statusTrips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                            {sortedTrips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
                        </div>
                    )}

                    {!isLoading && sortedTrips.length === 0 && (
                        <div className="py-6 text-center">
                            <p className="text-sm text-gray-500 italic">
                                {query
                                    ? `No personal trips found matching "${searchQuery}".`
                                    : 'No trips yet — plan your first one!'}
                            </p>
                        </div>
                    )}
                </section>
            </div>

            {/* ── Floating "+ Plan a trip" FAB ── */}
            <button
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-6 right-6 z-40 flex items-center gap-2
                           bg-gradient-to-r from-primary-600 to-primary-500
                           hover:from-primary-700 hover:to-primary-600
                           text-white font-semibold text-sm px-5 py-3 rounded-full
                           shadow-floating hover:-translate-y-0.5
                           transition-all duration-200 active:scale-95"
                aria-label="Plan a new trip"
            >
                <span className="text-lg leading-none">+</span>
                <span>Plan a trip</span>
            </button>

            {/* ── Destination Details Modal ── */}
            <DestinationModal
                isOpen={Boolean(selectedDestination)}
                onClose={() => setSelectedDestination(null)}
                destination={selectedDestination}
                onPlanTrip={handlePlanFromDestination}
            />

            {/* ── Create Trip Modal ── */}
            <CreateTripModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onCreated={handleTripCreated}
                initialValues={prefillDestination}
            />
        </div>
    );
}

export default DashboardPage;
