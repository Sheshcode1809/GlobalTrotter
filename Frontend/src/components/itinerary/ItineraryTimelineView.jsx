// src/components/itinerary/ItineraryTimelineView.jsx
import { useState } from 'react';
import ActivityCard from './ActivityCard';
import DailyBudgetBadge from './DailyBudgetBadge';
import { formatCurrency } from '../../utils/formatters';

function ItineraryTimelineView({ trip, itinerary, onAddActivity, onAddStop, onGenerateSuggestions }) {
    const days = itinerary?.days ?? [];
    const [activeDayIndex, setActiveDayIndex] = useState(0);
    const activeDay = days[activeDayIndex] || days[0];

    return (
        <div className="flex flex-col gap-6">

            {/* ── City Header Card ── */}
            <div className="bg-gradient-to-r from-primary-900 via-primary-800 to-indigo-900 rounded-2xl p-6 text-white shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-primary-200 uppercase tracking-widest mb-1">
                        <span>🏙️ City Destination</span>
                        <span>•</span>
                        <span>{days.length} Days Itinerary</span>
                    </div>
                    <h2 className="text-2xl font-bold">
                        {trip?.destination_name || 'Destination'}, {trip?.country || 'Global'}
                    </h2>
                    {itinerary?.stops?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3 items-center">
                            <span className="text-xs text-white/70">Stops:</span>
                            {itinerary.stops.map((stop) => (
                                <span key={stop.id || stop.name} className="px-2.5 py-1 rounded-full bg-white/15 text-white text-xs font-medium backdrop-blur-sm border border-white/20">
                                    📍 {stop.name}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {onGenerateSuggestions && (
                    <button
                        onClick={onGenerateSuggestions}
                        className="px-4 py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-semibold rounded-xl border border-white/30 transition-all flex items-center gap-2 self-start md:self-auto"
                    >
                        <span>✨ Auto-Generate City Itinerary</span>
                    </button>
                )}
            </div>

            {/* ── Day-wise Layout (Tabs) ── */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                    <h3 className="text-base font-bold text-gray-900">Day-by-Day Timeline</h3>
                    <span className="text-xs font-semibold text-gray-500">Select a day to inspect activities</span>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {days.map((day, idx) => {
                        const isActive = idx === activeDayIndex;
                        return (
                            <button
                                key={day.day}
                                type="button"
                                onClick={() => setActiveDayIndex(idx)}
                                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex-shrink-0 flex items-center gap-2 border ${
                                    isActive
                                        ? 'bg-primary-600 text-white border-primary-600 shadow-card scale-[1.02]'
                                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                <span>Day {day.day}</span>
                                {day.dailyTotal > 0 && (
                                    <span className={`text-xs px-2 py-0.5 rounded-md ${
                                        isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                                    }`}>
                                        {formatCurrency(day.dailyTotal)}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── Active Day Timeline Block ── */}
            {activeDay && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card flex flex-col gap-6">
                    {/* Day Title & Date Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
                        <div>
                            <h4 className="text-lg font-bold text-gray-900">
                                {activeDay.title || `Day ${activeDay.day}`}
                            </h4>
                            {activeDay.date && (
                                <p className="text-xs text-gray-500 mt-0.5">
                                    📅 {new Date(activeDay.date + 'T00:00:00').toLocaleDateString('en-US', {
                                        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
                                    })}
                                </p>
                            )}
                        </div>
                        <DailyBudgetBadge total={activeDay.dailyTotal || 0} label={`Day ${activeDay.day} Total`} />
                    </div>

                    {/* Activity Blocks with Time and Cost */}
                    <div className="flex flex-col gap-3">
                        {(!activeDay.activities || activeDay.activities.length === 0) ? (
                            <div className="py-8 text-center bg-gray-50/70 rounded-xl border border-dashed border-gray-200">
                                <p className="text-sm text-gray-500 font-medium mb-1">No activities planned for Day {activeDay.day} yet.</p>
                                <p className="text-xs text-gray-400">Use the form below or click &quot;Auto-Generate City Itinerary&quot; above to add planned spots.</p>
                            </div>
                        ) : (
                            activeDay.activities.map((activity, aIdx) => (
                                <div key={activity.id || aIdx} className="relative">
                                    <ActivityCard activity={activity} />
                                    {/* Vertical Timeline connecting arrow */}
                                    {aIdx < activeDay.activities.length - 1 && (
                                        <div className="flex justify-start pl-6 py-1">
                                            <div className="flex flex-col items-center">
                                                <div className="w-0.5 h-3 bg-primary-200" />
                                                <svg className="w-3 h-3 text-primary-400 -mt-0.5" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M12 16l-6-6h12l-6 6z" />
                                                </svg>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Inline Form: Add Activity with Time & Cost */}
                    {onAddActivity && (
                        <div className="border-t border-gray-100 pt-4 mt-2">
                            <p className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                                + Add New Activity to Day {activeDay.day}
                            </p>
                            <form
                                className="grid grid-cols-1 sm:grid-cols-[1fr_120px_120px_auto] gap-2"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    const form = event.currentTarget;
                                    onAddActivity(activeDay.day, {
                                        id: `activity-${Date.now()}`,
                                        name: form.elements.name.value.trim(),
                                        time: form.elements.time.value.trim() || 'All Day',
                                        cost: Number(form.elements.cost.value || 0),
                                    });
                                    form.reset();
                                }}
                            >
                                <input
                                    name="name"
                                    required
                                    placeholder="Activity name (e.g. Visit Red Fort)"
                                    className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                                />
                                <input
                                    name="time"
                                    placeholder="Time (e.g. 10:00 AM)"
                                    className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                                />
                                <input
                                    name="cost"
                                    type="number"
                                    min="0"
                                    placeholder="Cost (₹)"
                                    className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                                />
                                <button
                                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white text-sm font-semibold shadow-card transition-all"
                                    type="submit"
                                >
                                    + Add Block
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default ItineraryTimelineView;
