import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { usePageTitle } from '../../hooks/usePageTitle';
import Loader from '../../components/common/Loader';

function AdminPage() {
    usePageTitle('Admin Dashboard');
    const [stats, setStats] = useState(null);
    const [trips, setTrips] = useState([]);
    const [users, setUsers] = useState([]);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    function refresh() {
        setIsLoading(true);
        Promise.all([
            api.getAdminStats().catch(() => null),
            api.getTrips().catch(() => []),
            api.getUsers().catch(() => []),
        ])
            .then(([statsData, tripData, userData]) => {
                setStats(statsData);
                setTrips(tripData);
                setUsers(userData);
            })
            .finally(() => setIsLoading(false));
    }

    useEffect(refresh, []);

    const totalBudget = trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0);
    const popularDestinations = Object.entries(trips.reduce((counts, trip) => {
        const dest = trip.destination_name || trip.place || 'Unknown';
        counts[dest] = (counts[dest] || 0) + 1;
        return counts;
    }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const filteredTrips = trips.filter((trip) =>
        `${trip.title || trip.name} ${trip.destination_name || trip.place}`.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            <header className="bg-white/80 border-b border-gray-100 px-4 sm:px-8 py-5">
                <div className="max-w-6xl mx-auto flex items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-primary-600">Operations</p>
                        <h1 className="text-3xl font-bold text-gray-900 mt-1">Admin Dashboard</h1>
                        <p className="text-sm text-gray-500 mt-1">Monitor platform adoption, trips, and user activity.</p>
                    </div>
                    <button
                        onClick={() => {
                            localStorage.removeItem('gt_admin_auth');
                            navigate('/admin/login');
                        }}
                        className="text-sm font-semibold text-gray-600 hover:text-red-600 px-3 py-1.5 border border-gray-200 rounded-xl hover:border-red-200 transition-colors"
                    >
                        Admin logout
                    </button>
                </div>
            </header>

            {isLoading ? (
                <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12">
                    <Loader label="Loading system telemetry…" />
                </div>
            ) : (
                <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Metric label="Users Registered" value={stats?.total_users ?? users.length} />
                        <Metric label="Trips Created" value={stats?.total_trips ?? trips.length} />
                        <Metric label="Planned Trip Value" value={formatCurrency(totalBudget)} />
                        <Metric label="Community Posts" value={stats?.total_community_posts ?? 0} />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
                        <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900">Trip management</h2>
                                    <p className="text-xs text-gray-500 mt-1">Search and manage system records.</p>
                                </div>
                                <input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Search trips"
                                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                                />
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="text-xs uppercase text-gray-400 border-b">
                                        <tr>
                                            <th className="py-3">Trip</th>
                                            <th>Destination</th>
                                            <th>Status</th>
                                            <th>Budget</th>
                                            <th />
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredTrips.map((trip) => (
                                            <tr key={trip.id} className="border-b last:border-0">
                                                <td className="py-3 font-medium text-gray-800">{trip.title || trip.name}</td>
                                                <td className="text-gray-500">{trip.destination_name || trip.place}, {trip.country || 'Global'}</td>
                                                <td><span className="capitalize text-gray-600">{trip.status || 'upcoming'}</span></td>
                                                <td className="text-gray-600">{formatCurrency(trip.budget)}</td>
                                                <td className="text-right">
                                                    <button
                                                        onClick={() => {
                                                            api.deleteTrip(trip.id).then(refresh);
                                                        }}
                                                        className="text-xs font-semibold text-red-500 hover:text-red-700"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredTrips.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="py-4 text-center text-gray-400">No trips found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                            <h2 className="text-lg font-semibold text-gray-900">Popular destinations</h2>
                            <div className="mt-4 space-y-4">
                                {popularDestinations.map(([name, count]) => (
                                    <div key={name}>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">{name}</span>
                                            <strong>{count}</strong>
                                        </div>
                                        <div className="h-2 rounded-full bg-gray-100 mt-2">
                                            <div
                                                className="h-full rounded-full bg-primary-500"
                                                style={{ width: `${Math.max(12, (count / Math.max(1, trips.length)) * 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                                {popularDestinations.length === 0 && <p className="text-sm text-gray-400">No trip data yet.</p>}
                            </div>
                        </section>
                    </div>

                    <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">User management</h2>
                        <div className="divide-y divide-gray-100">
                            {users.map((user) => (
                                <div key={user.id || user.email} className="py-3 flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-800">
                                            {user.first_name || user.firstName} {user.last_name || user.lastName}
                                        </p>
                                        <p className="text-xs text-gray-500">{user.email} · {user.city}, {user.country}</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            api.deleteUser(user.email).then(refresh);
                                        }}
                                        className="text-xs font-semibold text-red-500 hover:text-red-700"
                                    >
                                        Remove user
                                    </button>
                                </div>
                            ))}
                            {users.length === 0 && <p className="text-sm text-gray-400">No registered users yet.</p>}
                        </div>
                    </section>
                </main>
            )}
        </div>
    );
}

function Metric({ label, value }) {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
    );
}

export default AdminPage;
