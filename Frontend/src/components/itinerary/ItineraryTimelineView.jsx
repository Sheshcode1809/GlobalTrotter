// src/components/itinerary/ItineraryTimelineView.jsx
// Matches wireframe Screen 9: "Itinerary for a selected place"
// Day tabs → active day's activity list with connecting arrows + daily budget badge

import { useState } from 'react';
import ActivityCard from './ActivityCard';
import DailyBudgetBadge from './DailyBudgetBadge';

function ItineraryTimelineView({ trip }) {
    const days = trip?.days ?? [];
    const [activeDayIndex, setActiveDayIndex] = useState(0);
    const activeDay = days[activeDayIndex];

    if (days.length === 0) {
        return (
            <div className="text-center text-gray-400 py-12">
                No itinerary data available yet.
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Section heading */}
            <h2 className="text-lg font-semibold text-gray-800">
                Itinerary for a selected place
            </h2>

            {/* Day tabs */}
            <div className="flex flex-wrap gap-2">
                {days.map((day, idx) => (
                    <button
                        key={day.day}
                        type="button"
                        onClick={() => setActiveDayIndex(idx)}
                        className={[
                            'px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-150',
                            idx === activeDayIndex
                                ? 'bg-primary-600 text-white shadow-sm'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
                        ].join(' ')}
                    >
                        Day {day.day}
                    </button>
                ))}
            </div>

            {/* Active day content */}
            {activeDay && (
                <div className="flex flex-col gap-2">
                    {/* Daily budget badge */}
                    <div className="flex items-center justify-between mb-1">
                        <p className="text-sm text-gray-500">
                            {new Date(activeDay.date + 'T00:00:00').toLocaleDateString('en-US', {
                                weekday: 'long', month: 'long', day: 'numeric',
                            })}
                        </p>
                        <DailyBudgetBadge total={activeDay.dailyTotal} label={`Day ${activeDay.day} Total`} />
                    </div>

                    {/* Activity list with connecting arrows */}
                    {activeDay.activities.map((activity, aIdx) => (
                        <div key={activity.id}>
                            <ActivityCard activity={activity} />
                            {/* Connecting downward arrow between activities */}
                            {aIdx < activeDay.activities.length - 1 && (
                                <div className="flex justify-start pl-6 py-1">
                                    <div className="flex flex-col items-center">
                                        <div className="w-0.5 h-4 bg-gray-300" />
                                        <svg
                                            className="w-3 h-3 text-gray-400 -mt-0.5"
                                            fill="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path d="M12 16l-6-6h12l-6 6z" />
                                        </svg>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ItineraryTimelineView;
