// src/components/trips/TripListItem.jsx
// Full-width trip row for the User Trip Listing page.
// Shows trip name, date range, status badge, and budget — navigates to /trips/:id on click.

import { Link } from 'react-router-dom';

const statusConfig = {
    ongoing: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500', label: 'Ongoing' },
    upcoming: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500', label: 'Upcoming' },
    completed: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', dot: 'bg-gray-400', label: 'Completed' },
};

import { formatCurrency } from '../../utils/formatters';

function TripListItem({ trip }) {
    const { id, title, destination_name, start_date, end_date, status, budget } = trip;
    const config = statusConfig[status] || statusConfig.completed;

    const displayDateRange = start_date && end_date
        ? `${new Date(start_date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} – ${new Date(end_date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}`
        : '';

    return (
        <Link
            to={`/trips/${id}`}
            className="block w-full bg-white border border-gray-100 rounded-2xl px-5 py-4
                       shadow-card hover:shadow-card-hover hover:-translate-y-0.5
                       transition-all duration-200 cursor-pointer group"
        >
            <div className="flex items-center justify-between gap-4">
                {/* Left: Trip info */}
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900 truncate
                                   group-hover:text-primary-600 transition-colors">
                        {title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5">{destination_name} · {displayDateRange}</p>
                </div>

                {/* Right: budget + status */}
                <div className="flex items-center gap-3 flex-shrink-0">
                    {budget !== undefined && budget !== null && (
                        <span className="text-sm font-semibold text-gray-700">
                            {formatCurrency(budget)}
                        </span>
                    )}
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full
                                      text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                        {config.label}
                    </span>
                </div>
            </div>
        </Link>
    );
}

export default TripListItem;
