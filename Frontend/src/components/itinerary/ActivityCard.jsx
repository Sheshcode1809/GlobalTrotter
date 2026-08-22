// src/components/itinerary/ActivityCard.jsx
import { formatCurrency } from '../../utils/formatters';

function ActivityCard({ activity }) {
    const { name, time, cost } = activity;

    return (
        <div className="flex items-start gap-3 bg-white rounded-xl border border-gray-200
      px-4 py-3 shadow-sm hover:shadow-md transition-shadow duration-150 cursor-default">
            {/* Activity info — left, flex-grow */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{name}</p>
                {time && (
                    <p className="text-xs text-gray-400 mt-0.5">{time}</p>
                )}
            </div>

            {/* Expense box — right, shrink */}
            <div className="flex-shrink-0 border border-gray-200 rounded-lg px-3 py-1.5 text-right
        bg-gray-50">
                <p className="text-xs text-gray-400 leading-none mb-0.5">Cost</p>
                <p className="text-sm font-semibold text-primary-700 whitespace-nowrap">
                    {cost === 0 ? 'Free' : formatCurrency(cost)}
                </p>
            </div>
        </div>
    );
}

export default ActivityCard;
