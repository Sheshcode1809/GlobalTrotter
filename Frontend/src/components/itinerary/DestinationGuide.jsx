import { useState } from 'react';
import { mockDestinationGuides } from '../../data/mockData';
import { formatCurrency } from '../../utils/formatters';

function DestinationGuide({ destination, onAddActivity }) {
    const guide = mockDestinationGuides[destination] || mockDestinationGuides.Manali;
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('all');
    const categories = ['all', ...new Set(guide.places.map((place) => place.type))];
    const places = guide.places.filter((place) => (
        (category === 'all' || place.type === category) &&
        `${place.name} ${place.detail}`.toLowerCase().includes(query.toLowerCase())
    ));

    return (
        <section className="bg-white border border-gray-100 rounded-2xl shadow-card p-5 mb-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">Explore {destination}</p>
                    <h2 className="text-lg font-semibold text-gray-900 mt-1">Places to go and things to do</h2>
                    <p className="text-xs text-gray-500 mt-1">{guide.updated}. Curated demo recommendations until a live travel API is connected.</p>
                </div>
                <span className="text-xs rounded-full bg-orange-50 text-orange-700 px-3 py-1 font-semibold">Live trends demo</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search places or activities" className="flex-1 min-w-[220px] px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                <select value={category} onChange={(event) => setCategory(event.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm" aria-label="Filter places">
                    {categories.map((item) => <option key={item} value={item}>{item === 'all' ? 'All interests' : item}</option>)}
                </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                {places.map((place) => (
                    <article key={place.name} className="border border-gray-100 rounded-xl p-4 hover:border-primary-200 transition-colors">
                        <div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold text-gray-900">{place.name}</h3><p className="text-xs text-primary-600 mt-1">{place.type} · {place.duration}</p></div><span className="text-[11px] font-semibold rounded-full bg-green-50 text-green-700 px-2 py-1">{place.trend}</span></div>
                        <p className="text-sm text-gray-600 leading-5 mt-3">{place.detail}</p>
                        <div className="flex items-center justify-between mt-4"><span className="text-sm font-semibold text-gray-800">{place.cost ? formatCurrency(place.cost) : 'Free'}</span><button type="button" onClick={() => onAddActivity({ id: `guide-${Date.now()}`, name: place.name, time: '', cost: place.cost })} className="px-3 py-1.5 rounded-lg bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700">Add to Day</button></div>
                    </article>
                ))}
            </div>
            {places.length === 0 && <p className="text-sm text-gray-400 py-5 text-center">No recommendations match your search.</p>}
        </section>
    );
}

export default DestinationGuide;
