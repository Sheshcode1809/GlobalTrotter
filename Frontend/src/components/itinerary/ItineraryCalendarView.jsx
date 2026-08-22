// src/components/itinerary/ItineraryCalendarView.jsx
// Matches wireframe Screen 11: month-grid calendar with trip name overlaid on date range

import { useState } from 'react';
import { getMonthGrid, formatMonthYear, isInRange } from '../../utils/calendarUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function ItineraryCalendarView({ trip }) {
    // Default to the month of the trip's start date (or current month)
    const defaultDate = trip?.start_date ? new Date(trip.start_date + 'T00:00:00') : new Date();

    const [year, setYear] = useState(defaultDate.getFullYear());
    const [month, setMonth] = useState(defaultDate.getMonth());

    function prevMonth() {
        if (month === 0) { setYear((y) => y - 1); setMonth(11); }
        else setMonth((m) => m - 1);
    }

    function nextMonth() {
        if (month === 11) { setYear((y) => y + 1); setMonth(0); }
        else setMonth((m) => m + 1);
    }

    const weeks = getMonthGrid(year, month);

    // Determine if this cell falls in the trip range
    const tripName = trip?.title ?? 'This Trip';
    const tripStart = trip?.start_date;
    const tripEnd = trip?.end_date;

    return (
        <div className="flex flex-col gap-4">
            {/* Month header with prev/next nav */}
            <div className="flex items-center justify-between">
                <button
                    onClick={prevMonth}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                    aria-label="Previous month"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 className="text-base font-semibold text-gray-800">
                    {formatMonthYear(year, month)}
                </h2>
                <button
                    onClick={nextMonth}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                    aria-label="Next month"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>

            {/* Calendar grid */}
            <div className="border border-gray-200 rounded-xl overflow-hidden">
                {/* Weekday header */}
                <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
                    {WEEKDAYS.map((d) => (
                        <div key={d} className="py-2 text-center text-xs sm:text-xs font-semibold text-gray-500 uppercase tracking-wide">
                            {d}
                        </div>
                    ))}
                </div>

                {/* Date rows */}
                {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="grid grid-cols-7 border-b last:border-b-0 border-gray-100">
                        {week.map((cell, dIdx) => {
                            const inRange =
                                tripStart && tripEnd &&
                                isInRange(cell.date, tripStart, tripEnd);

                            // Detect start/end day of the trip range for rounding
                            const isRangeStart =
                                inRange &&
                                new Date(tripStart + 'T00:00:00').toDateString() === cell.date.toDateString();
                            const isRangeEnd =
                                inRange &&
                                new Date(tripEnd + 'T00:00:00').toDateString() === cell.date.toDateString();

                            return (
                                <div
                                    key={dIdx}
                                    className={[
                                        'min-h-[60px] sm:min-h-[72px] p-1 sm:p-1.5 border-r last:border-r-0 border-gray-100 flex flex-col gap-1',
                                        !cell.isCurrentMonth ? 'bg-gray-50' : 'bg-white',
                                    ].join(' ')}
                                >
                                    {/* Date number */}
                                    <span
                                        className={[
                                            'text-[10px] sm:text-xs font-medium w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full',
                                            !cell.isCurrentMonth
                                                ? 'text-gray-300'
                                                : 'text-gray-700',
                                        ].join(' ')}
                                    >
                                        {cell.date.getDate()}
                                    </span>

                                    {/* Trip label bar */}
                                    {inRange && (
                                        <div
                                            className={[
                                                'flex-1 flex items-center px-1 sm:px-1.5 py-0.5',
                                                'bg-primary-600 text-white text-[8px] sm:text-[10px] font-bold uppercase tracking-wide',
                                                'overflow-hidden whitespace-nowrap',
                                                isRangeStart ? 'rounded-l-full ml-0.5' : '-ml-1.5',
                                                isRangeEnd ? 'rounded-r-full mr-0.5' : '-mr-1.5',
                                            ].join(' ')}
                                        >
                                            {isRangeStart ? <span className="hidden sm:inline">{tripName}</span> : '\u00A0'}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>

        </div>
    );
}

export default ItineraryCalendarView;
