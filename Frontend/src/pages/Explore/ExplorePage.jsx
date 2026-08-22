// src/pages/Explore/ExplorePage.jsx
// Matches wireframe Screen 8: Activity Search / City Search
// Shows search bar + filterable results list

import { useState, useEffect } from 'react';
import SearchBar from '../../components/common/SearchBar';
import SearchResultRow from '../../components/explore/SearchResultRow';
import Loader from '../../components/common/Loader';
import { api } from '../../services/api';

// Mock data — fallback until backend /cities endpoint is fully wired
const mockResults = [
    { id: '1', name: 'Tokyo', type: 'city', details: 'Capital of Japan, known for modern architecture, temples, and vibrant culture.' },
    { id: '2', name: 'Paris', type: 'city', details: 'The City of Light, famous for the Eiffel Tower, art, fashion, and cuisine.' },
    { id: '3', name: 'Scuba Diving', type: 'activity', details: 'Explore underwater ecosystems and marine life in crystal-clear waters.' },
    { id: '4', name: 'Kyoto', type: 'city', details: 'Historic city in Japan with classical Buddhist temples, gardens, and palaces.' },
    { id: '5', name: 'Hiking', type: 'activity', details: 'Trek through mountain trails and national parks with breathtaking views.' },
    { id: '6', name: 'Barcelona', type: 'city', details: 'Spanish coastal city known for art, architecture, and Mediterranean beaches.' },
    { id: '7', name: 'Cooking Classes', type: 'activity', details: 'Learn to prepare authentic local dishes with expert chefs.' },
];

function ExplorePage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        // TODO: wire to api.searchCities() once backend is live
        // For now, use mock data
        setTimeout(() => {
            setResults(mockResults);
            setIsLoading(false);
        }, 300);
    }, []);

    // Client-side filter by search query
    const filteredResults = searchQuery.trim() === ''
        ? results
        : results.filter((r) =>
            r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.details.toLowerCase().includes(searchQuery.toLowerCase())
        );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Page header */}
            <div className="bg-white border-b border-gray-100 px-4 sm:px-8 py-4">
                <h1 className="text-xl font-bold text-gray-900">Explore</h1>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 flex flex-col gap-6">
                {/* Search bar + controls */}
                <SearchBar
                    placeholder="Search cities or activities…"
                    showControls
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />

                {/* Results section */}
                <section>
                    <h2 className="text-base font-semibold text-gray-800 mb-4">
                        Results {filteredResults.length > 0 && `(${filteredResults.length})`}
                    </h2>

                    {isLoading ? (
                        <Loader label="Loading results…" />
                    ) : filteredResults.length === 0 ? (
                        <p className="text-sm text-gray-400 italic py-8 text-center">
                            No results found. Try a different search term.
                        </p>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {filteredResults.map((result) => (
                                <SearchResultRow key={result.id} result={result} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default ExplorePage;
