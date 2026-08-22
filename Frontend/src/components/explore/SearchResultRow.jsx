// src/components/explore/SearchResultRow.jsx
// Full-width result row for the Explore page.
// Shows destination name, description, and a type badge.

// Destination emoji map for Indian/popular destinations
const destinationEmoji = {
    'goa': '🏖️',
    'manali': '🏔️',
    'jaipur': '🏰',
    'kerala': '🌴',
    'rishikesh': '🕉️',
    'andaman': '🤿',
    'bali': '🌺',
    'udaipur': '🛶',
    'leh': '⛰️',
    'ladakh': '⛰️',
    'default': '📍',
};

function getEmoji(name) {
    const key = name.toLowerCase().split(/[\s,]/)[0];
    return destinationEmoji[key] || destinationEmoji.default;
}

function SearchResultRow({ result, onClick }) {
    const { name, details } = result;

    return (
        <button type="button" onClick={onClick} className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4
                        shadow-card hover:shadow-card-hover hover:-translate-y-0.5
                        transition-all duration-200 cursor-pointer group">
            <div className="flex items-start gap-4">
                {/* Emoji icon */}
                <div className="flex-shrink-0 w-11 h-11 rounded-2xl bg-primary-50
                                flex items-center justify-center text-2xl shadow-sm">
                    {getEmoji(name)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900
                                   group-hover:text-primary-600 transition-colors">
                        {name}
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{details}</p>
                </div>

                {/* Arrow indicator */}
                <div className="flex-shrink-0 text-gray-300 group-hover:text-primary-400
                                transition-colors self-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </div>
            </div>
        </button>
    );
}

export default SearchResultRow;
