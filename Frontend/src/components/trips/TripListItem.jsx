// src/components/trips/TripListItem.jsx
// Full-width trip row for the User Trip Listing page (Screen 6)
// Shows trip name, date range, and status indicator — navigates to /trips/:id on click

import { Link } from 'react-router-dom';

function TripListItem({ trip }) {
    const { id, name, dateRange, status } = trip;

    // Status badge colors
    const statusConfig = {
        ongoing: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', label: 'Ongoing' },
        upcoming: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', label: 'Upcoming' },
        completed: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', label: 'Completed' },
    };

    const config = statusConfig[status] || statusConfig.completed;

    return (
        <Link
            to={`/trips/${id}`}
            className="block w-full bg-white border border-gray-200 rounded-xl px-5 py-4 
                       hover:shadow-md hover:border-primary-300 transition-all duration-150 
                       cursor-pointer group"
        >
            <div className="flex items-start justify-between gap-4">
                {/* Left: Trip info */}
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900 truncate 
                                   group-hover:text-primary-600 transition-colors">
                        {name}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">{dateRange}</p>
                </div>

                {/* Right: Status badge */}
                <span className={`flex-shrink-0 inline-flex items-center px-3 py-1 rounded-full 
                                  text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
                    {config.label}
                </span>
            </div>
        </Link>
    );
}

export default TripListItem;
