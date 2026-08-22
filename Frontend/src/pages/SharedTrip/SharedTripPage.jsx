// src/pages/SharedTrip/SharedTripPage.jsx
// Public read-only view of shared trips — accessible without login

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Loader from '../../components/common/Loader';
import ItineraryTimelineView from '../../components/itinerary/ItineraryTimelineView';
import { usePageTitle } from '../../hooks/usePageTitle';
import { api } from '../../services/api';

function SharedTripPage() {
    const { id } = useParams();
    const [trip, setTrip] = useState(null);
    const [itinerary, setItinerary] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCopied, setIsCopied] = useState(false);

    usePageTitle('Shared Trip');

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
                        to="/signup"
                        className="inline-block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 
                                   text-white font-medium rounded-lg transition-colors"
                    >
                        Create Your Own Trip
                    </Link>
                </div>
            </div>
        );
    }

    async function copyTrip() {
        const copied = { ...trip };
        delete copied.id;
        delete copied.is_public;
        const newTrip = await api.createTrip(copied);
        setIsCopied(true);
        window.location.href = `/trips/${newTrip.id}`;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Simple header (not the full auth-aware Navbar) */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-4xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-2xl">🌍</span>
                        <span className="text-lg font-bold text-primary-600">GlobeTrotter</span>
                    </div>
                    <Link
                        to="/signup"
                        className="px-4 py-2 text-sm font-medium bg-primary-600 hover:bg-primary-700 
                                   text-white rounded-lg transition-colors"
                    >
                        Create Your Own
                    </Link>
                </div>
            </div>

            {/* Trip content */}
            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6">
                <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">
                        {trip.title}
                    </h1>
                    <p className="text-sm text-gray-500">{trip.destination_name}, {trip.country}</p>
                    <button onClick={copyTrip} className="mt-4 px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold">
                        {isCopied ? 'Copied' : 'Copy Trip'}
                    </button>
                </div>

                {/* Read-only timeline view */}
                <ItineraryTimelineView trip={trip} itinerary={itinerary} />

                {/* CTA footer */}
                <div className="mt-8 bg-primary-50 border border-primary-200 rounded-xl p-6 text-center">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Like this trip?
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                        Create your own personalized travel itinerary with GlobeTrotter
                    </p>
                    <Link
                        to="/signup"
                        className="inline-block px-6 py-3 bg-primary-600 hover:bg-primary-700 
                                   text-white font-semibold rounded-lg transition-colors"
                    >
                        Get Started Free
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default SharedTripPage;
