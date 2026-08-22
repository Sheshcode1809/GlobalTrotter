// src/pages/TripDetail/TripDetailPage.jsx
// Phase 3 — Visual planning page for a single trip.
// Design note: Screens 9 (Timeline) and 11 (Calendar) are two views of the same trip
// data, toggled by a ViewToggle control. Both read from the same itinerary object
// fetched via api.getTripBudget(). If the team later wants two separate routes
// (/trips/:id/timeline and /trips/:id/calendar), the component split is already in place.

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Loader from '../../components/common/Loader';
import ViewToggle from '../../components/common/ViewToggle';
import ItineraryTimelineView from '../../components/itinerary/ItineraryTimelineView';
import ItineraryCalendarView from '../../components/itinerary/ItineraryCalendarView';
import ShareModal from '../../components/trips/ShareModal';
import { api } from '../../services/api';
import { usePageTitle } from '../../hooks/usePageTitle';

const VIEW_OPTIONS = [
    { value: 'timeline', label: '📋 Timeline' },
    { value: 'calendar', label: '📅 Calendar' },
];

function TripDetailPage() {
    const { id } = useParams();
    const [view, setView] = useState('timeline');
    const [itinerary, setItinerary] = useState(null);
    const [trip, setTrip] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);

    usePageTitle(trip?.title || 'Trip Details');

    async function handleAddActivity(dayNumber, activity) {
        const updated = {
            ...itinerary,
            days: itinerary.days.map((day) => day.day === dayNumber
                ? { ...day, activities: [...day.activities, activity], dailyTotal: day.dailyTotal + activity.cost }
                : day),
        };
        setItinerary(await api.updateItinerary(id, updated));
    }

    async function handleAddStop(name) {
        const updated = { ...itinerary, stops: [...(itinerary.stops || []), { id: `stop-${Date.now()}`, name }] };
        setItinerary(await api.updateItinerary(id, updated));
    }

    useEffect(() => {
        setIsLoading(true);
        Promise.all([api.getTripById(id), api.getTripBudget(id)])
            .then(([tripData, itineraryData]) => {
                setTrip(tripData);
                setItinerary(itineraryData);
            })
            .catch(() => {
                setTrip(null);
                setItinerary(null);
            })
            .finally(() => setIsLoading(false));
    }, [id]);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Back link + trip header */}
            <div className="bg-white border-b border-gray-100 px-4 sm:px-8 py-4">
                <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1 text-sm text-primary-600 hover:underline mb-3"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to Dashboard
                </Link>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex-1">
                        <h1 className="text-xl font-bold text-gray-900">
                            {trip?.title ?? 'Trip Details'}
                        </h1>
                            {trip && (
                                <p className="text-sm text-gray-500 mt-0.5">
                                    {trip.destination_name}, {trip.country}
                                </p>
                            )}
                            {trip?.notes && (
                                <p className="text-sm text-gray-500 mt-2">{trip.notes}</p>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Share button */}
                        <button
                            onClick={() => setIsShareModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 
                                       border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            aria-label="Share trip"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                            </svg>
                            <span className="hidden sm:inline">Share</span>
                        </button>
                        {/* View toggle */}
                        <ViewToggle
                            value={view}
                            onChange={setView}
                            options={VIEW_OPTIONS}
                        />
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6">
                {isLoading ? (
                    <Loader label="Loading itinerary…" />
                ) : !trip ? (
                    <div className="text-center py-16">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Trip not found</h2>
                        <p className="text-sm text-gray-500 mb-4">This trip does not exist or is no longer available.</p>
                        <Link to="/trips" className="text-sm font-semibold text-primary-600 hover:underline">
                            Back to My Trips
                        </Link>
                    </div>
                ) : view === 'timeline' ? (
                    <>
                        <BudgetSummary trip={trip} itinerary={itinerary} />
                        <ItineraryTimelineView trip={trip} itinerary={itinerary} onAddActivity={handleAddActivity} onAddStop={handleAddStop} />
                    </>
                ) : (
                    <>
                        <BudgetSummary trip={trip} itinerary={itinerary} />
                        <ItineraryCalendarView trip={trip} itinerary={itinerary} />
                    </>
                )}
            </div>

            {/* Share Modal */}
            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                tripId={id}
                tripName={trip?.title ?? 'My Trip'}
            />
        </div>
    );
}

function BudgetSummary({ trip, itinerary }) {
    const spent = (itinerary?.days || []).reduce((sum, day) => sum + Number(day.dailyTotal || 0), 0);
    const remaining = Number(trip.budget || 0) - spent;
    return <div className="grid grid-cols-3 gap-3 mb-6"><div className="bg-white border border-gray-100 rounded-xl p-3"><p className="text-xs text-gray-500">Trip budget</p><p className="font-semibold text-gray-900">₹{Number(trip.budget || 0).toLocaleString('en-IN')}</p></div><div className="bg-white border border-gray-100 rounded-xl p-3"><p className="text-xs text-gray-500">Planned costs</p><p className="font-semibold text-gray-900">₹{spent.toLocaleString('en-IN')}</p></div><div className={`bg-white border rounded-xl p-3 ${remaining < 0 ? 'border-red-200' : 'border-gray-100'}`}><p className="text-xs text-gray-500">Remaining</p><p className={`font-semibold ${remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>₹{remaining.toLocaleString('en-IN')}</p></div></div>;
}

export default TripDetailPage;
