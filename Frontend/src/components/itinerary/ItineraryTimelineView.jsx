// src/components/itinerary/ItineraryTimelineView.jsx
import { useState } from 'react';
import ActivityCard from './ActivityCard';
import DailyBudgetBadge from './DailyBudgetBadge';
import { formatCurrency } from '../../utils/formatters';

function ItineraryTimelineView({
    trip,
    itinerary,
    onAddActivity,
    onUpdateActivity,
    onDeleteActivity,
    onAddStop,
    onDeleteStop,
    onAddDay,
    onRemoveDay,
    onGenerateSuggestions,
}) {
    const days = itinerary?.days ?? [];
    const [activeDayIndex, setActiveDayIndex] = useState(0);
    const [newStopInput, setNewStopInput] = useState('');
    const [isEditingTitle, setIsEditingTitle] = useState(false);

    const activeDay = days[activeDayIndex] || days[0];

    function handleStopSubmit(e) {
        e.preventDefault();
        if (!newStopInput.trim() || !onAddStop) return;
        onAddStop(newStopInput.trim());
        setNewStopInput('');
    }

    return (
        <div className="flex flex-col gap-6">

            {/* ── City Header Card ── */}
            <div className="bg-gradient-to-br from-primary-700 via-indigo-700 to-blue-800 border border-white/20 rounded-2xl p-6 text-white shadow-card flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden">
                {/* Decorative subtle background glow */}
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 blur-2xl rounded-full pointer-events-none" />

                <div className="relative z-10 flex-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-primary-200 uppercase tracking-widest mb-1.5">
                        <span>🏙️ Destination City</span>
                        <span>•</span>
                        <span>{days.length} Days Itinerary</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                        {trip?.destination_name || 'Destination'}, {trip?.country || 'Global'}
                    </h2>

                    {/* City Stops with Add/Remove */}
                    <div className="flex flex-wrap gap-2 mt-3.5 items-center">
                        <span className="text-xs font-semibold text-white/80">City Stops:</span>
                        {(itinerary?.stops || []).map((stop) => (
                            <span
                                key={stop.id || stop.name}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold backdrop-blur-md border border-white/30 shadow-sm transition-all"
                            >
                                📍 {stop.name}
                                {onDeleteStop && (
                                    <button
                                        type="button"
                                        onClick={() => onDeleteStop(stop.id)}
                                        className="hover:text-red-200 ml-0.5 text-xs font-bold text-white/80 hover:text-white"
                                        title="Remove Stop"
                                    >
                                        ×
                                    </button>
                                )}
                            </span>
                        ))}
                    </div>

                    {/* Add Stop Form */}
                    {onAddStop && (
                        <form onSubmit={handleStopSubmit} className="flex gap-2 mt-3.5 max-w-sm">
                            <input
                                type="text"
                                value={newStopInput}
                                onChange={(e) => setNewStopInput(e.target.value)}
                                placeholder="Add city stop (e.g. Agra)"
                                className="px-3.5 py-2 bg-white text-gray-900 placeholder-gray-400 border border-white/80 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-sm flex-1"
                            />
                            <button
                                type="submit"
                                className="px-4 py-2 bg-white hover:bg-primary-50 text-primary-800 font-bold text-xs rounded-xl shadow-sm transition-all active:scale-95"
                            >
                                + Add Stop
                            </button>
                        </form>
                    )}
                </div>

                {onGenerateSuggestions && (
                    <button
                        type="button"
                        onClick={onGenerateSuggestions}
                        className="relative z-10 px-4.5 py-2.5 bg-white hover:bg-amber-50 text-indigo-950 font-extrabold text-xs rounded-xl border border-white/90 shadow-md hover:shadow-lg transition-all flex items-center gap-2 self-start md:self-center active:scale-95 cursor-pointer"
                    >
                        <span className="text-amber-500 text-sm">✨</span>
                        <span>Auto-Generate Suggestions</span>
                    </button>
                )}
            </div>

            {/* ── Day-wise Layout (Tabs & Day Management) ── */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                    <h3 className="text-base font-bold text-gray-900">Day-by-Day Timeline</h3>
                    <div className="flex items-center gap-2">
                        {onAddDay && (
                            <button
                                onClick={onAddDay}
                                className="px-3 py-1.5 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-xl text-xs font-semibold border border-primary-200 transition-colors"
                            >
                                + Add Day
                            </button>
                        )}
                        {onRemoveDay && days.length > 1 && (
                            <button
                                onClick={() => onRemoveDay(activeDay?.day)}
                                className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl text-xs font-semibold border border-red-200 transition-colors"
                            >
                                Remove Day {activeDay?.day}
                            </button>
                        )}
                    </div>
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

            {/* ── Active Day Content & Activity Blocks ── */}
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

                    {/* Activity Blocks */}
                    <div className="flex flex-col gap-3">
                        {(!activeDay.activities || activeDay.activities.length === 0) ? (
                            <div className="py-8 text-center bg-gray-50/70 rounded-xl border border-dashed border-gray-200">
                                <p className="text-sm text-gray-500 font-medium mb-1">No activities planned for Day {activeDay.day} yet.</p>
                                <p className="text-xs text-gray-400">Add an activity using the form below.</p>
                            </div>
                        ) : (
                            activeDay.activities.map((activity, aIdx) => (
                                <div key={activity.id || aIdx} className="relative">
                                    <ActivityCard
                                        activity={activity}
                                        onUpdate={(updated) => onUpdateActivity && onUpdateActivity(activeDay.day, updated)}
                                        onDelete={(actId) => onDeleteActivity && onDeleteActivity(activeDay.day, actId)}
                                    />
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
                                    placeholder="Activity name (e.g. Red Fort)"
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
