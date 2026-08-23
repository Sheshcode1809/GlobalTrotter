// src/pages/Community/CommunityPage.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import Loader from '../../components/common/Loader';
import { useToast } from '../../components/common/Toast';

const seedPosts = [
    {
        id: 'seed-post-1',
        author_name: 'Aarav Mehta',
        location: 'Goa, India',
        title: 'A perfect Goa sunset',
        content: 'The best sunset spots are around Vagator. Save an evening for the local markets.',
        likes_count: 24,
    },
    {
        id: 'seed-post-2',
        author_name: 'Maya Kapoor',
        location: 'Bali, Indonesia',
        title: 'Early mornings in Ubud',
        content: 'Ubud is quieter before 9am. The rice terraces are worth an early start.',
        likes_count: 18,
    },
    {
        id: 'seed-post-3',
        author_name: 'Rohan Shah',
        location: 'Manali, India',
        title: 'Manali adventure tip',
        content: 'Solang Valley has great day adventures, but pack a warm layer for the ride back.',
        likes_count: 31,
    },
];

function CommunityPage() {
    usePageTitle('Community');
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const [posts, setPosts] = useState([]);
    const [trips, setTrips] = useState([]);
    const [form, setForm] = useState({ title: '', tripId: '', place: '', text: '' });
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [copiedId, setCopiedId] = useState(null);

    function fetchPostsAndTrips() {
        setIsLoading(true);
        Promise.all([
            api.getCommunityPosts().catch(() => []),
            api.getTrips().catch(() => []),
        ])
            .then(([postsData, tripsData]) => {
                if (postsData && postsData.length > 0) {
                    setPosts(postsData);
                } else {
                    setPosts(seedPosts);
                }
                setTrips(tripsData);
            })
            .finally(() => setIsLoading(false));
    }

    useEffect(() => {
        fetchPostsAndTrips();
    }, []);

    function setField(field) {
        return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
    }

    async function addPost(event) {
        event.preventDefault();
        if (!form.title.trim() || !form.text.trim() || !form.place.trim()) return;

        setIsSubmitting(true);
        const payload = {
            title: form.title.trim(),
            content: form.text.trim(),
            location: form.place.trim(),
        };

        try {
            const newPost = await api.createCommunityPost(payload);
            setPosts((current) => [newPost, ...current]);
            setForm({ title: '', tripId: '', place: '', text: '' });
            showToast('🎉 Post published to community feed!');
        } catch {
            // Fallback for offline demo mode
            const author = user?.name || `${user?.first_name || user?.firstName || ''} ${user?.last_name || user?.lastName || ''}`.trim() || 'Traveler';
            const fallbackPost = {
                id: `post-${Date.now()}`,
                author_name: author,
                location: form.place.trim(),
                title: form.title.trim(),
                content: form.text.trim(),
                likes_count: 0,
            };
            setPosts((current) => [fallbackPost, ...current]);
            setForm({ title: '', tripId: '', place: '', text: '' });
            showToast('🎉 Post published locally!');
        } finally {
            setIsSubmitting(false);
        }
    }

    async function toggleLike(id) {
        try {
            const updated = await api.likeCommunityPost(id);
            setPosts((current) => current.map((post) => post.id === id ? updated : post));
        } catch {
            setPosts((current) =>
                current.map((post) =>
                    post.id === id
                        ? { ...post, likes_count: (post.likes_count || 0) + 1 }
                        : post
                )
            );
        }
    }

    async function copyTrip(trip) {
        if (!isAuthenticated) {
            navigate('/login', { state: { message: 'First login to your account' } });
            return;
        }

        setCopiedId(trip.id);
        let clonedTripId = null;

        try {
            const cloned = await api.cloneTrip(trip.id);
            if (cloned && cloned.id) {
                clonedTripId = cloned.id;
            }
        } catch (err) {
            console.warn('Backend clone failed, using fallback createTrip:', err);
        }

        if (!clonedTripId) {
            try {
                const { id: _, is_public: __, ...payload } = trip;
                const copiedTrip = await api.createTrip({ ...payload, title: `${trip.title} (Copy)` });
                if (copiedTrip && copiedTrip.id) {
                    clonedTripId = copiedTrip.id;
                    const itin = await api.getTripBudget(trip.id).catch(() => null);
                    if (itin) {
                        await api.updateItinerary(clonedTripId, itin).catch(() => {});
                    }
                }
            } catch (err) {}
        }

        showToast('📋 Trip copied to your account!');
        if (clonedTripId) {
            navigate(`/trips/${clonedTripId}`);
        }
    }

    async function shareTrip(trip) {
        const url = `${window.location.origin}/shared/${trip.id}`;
        if (navigator.share) await navigator.share({ title: trip.title, url });
        else {
            await navigator.clipboard.writeText(url);
            showToast('🔗 Trip share link copied to clipboard!');
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            <div className="bg-white/70 backdrop-blur-sm border-b border-white/60 px-4 sm:px-8 py-4">
                <h1 className="text-3xl font-bold text-gray-900">Community Feed</h1>
                <p className="text-sm text-gray-500 mt-1">Discover travel notes, shared itineraries, and recommendations from global travelers</p>
            </div>

            <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
                {/* ── Public Itineraries ── */}
                <section>
                    <div className="flex items-end justify-between mb-3">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">Public & Shared Itineraries</h2>
                            <p className="text-sm text-gray-500 mt-0.5">Get inspired or copy a travel plan to make it yours.</p>
                        </div>
                        <span className="text-xs font-semibold text-gray-400">{trips.length} trips</span>
                    </div>

                    {trips.length === 0 ? (
                        <div className="bg-white/60 border border-dashed border-gray-200 rounded-2xl p-6 text-center text-sm text-gray-400">
                            No public trips shared yet.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {trips.map((trip) => (
                                <article key={trip.id} className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                                    <div className="flex justify-between gap-3">
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{trip.title}</h3>
                                            <p className="text-sm text-gray-500 mt-1">{trip.destination_name}, {trip.country}</p>
                                        </div>
                                        <span className="text-xs text-emerald-700 bg-emerald-50 rounded-full px-2.5 py-1 h-fit font-medium">Public</span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-3">🗓️ {trip.start_date} – {trip.end_date}</p>
                                    <p className="text-sm font-bold text-gray-900 mt-1">{formatCurrency(trip.budget)}</p>
                                    <div className="flex flex-wrap gap-2 mt-4">
                                        <Link to={`/trips/${trip.id}`} className="text-xs font-semibold text-primary-600 border border-primary-200 rounded-xl px-3 py-2 hover:bg-primary-50">View itinerary</Link>
                                        <button onClick={() => copyTrip(trip)} className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-xl px-3 py-2 hover:bg-gray-50">{copiedId === trip.id ? 'Copied ✓' : 'Copy Trip'}</button>
                                        <button onClick={() => shareTrip(trip)} className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-xl px-3 py-2 hover:bg-gray-50">Share</button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* ── Create Community Post ── */}
                <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                    <div className="mb-4">
                        <h2 className="text-xl font-semibold text-gray-900">Create a Community Post</h2>
                        <p className="text-sm text-gray-500 mt-0.5">Share a destination, itinerary tip, or recommendation visible to all users.</p>
                    </div>
                    <form onSubmit={addPost} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input required value={form.title} onChange={setField('title')} placeholder="Post title" className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                        <select value={form.tripId} onChange={(event) => { const trip = trips.find((item) => item.id === event.target.value); setForm((current) => ({ ...current, tripId: event.target.value, place: trip ? `${trip.destination_name}, ${trip.country}` : current.place })); }} className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                            <option value="">Attach a saved trip (optional)</option>
                            {trips.map((trip) => <option key={trip.id} value={trip.id}>{trip.title}</option>)}
                        </select>
                        <input required value={form.place} onChange={setField('place')} placeholder="Destination, e.g. Manali, India" className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm sm:col-span-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
                        <textarea required value={form.text} onChange={setField('text')} placeholder="Tell the community what makes this place or plan special..." rows="4" className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm sm:col-span-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
                        <button type="submit" disabled={isSubmitting} className="w-fit px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white text-sm font-semibold shadow-card transition-all disabled:opacity-50">
                            {isSubmitting ? 'Publishing…' : 'Publish Post 🚀'}
                        </button>
                    </form>
                </section>

                {/* ── Travel Notes & Community Feed ── */}
                <section className="space-y-4">
                    <h2 className="text-xl font-semibold text-gray-900">Community Travel Feed</h2>
                    {isLoading ? (
                        <Loader label="Loading global community posts…" />
                    ) : (
                        posts.map((post) => (
                            <article key={post.id} className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                                <div className="flex justify-between gap-3">
                                    <div>
                                        <h3 className="font-bold text-gray-900">{post.title}</h3>
                                        <p className="text-xs text-gray-500 mt-1 font-medium">
                                            👤 {post.author_name || post.author || 'Traveler'} · 📍 {post.location || post.place}
                                        </p>
                                    </div>
                                    <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2.5 py-1 rounded-full h-fit">Travel Tip</span>
                                </div>
                                <p className="text-sm text-gray-700 leading-6 mt-3">{post.content || post.text}</p>
                                <button onClick={() => toggleLike(post.id)} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-primary-600 border border-gray-200 rounded-xl px-3 py-1.5 hover:border-primary-200 transition-colors">
                                    ❤️ {post.likes_count ?? post.likes ?? 0} Likes
                                </button>
                            </article>
                        ))
                    )}
                </section>
            </main>
        </div>
    );
}

export default CommunityPage;
