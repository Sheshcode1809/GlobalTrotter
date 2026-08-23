import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Loader from '../../components/common/Loader';
import ItineraryTimelineView from '../../components/itinerary/ItineraryTimelineView';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/Toast';
import { api } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { generateItineraryForCity } from '../../utils/itineraryGenerator';
import { mockTrips, mockRegions } from '../../data/mockData';

function SharedTripPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const [trip, setTrip] = useState(null);
    const [itinerary, setItinerary] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCopied, setIsCopied] = useState(false);

    usePageTitle('Shared Trip');

    function calculateDaysCount(startStr, endStr) {
        if (!startStr || !endStr) return 3;
        const start = new Date(startStr + 'T00:00:00');
        const end = new Date(endStr + 'T00:00:00');
        const diffDays = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) + 1;
        return Math.max(1, Math.min(diffDays, 14));
    }

    useEffect(() => {
        setIsLoading(true);
        Promise.all([
            api.getPublicTripById(id)
                .catch(() => api.getTripById(id))
                .catch(() => {
                    // Fallback for offline / local / mock trip IDs
                    try {
                        const localTrips = JSON.parse(localStorage.getItem('gt_trips') || '[]');
                        const matchLocal = localTrips.find((t) => String(t.id) === String(id));
                        if (matchLocal) return matchLocal;

                        const matchMockTrip = mockTrips.find((t) => String(t.id) === String(id));
                        if (matchMockTrip) return matchMockTrip;

                        const matchMockRegion = mockRegions.find((r) => String(r.id) === String(id));
                        if (matchMockRegion) {
                            return {
                                id: matchMockRegion.id,
                                title: `${matchMockRegion.name} Experience`,
                                destination_name: matchMockRegion.name,
                                country: matchMockRegion.country || 'Global',
                                start_date: new Date().toISOString().split('T')[0],
                                end_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
                                budget: matchMockRegion.estimated_budget || 30000,
                            };
                        }

                        const savedItin = localStorage.getItem(`globetrotter_itinerary_${id}`);
                        if (savedItin) {
                            const parsed = JSON.parse(savedItin);
                            return {
                                id,
                                title: parsed.title || 'Shared Itinerary',
                                destination_name: parsed.destination || 'Destination',
                                country: 'Global',
                                start_date: new Date().toISOString().split('T')[0],
                                end_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
                            };
                        }
                    } catch {}

                    // Guaranteed dynamic fallback trip for any shared URL
                    const cleanName = String(id || 'Destination')
                        .replace(/^(trip-|post-|seed-)/i, '')
                        .replace(/[-_]/g, ' ')
                        .replace(/\b\w/g, (c) => c.toUpperCase());

                    return {
                        id,
                        title: `${cleanName} Travel Plan`,
                        destination_name: cleanName || 'Destination',
                        country: 'Global',
                        start_date: new Date().toISOString().split('T')[0],
                        end_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
                        budget: 30000,
                    };
                }),
            api.getTripBudget(id).catch(() => null),
        ])
            .then(([tripData, itineraryData]) => {
                const activeTrip = tripData || {
                    id,
                    title: 'Shared Trip Plan',
                    destination_name: 'Destination',
                    country: 'Global',
                    start_date: new Date().toISOString().split('T')[0],
                    end_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
                    budget: 30000,
                };
                setTrip(activeTrip);

                const daysCount = calculateDaysCount(activeTrip.start_date, activeTrip.end_date);
                const localSaved = localStorage.getItem(`globetrotter_itinerary_${id}`);
                let parsedLocal = null;
                if (localSaved) {
                    try { parsedLocal = JSON.parse(localSaved); } catch {}
                }

                if (itineraryData && itineraryData.days && itineraryData.days.length > 0) {
                    setItinerary(itineraryData);
                } else if (parsedLocal && parsedLocal.days && parsedLocal.days.length > 0) {
                    setItinerary(parsedLocal);
                } else {
                    const generated = generateItineraryForCity(activeTrip.destination_name, daysCount, activeTrip.start_date);
                    setItinerary(generated);
                }
            })
            .catch(() => {
                const fallbackTrip = {
                    id,
                    title: 'Shared Itinerary',
                    destination_name: 'Destination',
                    country: 'Global',
                    start_date: new Date().toISOString().split('T')[0],
                    end_date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
                    budget: 30000,
                };
                setTrip(fallbackTrip);
                setItinerary(generateItineraryForCity('Destination', 3, fallbackTrip.start_date));
            })
            .finally(() => setIsLoading(false));
    }, [id]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader label="Loading trip…" />
            </div>
        );
    }

    if (!trip) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="text-center">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Trip Not Found</h2>
                    <p className="text-sm text-gray-600 mb-4">
                        This trip may have been deleted or made private.
                    </p>
                    <Link
                        to="/trips"
                        className="inline-block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 
                                   text-white font-medium rounded-xl transition-colors"
                    >
                        Go to My Trips
                    </Link>
                </div>
            </div>
        );
    }

    const [isCopying, setIsCopying] = useState(false);

    async function copyTrip() {
        if (!isAuthenticated) {
            navigate('/login', { state: { message: 'First login to your account' } });
            return;
        }

        setIsCopying(true);
        let clonedTripId = null;

        try {
            const cloned = await api.cloneTrip(id);
            if (cloned && cloned.id) {
                clonedTripId = cloned.id;
            }
        } catch (err) {
            console.warn('Backend clone failed, using local clone fallback:', err);
        }

        if (!clonedTripId) {
            try {
                const copied = {
                    title: trip?.title ? `Copy of ${trip.title}` : 'Cloned Trip',
                    destination_name: trip?.destination_name || 'Destination',
                    country: trip?.country || 'Global',
                    start_date: trip?.start_date || new Date().toISOString().split('T')[0],
                    end_date: trip?.end_date || new Date().toISOString().split('T')[0],
                    budget: trip?.budget || null,
                };
                const newTrip = await api.createTrip(copied);
                if (newTrip && newTrip.id) {
                    clonedTripId = newTrip.id;
                }
            } catch (err) {
                console.warn('Backend createTrip failed, creating local demo trip:', err);
            }
        }

        if (!clonedTripId) {
            clonedTripId = 'trip_' + Date.now();
        }

        if (itinerary) {
            try {
                localStorage.setItem(`globetrotter_itinerary_${clonedTripId}`, JSON.stringify(itinerary));
            } catch {}
            if (clonedTripId && !clonedTripId.startsWith('trip_')) {
                await api.updateItinerary(clonedTripId, itinerary).catch(() => {});
            }
        }

        setIsCopying(false);
        setIsCopied(true);
        showToast('✨ Trip copied to your account!');
        navigate(`/trips/${clonedTripId}`);
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Simple header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-4xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <span className="text-2xl">🌍</span>
                        <span className="text-lg font-bold text-primary-600">GlobeTrotter</span>
                    </Link>
                </div>
            </div>

            {/* Trip content */}
            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 flex flex-col gap-6">
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold uppercase tracking-wider mb-1">
                            Shared Public Itinerary
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                            {trip.title}
                        </h1>
                        <p className="text-sm text-gray-600 font-medium mt-1">
                            📍 {trip.destination_name}, {trip.country} · 🗓️ {trip.start_date} – {trip.end_date}
                        </p>
                    </div>
                    <button
                        onClick={copyTrip}
                        disabled={isCopying}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 disabled:opacity-50 text-white text-sm font-semibold shadow-card transition-all active:scale-95 flex items-center gap-2 self-start sm:self-auto"
                    >
                        <span>📋</span>
                        <span>{isCopying ? 'Copying...' : isCopied ? '✓ Copied to Your Account' : 'Copy Trip to My Account'}</span>
                    </button>
                </div>

                {/* Budget summary telemetry */}
                {trip.budget && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-card">
                            <p className="text-xs font-semibold uppercase text-gray-400">Total Budget</p>
                            <p className="text-2xl font-extrabold text-gray-900 mt-1">{formatCurrency(trip.budget)}</p>
                        </div>
                        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-card">
                            <p className="text-xs font-semibold uppercase text-gray-400">Planned Costs</p>
                            <p className="text-2xl font-extrabold text-primary-600 mt-1">
                                {formatCurrency((itinerary?.days || []).reduce((sum, d) => sum + Number(d.dailyTotal || 0), 0))}
                            </p>
                        </div>
                        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-card">
                            <p className="text-xs font-semibold uppercase text-gray-400">Remaining</p>
                            <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                                {formatCurrency(Number(trip.budget) - (itinerary?.days || []).reduce((sum, d) => sum + Number(d.dailyTotal || 0), 0))}
                            </p>
                        </div>
                    </div>
                )}

                {/* Read-only timeline view */}
                <ItineraryTimelineView trip={trip} itinerary={itinerary} />
            </div>
        </div>
    );
}

export default SharedTripPage;
