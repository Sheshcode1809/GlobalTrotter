// src/components/explore/SearchResultRow.jsx
// Full-width result row for the Explore page (Screen 8)
// Shows city/activity name and one-line description

function SearchResultRow({ result }) {
    const { name, details, type } = result;

    // Type badge (city vs activity)
    const typeConfig = {
        city: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'City' },
        activity: { bg: 'bg-green-50', text: 'text-green-700', label: 'Activity' },
    };

    const config = typeConfig[type] || typeConfig.city;

    return (
        <div className="w-full bg-white border border-gray-200 rounded-xl px-5 py-4 
                        hover:shadow-md hover:border-primary-300 transition-all duration-150 
                        cursor-pointer group">
            <div className="flex items-start gap-3">
                {/* Icon placeholder */}
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-gray-900 truncate 
                                       group-hover:text-primary-600 transition-colors">
                            {name}
                        </h3>
                        <span className={`flex-shrink-0 inline-flex items-center px-2 py-0.5 
                                          rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
                            {config.label}
                        </span>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-2">{details}</p>
                </div>
            </div>
        </div>
    );
}

export default SearchResultRow;
