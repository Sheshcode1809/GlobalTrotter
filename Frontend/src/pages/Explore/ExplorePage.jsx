// src/pages/Explore/ExplorePage.jsx
import { useState, useEffect } from 'react';
import SearchBar from '../../components/common/SearchBar';
import SearchResultRow from '../../components/explore/SearchResultRow';
import Loader from '../../components/common/Loader';
import { usePageTitle } from '../../hooks/usePageTitle';
import { api } from '../../services/api';
import CreateTripModal from '../../components/trips/CreateTripModal';
import DestinationModal from '../../components/common/DestinationModal';
import { mockExploreResults } from '../../data/mockData';

function ExplorePage() {
    usePageTitle('Explore');
    const [searchQuery, setSearchQuery] = useState('');
    const [destinations, setDestinations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDestination, setSelectedDestination] = useState(null);
    const [prefillDestination, setPrefillDestination] = useState(null);

    useEffect(() => {
        setIsLoading(true);
        api.getDestinations()
            .then((data) => setDestinations(data && data.length > 0 ? data : mockExploreResults))
            .catch(() => setDestinations(mockExploreResults))
            .finally(() => setIsLoading(false));
    }, []);

    function handleResultClick(result) {
        setSelectedDestination(result);
    }

    function handlePlanFromDestination(planData) {
        setPrefillDestination(planData);
        setIsModalOpen(true);
    }

    const filteredResults = searchQuery.trim() === ''
        ? destinations
        : destinations.filter((r) =>
            r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (r.description && r.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (r.region_name && r.region_name.toLowerCase().includes(searchQuery.toLowerCase()))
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

                    {isLoading ? (
                        <Loader label="Loading destinations…" />
                    ) : filteredResults.length === 0 ? (
                        <div className="text-center py-16 bg-white/60 rounded-2xl border border-dashed border-gray-200">
                            <span className="text-5xl mb-4 block">🔍</span>
                            <p className="text-sm text-gray-500">No destinations found for &quot;{searchQuery}&quot;</p>
                            <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {filteredResults.map((result) => (
                                <SearchResultRow
                                    key={result.id}
                                    result={{
                                        id: result.id,
                                        name: result.name,
                                        country: result.region_name,
                                        details: result.description || 'Stunning landscapes & culture',
                                        rating: result.rating || 4.8,
                                        imageUrl: result.image_url,
                                    }}
                                    onClick={() => handleResultClick(result)}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
            <DestinationModal
                isOpen={Boolean(selectedDestination)}
                onClose={() => setSelectedDestination(null)}
                destination={selectedDestination}
                onPlanTrip={handlePlanFromDestination}
            />

            <CreateTripModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialValues={prefillDestination}
            />
        </div>
    );
}

export default ExplorePage;
