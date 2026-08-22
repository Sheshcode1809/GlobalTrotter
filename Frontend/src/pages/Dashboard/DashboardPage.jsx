// src/pages/Dashboard/DashboardPage.jsx
import { useState, useEffect } from 'react';
import SearchBar from '../../components/common/SearchBar';
import TripCard from '../../components/trips/TripCard';
import CreateTripModal from '../../components/trips/CreateTripModal';
import ImageWithFallback from '../../components/common/ImageWithFallback';
import { api } from '../../services/api';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useToast } from '../../components/common/Toast';
import { mockRegions } from '../../data/mockData';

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
    const imgSrc = `https://picsum.photos/seed/${region.id}/400/400`;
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
            {/* city label */}
            <div className="absolute bottom-2.5 left-3 right-2">
                <p className="text-white font-semibold text-sm leading-tight truncate">{region.name}</p>
                <p className="text-white/70 text-xs">{region.country}</p>
            </div>
        </button>
    );
}

// ── Page ─────────────────────────────────────────────────────────────────────
function DashboardPage() {
    usePageTitle('Dashboard');
    const { showToast } = useToast();
    const [trips, setTrips] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [prefillDestination, setPrefillDestination] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('date');
    const [groupBy, setGroupBy] = useState('grouped');

    useEffect(() => {
        setIsLoading(true);
        api.getTrips()
            .then(setTrips)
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
        setPrefillDestination({ destinationName: region.name, country: region.country });
        setIsModalOpen(true);
    }

    const visibleRegions = mockRegions.filter((region) =>
        region.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    const sortedTrips = [...trips].sort((a, b) => {
        if (sortBy === 'budget') return Number(b.budget) - Number(a.budget);
        if (sortBy === 'name') return a.title.localeCompare(b.title);
        return new Date(a.start_date) - new Date(b.start_date);
    });
    const groupedTrips = ['ongoing', 'upcoming', 'completed'].map((status) => ({
        status,
        trips: sortedTrips.filter((trip) => trip.status === status),
    }));

    return (
        // A3 — gradient-mesh shell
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
                    placeholder="Search destinations, trips…"
                    showControls
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onSortChange={setSortBy}
                    onGroupChange={setGroupBy}
                />

                {/* ── Top Regional Selections ── */}
                <section>
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Top Regional Selections</h2>
                    <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                        {isLoading
                            ? Array.from({ length: 5 }).map((_, i) => <RegionSkeleton key={i} />)
                            : visibleRegions.map((region) => (
                                <RegionCard key={region.id} region={region} onClick={() => handleRegionClick(region)} />
                            ))
                        }
                    </div>
                </section>

                {/* ── Previous Trips ── */}
                <section>
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Trips</h2>
                    {isLoading ? (
                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                            {Array.from({ length: 3 }).map((_, i) => <TripCardSkeleton key={i} />)}
                        </div>
                    ) : groupBy === 'grouped' ? groupedTrips.map(({ status, trips: statusTrips }) => statusTrips.length > 0 && (
                        <div key={status} className="mb-4">
                            <h3 className="text-sm font-semibold text-gray-500 capitalize mb-2">{status}</h3>
                            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                                {statusTrips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
                            </div>
                        </div>
                    )) : (
                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                            {sortedTrips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
                        </div>
                    )}
                    {!isLoading && trips.length === 0 && (
                        <p className="text-sm text-gray-400 italic py-4">No trips yet — plan your first one!</p>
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
