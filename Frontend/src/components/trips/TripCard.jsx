// src/components/trips/TripCard.jsx
import { useNavigate } from 'react-router-dom';

function TripCard({ trip }) {
    const navigate = useNavigate();
    const { id, name, dateRange, coverImage } = trip;

    return (
        <div
            onClick={() => navigate(`/trips/${id}`)}
            className="flex-shrink-0 w-56 rounded-lg border border-gray-200 bg-white shadow-sm
        hover:shadow-md transition-shadow duration-150 cursor-pointer overflow-hidden"
        >
            {/* Cover */}
            <div className="w-full h-32 bg-gradient-to-br from-primary-100 to-primary-50 flex items-center justify-center">
                {coverImage ? (
                    <img src={coverImage} alt={name} className="w-full h-full object-cover" />
                ) : (
                    <svg className="w-10 h-10 text-primary-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
                    </svg>
                )}
            </div>
            {/* Info */}
            <div className="px-3 py-2">
                <p className="text-sm font-semibold text-gray-800 truncate">{name}</p>
                {dateRange && <p className="text-xs text-gray-500 mt-0.5">{dateRange}</p>}
            </div>
        </div>
    );
}

export default TripCard;
