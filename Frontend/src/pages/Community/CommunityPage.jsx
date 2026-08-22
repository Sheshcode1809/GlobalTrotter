import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const seedPosts = [
    { id: 'post-1', author: 'Aarav Mehta', place: 'Goa, India', title: 'A perfect Goa sunset', text: 'The best sunset spots are around Vagator. Save an evening for the local markets.', likes: 24, liked: false },
    { id: 'post-2', author: 'Maya Kapoor', place: 'Bali, Indonesia', title: 'Early mornings in Ubud', text: 'Ubud is quieter before 9am. The rice terraces are worth an early start.', likes: 18, liked: false },
    { id: 'post-3', author: 'Rohan Shah', place: 'Manali, India', title: 'Manali adventure tip', text: 'Solang Valley has great day adventures, but pack a warm layer for the ride back.', likes: 31, liked: false },
];

const POSTS_KEY = 'gt_community_posts';

function CommunityPage() {
    usePageTitle('Community');
    const { user } = useAuth();
    const [posts, setPosts] = useState(() => JSON.parse(localStorage.getItem(POSTS_KEY) || 'null') || seedPosts);
    const [trips, setTrips] = useState([]);
    const [form, setForm] = useState({ title: '', tripId: '', place: '', text: '' });
    const [copiedId, setCopiedId] = useState(null);

    useEffect(() => { api.getTrips().then(setTrips); }, []);
    useEffect(() => { localStorage.setItem(POSTS_KEY, JSON.stringify(posts)); }, [posts]);

    function setField(field) {
        return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
    }

    function addPost(event) {
        event.preventDefault();
        if (!form.title.trim() || !form.text.trim() || !form.place.trim()) return;
        const selectedTrip = trips.find((trip) => trip.id === form.tripId);
        const author = user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'You';
        setPosts((current) => [{ id: `post-${Date.now()}`, author, place: form.place.trim(), title: form.title.trim(), text: form.text.trim(), tripId: selectedTrip?.id || null, likes: 0, liked: false }, ...current]);
        setForm({ title: '', tripId: '', place: '', text: '' });
    }

    function toggleLike(id) {
        setPosts((current) => current.map((post) => post.id === id ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) } : post));
    }

    async function copyTrip(trip) {
        const { id, is_public, ...payload } = trip;
        const copiedTrip = await api.createTrip({ ...payload, title: `${trip.title} (Copy)` });
        await api.updateItinerary(copiedTrip.id, await api.getTripBudget(trip.id));
        setCopiedId(trip.id);
    }

    async function shareTrip(trip) {
        const url = `${window.location.origin}/shared/${trip.id}`;
        if (navigator.share) await navigator.share({ title: trip.title, url });
        else await navigator.clipboard.writeText(url);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            <div className="bg-white/70 border-b border-white/60 px-4 sm:px-8 py-4"><h1 className="text-3xl font-bold text-gray-900">Community</h1><p className="text-sm text-gray-500 mt-1">Discover public itineraries and share ideas with fellow travelers</p></div>
            <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
                <section>
                    <div className="flex items-end justify-between mb-3"><div><h2 className="text-xl font-semibold text-gray-900">Public itineraries</h2><p className="text-sm text-gray-500 mt-1">Get inspired, share a link, or copy a trip to make it yours.</p></div><span className="text-xs text-gray-400">{trips.length} trips</span></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{trips.map((trip) => <article key={trip.id} className="bg-white rounded-2xl border border-gray-100 shadow-card p-5"><div className="flex justify-between gap-3"><div><h3 className="font-semibold text-gray-900">{trip.title}</h3><p className="text-sm text-gray-500 mt-1">{trip.destination_name}, {trip.country}</p></div><span className="text-xs text-green-700 bg-green-50 rounded-full px-2 py-1 h-fit">Public</span></div><p className="text-xs text-gray-500 mt-4">{trip.start_date} – {trip.end_date}</p><p className="text-sm font-semibold text-gray-800 mt-1">{formatCurrency(trip.budget)}</p><div className="flex flex-wrap gap-2 mt-4"><Link to={`/shared/${trip.id}`} className="text-xs font-semibold text-primary-600 border border-primary-200 rounded-lg px-3 py-2">View itinerary</Link><button onClick={() => copyTrip(trip)} className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg px-3 py-2">{copiedId === trip.id ? 'Copied' : 'Copy Trip'}</button><button onClick={() => shareTrip(trip)} className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg px-3 py-2">Share</button></div></article>)}</div>
                </section>
                <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-6"><div className="mb-4"><h2 className="text-xl font-semibold text-gray-900">Create a community post</h2><p className="text-sm text-gray-500 mt-1">Share a destination, itinerary idea, or travel tip with everyone.</p></div><form onSubmit={addPost} className="grid grid-cols-1 sm:grid-cols-2 gap-4"><input required value={form.title} onChange={setField('title')} placeholder="Post title" className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm" /><select value={form.tripId} onChange={(event) => { const trip = trips.find((item) => item.id === event.target.value); setForm((current) => ({ ...current, tripId: event.target.value, place: trip ? `${trip.destination_name}, ${trip.country}` : current.place })); }} className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm"><option value="">Attach a saved trip (optional)</option>{trips.map((trip) => <option key={trip.id} value={trip.id}>{trip.title}</option>)}</select><input required value={form.place} onChange={setField('place')} placeholder="Destination, e.g. Manali, India" className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm sm:col-span-2" /><textarea required value={form.text} onChange={setField('text')} placeholder="Tell the community what makes this place or plan special..." rows="4" className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm sm:col-span-2" /><button type="submit" className="w-fit px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700">Publish post</button></form></section>
                <section className="space-y-4"><h2 className="text-xl font-semibold text-gray-900">Travel notes</h2>{posts.map((post) => <article key={post.id} className="bg-white rounded-2xl border border-gray-100 shadow-card p-5"><div className="flex justify-between gap-3"><div><h3 className="font-semibold text-gray-900">{post.title}</h3><p className="text-xs text-gray-500 mt-1">{post.author} · {post.place}</p></div><span className="text-xs text-primary-600">Travel tip</span></div><p className="text-sm text-gray-700 leading-6 mt-4">{post.text}</p><button onClick={() => toggleLike(post.id)} className={`mt-4 text-sm font-medium ${post.liked ? 'text-primary-600' : 'text-gray-500'}`}>♥ {post.likes} likes</button></article>)}</section>
            </main>
        </div>
    );
}

export default CommunityPage;
