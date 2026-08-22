// src/components/trips/TripListItem.jsx
import { Link, useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatters';

const statusConfig = {
    ongoing: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500', label: 'Ongoing' },
    upcoming: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500', label: 'Upcoming' },
    completed: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', dot: 'bg-gray-400', label: 'Completed' },
};

function TripListItem({ trip }) {
    const navigate = useNavigate();
    const { id, title, destination_name, country, start_date, end_date, status, budget, notes } = trip;
    const config = statusConfig[status] || statusConfig.upcoming;

    const displayDateRange = start_date && end_date
        ? `${new Date(start_date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} – ${new Date(end_date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}`
        : '';

    return (
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Left: Trip Metadata */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold text-gray-900 truncate">
                            {title}
                        </h3>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                            {config.label}
                        </span>
                    </div>

                    <p className="text-sm text-gray-600">
                        📍 {destination_name}{country ? `, ${country}` : ''} · 🗓️ {displayDateRange}
                    </p>

                    {notes && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-1">
                            💬 {notes}
                        </p>
                    )}
                </div>

                {/* Right: Budget & Itinerary Action */}
                <div className="flex items-center gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100 justify-between sm:justify-end">
                    {/* Budget Badge */}
                    <div className="bg-blue-50/80 border border-blue-100 rounded-xl px-3.5 py-1.5 text-right">
                        <p className="text-[10px] uppercase font-bold text-blue-600 tracking-wider">Trip Budget</p>
                        <p className="text-base font-extrabold text-blue-900">
                            {budget ? formatCurrency(budget) : '₹0'}
                        </p>
                    </div>

                    {/* Itinerary Action Button */}
                    <Link
                        to={`/trips/${id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white text-xs font-semibold rounded-xl shadow-card hover:shadow-floating transition-all duration-200"
                    >
                        <span>📋 View Itinerary</span>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default TripListItem;
