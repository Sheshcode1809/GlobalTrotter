// src/components/itinerary/ItineraryTimelineView.jsx
// Matches wireframe Screen 9: "Itinerary for a selected place"
// Day tabs → active day's activity list with connecting arrows + daily budget badge

import { useState } from 'react';
import ActivityCard from './ActivityCard';
import DailyBudgetBadge from './DailyBudgetBadge';
import DestinationGuide from './DestinationGuide';

function ItineraryTimelineView({ trip, itinerary, onAddActivity, onAddStop }) {
    const days = itinerary?.days ?? [];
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
            {onAddActivity && trip?.destination_name && (
                <DestinationGuide
                    destination={trip.destination_name}
                    onAddActivity={(activity) => onAddActivity(activeDay?.day, activity)}
                />
            )}
            {onAddStop && (
                <form className="flex gap-2" onSubmit={(event) => {
                    event.preventDefault();
                    const form = event.currentTarget;
                    onAddStop(form.elements.stop.value);
                    form.reset();
                }}>
                    <input name="stop" required placeholder="Add a city or stop" className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                    <button type="submit" className="px-3 py-2 rounded-lg border border-primary-200 text-primary-600 text-sm font-semibold">+ Add Stop</button>
                </form>
            )}
            {itinerary?.stops?.length > 0 && <div className="flex flex-wrap gap-2">{itinerary.stops.map((stop) => <span key={stop.id} className="px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-medium">{stop.name}</span>)}</div>}

            {/* Day tabs */}
            <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 sm:flex-nowrap">
                {days.map((day, idx) => (
                    <button
                        key={day.day}
                        type="button"
                        onClick={() => setActiveDayIndex(idx)}
                        className={[
                            'px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 flex-shrink-0',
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
                    {activeDay.activities.length === 0 ? (
                        <p className="text-sm text-gray-400 italic py-4">No activities added yet</p>
                    ) : activeDay.activities.map((activity, aIdx) => (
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
                    {onAddActivity && (
                        <form className="flex flex-wrap gap-2 mt-2" onSubmit={(event) => {
                            event.preventDefault();
                            const form = event.currentTarget;
                            onAddActivity(activeDay.day, {
                                id: `activity-${Date.now()}`,
                                name: form.elements.name.value,
                                time: form.elements.time.value,
                                cost: Number(form.elements.cost.value || 0),
                            });
                            form.reset();
                        }}>
                            <input name="name" required placeholder="Add an activity" className="flex-1 min-w-[170px] px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                            <input name="time" placeholder="Time" className="w-24 px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                            <input name="cost" type="number" min="0" placeholder="Cost" className="w-24 px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                            <button className="px-3 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold" type="submit">Add</button>
                        </form>
                    )}
                </div>
            )}
        </div>
    );
}

export default ItineraryTimelineView;
