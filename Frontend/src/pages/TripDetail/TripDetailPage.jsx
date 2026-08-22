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
import { api } from '../../services/api';

const VIEW_OPTIONS = [
    { value: 'timeline', label: '📋 Timeline' },
    { value: 'calendar', label: '📅 Calendar' },
];

// Mock itinerary — fallback until Backend's GET /trips/:id/budget is live
const mockItinerary = {
    days: [
        {
            day: 1,
            date: '2026-03-10',
            dailyTotal: 240,
            activities: [
                { id: 'a1', name: 'City Walking Tour', time: '9:00 AM', cost: 40 },
                { id: 'a2', name: 'Lunch at Local Café', time: '12:30 PM', cost: 25 },
                { id: 'a3', name: 'Museum Visit', time: '2:00 PM', cost: 175 },
            ],
        },
        {
            day: 2,
            date: '2026-03-11',
            dailyTotal: 180,
            activities: [
                { id: 'a4', name: 'Beach Day', time: '10:00 AM', cost: 0 },
                { id: 'a5', name: 'Sunset Dinner Cruise', time: '6:00 PM', cost: 180 },
            ],
        },
    ],
};

// Mock trip meta — used to populate the header and pass to views
// (in Phase 4 this comes from api.getTripById)
const mockTripMeta = {
    name: 'Tokyo & Kyoto Escape',
    startDate: '2026-03-10',
    endDate: '2026-03-11',
    dateRange: 'Mar 10 – Mar 11, 2026',
};

function TripDetailPage() {
    const { id } = useParams();
    const [view, setView] = useState('timeline');
    const [itinerary, setItinerary] = useState(null);
    const [tripMeta, setTripMeta] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        api.getTripBudget(id)
            .then((data) => {
                setItinerary(data.itinerary ?? data);
                setTripMeta(data.trip ?? mockTripMeta);
            })
            .catch(() => {
                // Backend not live yet — use mock fallback
                setItinerary(mockItinerary);
                setTripMeta(mockTripMeta);
            })
            .finally(() => setIsLoading(false));
    }, [id]);

    // Merge trip meta into the itinerary object so child views get everything
    const tripData = tripMeta
        ? { ...tripMeta, days: itinerary?.days ?? [] }
        : null;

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
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            {tripMeta?.name ?? 'Trip Details'}
                        </h1>
                        {tripMeta?.dateRange && (
                            <p className="text-sm text-gray-500 mt-0.5">{tripMeta.dateRange}</p>
                        )}
                    </div>
                    {/* View toggle */}
                    <ViewToggle
                        value={view}
                        onChange={setView}
                        options={VIEW_OPTIONS}
                    />
                </div>
            </div>

            {/* Main content */}
            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6">
                {isLoading ? (
                    <Loader label="Loading itinerary…" />
                ) : view === 'timeline' ? (
                    <ItineraryTimelineView trip={tripData} />
                ) : (
                    <ItineraryCalendarView trip={tripData} />
                )}
            </div>
        </div>
    );
}

export default TripDetailPage;
