// src/pages/Explore/ExplorePage.jsx
import { useState } from 'react';
import SearchBar from '../../components/common/SearchBar';
import SearchResultRow from '../../components/explore/SearchResultRow';
import { usePageTitle } from '../../hooks/usePageTitle';
import { mockExploreResults } from '../../data/mockData';
import CreateTripModal from '../../components/trips/CreateTripModal';

function ExplorePage() {
    usePageTitle('Explore');
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [prefillDestination, setPrefillDestination] = useState(null);

    function handleResultClick(result) {
        setPrefillDestination({ destinationName: result.name, country: result.country || 'India' });
        setIsModalOpen(true);
    }

    // Client-side filter by search query
    const filteredResults = searchQuery.trim() === ''
        ? mockExploreResults
        : mockExploreResults.filter((r) =>
            r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.details.toLowerCase().includes(searchQuery.toLowerCase())
        );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            {/* Page header */}
            <div className="bg-white/70 backdrop-blur-sm border-b border-white/60 px-4 sm:px-8 py-4">
                <h1 className="text-3xl font-bold text-gray-900">Explore</h1>
                <p className="text-sm text-gray-500 mt-0.5">Discover your next destination</p>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 flex flex-col gap-6">
                {/* Search bar */}
                <SearchBar
                    placeholder="Search cities, activities, regions…"
                    showControls
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />

                {/* Results section */}
                <section>
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">
                        {searchQuery.trim()
                            ? `Results for "${searchQuery}" (${filteredResults.length})`
                            : `Top Destinations (${filteredResults.length})`
                        }
                    </h2>

                    {filteredResults.length === 0 ? (
                        <div className="text-center py-16">
                            <span className="text-5xl mb-4 block">🔍</span>
                            <p className="text-sm text-gray-500">No results found for &quot;{searchQuery}&quot;</p>
                            <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {filteredResults.map((result) => (
                                <SearchResultRow key={result.id} result={result} onClick={() => handleResultClick(result)} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
            <CreateTripModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialValues={prefillDestination}
            />
        </div>
    );
}

export default ExplorePage;
