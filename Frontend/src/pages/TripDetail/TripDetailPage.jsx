// src/pages/TripDetail/TripDetailPage.jsx
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Loader from '../../components/common/Loader';
import ViewToggle from '../../components/common/ViewToggle';
import ItineraryTimelineView from '../../components/itinerary/ItineraryTimelineView';
import ItineraryCalendarView from '../../components/itinerary/ItineraryCalendarView';
import ShareModal from '../../components/trips/ShareModal';
import { api } from '../../services/api';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/Toast';
import { formatCurrency } from '../../utils/formatters';
import { generateItineraryForCity } from '../../utils/itineraryGenerator';

const VIEW_OPTIONS = [
    { value: 'timeline', label: '📋 Timeline View' },
    { value: 'calendar', label: '📅 Calendar View' },
];

function TripDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const [view, setView] = useState('timeline');
    const [itinerary, setItinerary] = useState(null);
    const [trip, setTrip] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCopying, setIsCopying] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);

    usePageTitle(trip?.title || 'Trip Itinerary');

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
            api.getTripById(id).catch(() => null),
            api.getTripBudget(id).catch(() => null),
        ])
            .then(([tripData, itineraryData]) => {
                if (tripData) {
                    setTrip(tripData);
                    const daysCount = calculateDaysCount(tripData.start_date, tripData.end_date);
                    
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
                        const generated = generateItineraryForCity(tripData.destination_name, daysCount, tripData.start_date);
                        setItinerary(generated);
                        try { localStorage.setItem(`globetrotter_itinerary_${id}`, JSON.stringify(generated)); } catch {}
                    }
                } else {
                    setTrip(null);
                    setItinerary(null);
                }
            })
            .finally(() => setIsLoading(false));
    }, [id]);

    // ── Edit Handlers ──
    async function saveItineraryChanges(updatedItinerary) {
        setItinerary(updatedItinerary);
        try {
            localStorage.setItem(`globetrotter_itinerary_${id}`, JSON.stringify(updatedItinerary));
        } catch {}
        await api.updateItinerary(id, updatedItinerary);
    }

    async function handleAddActivity(dayNumber, activity) {
        if (!itinerary) return;
        const updatedDays = itinerary.days.map((d) => {
            if (d.day === dayNumber) {
                const newActs = [...(d.activities || []), activity];
                return {
                    ...d,
                    activities: newActs,
                    dailyTotal: newActs.reduce((sum, a) => sum + Number(a.cost || 0), 0),
                };
            }
            return d;
        });

        await saveItineraryChanges({ ...itinerary, days: updatedDays });
    }

    async function handleUpdateActivity(dayNumber, updatedActivity) {
        if (!itinerary) return;
        const updatedDays = itinerary.days.map((d) => {
            if (d.day === dayNumber) {
                const newActs = (d.activities || []).map((a) => a.id === updatedActivity.id ? updatedActivity : a);
                return {
                    ...d,
                    activities: newActs,
                    dailyTotal: newActs.reduce((sum, a) => sum + Number(a.cost || 0), 0),
                };
            }
            return d;
        });

        await saveItineraryChanges({ ...itinerary, days: updatedDays });
    }

    async function handleDeleteActivity(dayNumber, activityId) {
        if (!itinerary) return;
        const updatedDays = itinerary.days.map((d) => {
            if (d.day === dayNumber) {
                const newActs = (d.activities || []).filter((a) => a.id !== activityId);
                return {
                    ...d,
                    activities: newActs,
                    dailyTotal: newActs.reduce((sum, a) => sum + Number(a.cost || 0), 0),
                };
            }
            return d;
        });

        await saveItineraryChanges({ ...itinerary, days: updatedDays });
    }

    async function handleAddStop(name) {
        if (!itinerary) return;
        const newStops = [...(itinerary.stops || []), { id: `stop-${Date.now()}`, name }];
        await saveItineraryChanges({ ...itinerary, stops: newStops });
    }

    async function handleDeleteStop(stopId) {
        if (!itinerary) return;
        const newStops = (itinerary.stops || []).filter((s) => s.id !== stopId);
        await saveItineraryChanges({ ...itinerary, stops: newStops });
    }

    async function handleAddDay() {
        if (!itinerary) return;
        const nextDayNum = (itinerary.days?.length || 0) + 1;
        const startDate = trip?.start_date ? new Date(trip.start_date + 'T00:00:00') : new Date();
        startDate.setDate(startDate.getDate() + (nextDayNum - 1));
        const dateStr = startDate.toISOString().split('T')[0];

        const newDay = {
            day: nextDayNum,
            date: dateStr,
            title: `Day ${nextDayNum} in ${trip?.destination_name || 'Destination'}`,
            activities: [],
            dailyTotal: 0,
        };

        await saveItineraryChanges({ ...itinerary, days: [...(itinerary.days || []), newDay] });
    }

    async function handleRemoveDay(dayNum) {
        if (!itinerary || itinerary.days.length <= 1) return;
        const newDays = itinerary.days.filter((d) => d.day !== dayNum).map((d, idx) => ({ ...d, day: idx + 1 }));
        await saveItineraryChanges({ ...itinerary, days: newDays });
    }

    async function handleGenerateSuggestions() {
        if (!trip) return;
        const daysCount = calculateDaysCount(trip.start_date, trip.end_date);
        const generated = generateItineraryForCity(trip.destination_name, daysCount, trip.start_date);
        await saveItineraryChanges(generated);
        showToast(`✨ Generated AI suggestions for ${trip.destination_name} across ${daysCount} days!`);
    }

    const plannedCosts = (itinerary?.days || []).reduce((sum, d) => sum + Number(d.dailyTotal || 0), 0);
    const tripBudget = Number(trip?.budget || 0);
    const remainingBudget = tripBudget - plannedCosts;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            {/* Header bar */}
            <div className="bg-white/80 backdrop-blur-md border-b border-gray-200/80 px-4 sm:px-8 py-4 sticky top-0 z-30">
                <div className="max-w-5xl mx-auto flex flex-col gap-3">
                    <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors w-fit"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Dashboard
                    </Link>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                                {trip?.title ?? 'Trip Itinerary'}
                            </h1>
                            {trip && (
                                <p className="text-sm text-gray-600 font-medium mt-0.5">
                                    📍 {trip.destination_name}, {trip.country} · 🗓️ {trip.start_date} – {trip.end_date}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsShareModalOpen(true)}
                                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm transition-all"
                            >
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                </svg>
                                <span>Share</span>
                            </button>

                            <ViewToggle
                                value={view}
                                onChange={setView}
                                options={VIEW_OPTIONS}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main content container */}
            <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 flex flex-col gap-6">
                {isLoading ? (
                    <Loader label="Loading structured trip itinerary…" />
                ) : !trip ? (
                    <div className="text-center py-16 bg-white/70 rounded-2xl border border-gray-200 shadow-card">
                        <span className="text-5xl block mb-3">📍</span>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Trip Not Found</h2>
                        <p className="text-sm text-gray-500 mb-4">This trip does not exist or was removed.</p>
                        <Link to="/trips" className="px-5 py-2.5 bg-primary-600 text-white font-semibold text-sm rounded-xl hover:bg-primary-700 transition-colors">
                            Back to My Trips
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Budget Telemetry Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-card">
                                <p className="text-xs font-semibold uppercase text-gray-400">Trip Budget</p>
                                <p className="text-2xl font-extrabold text-gray-900 mt-1">{formatCurrency(tripBudget)}</p>
                            </div>
                            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-card">
                                <p className="text-xs font-semibold uppercase text-gray-400">Planned Costs</p>
                                <p className="text-2xl font-extrabold text-primary-600 mt-1">{formatCurrency(plannedCosts)}</p>
                            </div>
                            <div className={`bg-white border rounded-2xl p-5 shadow-card ${remainingBudget < 0 ? 'border-red-200 bg-red-50/40' : 'border-gray-100'}`}>
                                <p className="text-xs font-semibold uppercase text-gray-400">Remaining Budget</p>
                                <p className={`text-2xl font-extrabold mt-1 ${remainingBudget < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                    {formatCurrency(remainingBudget)}
                                </p>
                            </div>
                        </div>

                        {/* Structured Itinerary View (Timeline or Calendar) */}
                        {view === 'timeline' ? (
                            <ItineraryTimelineView
                                trip={trip}
                                itinerary={itinerary}
                                onAddActivity={handleAddActivity}
                                onUpdateActivity={handleUpdateActivity}
                                onDeleteActivity={handleDeleteActivity}
                                onAddStop={handleAddStop}
                                onDeleteStop={handleDeleteStop}
                                onAddDay={handleAddDay}
                                onRemoveDay={handleRemoveDay}
                                onGenerateSuggestions={handleGenerateSuggestions}
                            />
                        ) : (
                            <ItineraryCalendarView
                                trip={trip}
                                itinerary={itinerary}
                            />
                        )}
                    </>
                )}
            </div>

            {/* Share Modal */}
            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                tripId={id}
                tripName={trip?.title ?? 'My Trip'}
                trip={trip}
                itinerary={itinerary}
            />
        </div>
    );
}

export default TripDetailPage;
