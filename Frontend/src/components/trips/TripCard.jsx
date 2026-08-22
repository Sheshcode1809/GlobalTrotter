// src/components/trips/TripCard.jsx
// Photo-card trip tile.
// Expects trip.coverImageSeed (used to seed picsum), trip.budget (INR).
// NOTE: picsum.photos seed is a demo placeholder — swap for licensed imagery before launch.
import { useNavigate } from 'react-router-dom';
import ImageWithFallback from '../common/ImageWithFallback';
import { formatCurrency } from '../../utils/formatters';

function TripCard({ trip }) {
    const navigate = useNavigate();
    const { id, title, destination_name, start_date, end_date, coverImageSeed, budget } = trip;

    // Build a friendly date-range label from the contract's raw dates
    const displayDateRange = start_date && end_date
        ? `${new Date(start_date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} – ${new Date(end_date + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}`
        : null;

    const imgSrc = coverImageSeed
        ? `https://picsum.photos/seed/${coverImageSeed}/400/300`
        : `https://picsum.photos/seed/${id}/400/300`;

    return (
        <button
            onClick={() => navigate(`/trips/${id}`)}
            className="group flex-shrink-0 w-56 rounded-2xl overflow-hidden shadow-card
                hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200
                cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
                relative text-left"
            aria-label={`View trip: ${title}`}
        >
            {/* Full-bleed cover photo */}
            <div className="relative w-full h-40 overflow-hidden">
                <ImageWithFallback
                    src={imgSrc}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                {/* Budget badge — top right */}
                {budget !== undefined && budget !== null && (
                    <span className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm
                                     rounded-full px-2.5 py-1 text-xs font-semibold text-gray-800
                                     shadow-sm">
                        {formatCurrency(budget)}
                    </span>
                )}

                {/* Trip name + dates over image — bottom left */}
                <div className="absolute bottom-0 left-0 right-0 px-3 pb-3">
                    <p className="text-white font-semibold text-sm leading-tight line-clamp-1">{title}</p>
                    {destination_name && <p className="text-white/80 text-xs mt-0.5">{destination_name}</p>}
                    {displayDateRange && (
                        <p className="text-white/80 text-xs">{displayDateRange}</p>
                    )}
                </div>
            </div>
        </button>
    );
}

export default TripCard;
