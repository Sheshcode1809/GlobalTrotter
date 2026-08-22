// src/pages/Trips/TripsListPage.jsx
// Matches wireframe Screen 6: User Trip Listing
// Shows three sections (Ongoing, Up-coming, Completed) with bucketed trip rows

import { useState, useEffect } from 'react';
import SearchBar from '../../components/common/SearchBar';
import TripListItem from '../../components/trips/TripListItem';
import Loader from '../../components/common/Loader';
import { api } from '../../services/api';

// Mock trips — fallback until backend /trips endpoint is live
const mockTrips = [
    { id: '1', name: 'Tokyo & Kyoto Escape', startDate: '2026-03-10', endDate: '2026-03-22', dateRange: 'Mar 10 – Mar 22, 2026' },
    { id: '2', name: 'European Grand Tour', startDate: '2026-12-01', endDate: '2026-12-20', dateRange: 'Dec 1 – Dec 20, 2026' },
    { id: '3', name: 'New York City Break', startDate: '2025-01-05', endDate: '2025-01-10', dateRange: 'Jan 5 – Jan 10, 2025' },
    { id: '4', name: 'Bali Adventure', startDate: '2026-09-15', endDate: '2026-09-25', dateRange: 'Sep 15 – Sep 25, 2026' },
];

// Determine trip status based on today's date vs trip dates
function getTripStatus(trip, today = new Date()) {
    const start = new Date(trip.startDate + 'T00:00:00');
    const end = new Date(trip.endDate + 'T00:00:00');
    const todayNorm = new Date(today);
    todayNorm.setHours(0, 0, 0, 0);
    
    if (todayNorm < start) return 'upcoming';
    if (todayNorm > end) return 'completed';
    return 'ongoing';
}

function TripsListPage() {
    const [trips, setTrips] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        api.getTrips()
            .then((data) => setTrips(data))
            .catch(() => setTrips(mockTrips)) // fallback until backend is live
            .finally(() => setIsLoading(false));
    }, []);

    // Enrich trips with status
    const enrichedTrips = trips.map((trip) => ({
        ...trip,
        status: getTripStatus(trip),
    }));

    // Bucket trips into three sections
    const ongoing = enrichedTrips.filter((t) => t.status === 'ongoing');
    const upcoming = enrichedTrips.filter((t) => t.status === 'upcoming');
    const completed = enrichedTrips.filter((t) => t.status === 'completed');

    function Section({ title, trips }) {
        return (
            <section>
                <h2 className="text-base font-semibold text-gray-800 mb-3">{title}</h2>
                {trips.length === 0 ? (
                    <p className="text-sm text-gray-400 italic py-4">No trips yet.</p>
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

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Page header */}
            <div className="bg-white border-b border-gray-100 px-4 sm:px-8 py-4">
                <h1 className="text-xl font-bold text-gray-900">My Trips</h1>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 flex flex-col gap-6">
                {/* Search bar + controls */}
                <SearchBar placeholder="Search your trips…" showControls />

                {isLoading ? (
                    <Loader label="Loading your trips…" />
                ) : (
                    <div className="flex flex-col gap-8">
                        <Section title="Ongoing" trips={ongoing} />
                        <Section title="Up-coming" trips={upcoming} />
                        <Section title="Completed" trips={completed} />
                    </div>
                )}
            </div>
        </div>
    );
}

export default TripsListPage;
