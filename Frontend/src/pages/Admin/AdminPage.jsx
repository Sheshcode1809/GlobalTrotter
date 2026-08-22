import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { usePageTitle } from '../../hooks/usePageTitle';

function AdminPage() {
    usePageTitle('Admin Dashboard');
    const [trips, setTrips] = useState([]);
    const [users, setUsers] = useState([]);
    const [query, setQuery] = useState('');
    const navigate = useNavigate();

    function refresh() {
        Promise.all([api.getTrips(), api.getUsers()]).then(([tripData, userData]) => {
            setTrips(tripData);
            setUsers(userData);
        });
    }
    useEffect(refresh, []);

    const totalBudget = trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0);
    const popularDestinations = Object.entries(trips.reduce((counts, trip) => {
        counts[trip.destination_name] = (counts[trip.destination_name] || 0) + 1;
        return counts;
    }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const filteredTrips = trips.filter((trip) => `${trip.title} ${trip.destination_name}`.toLowerCase().includes(query.toLowerCase()));

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            <header className="bg-white/80 border-b border-gray-100 px-4 sm:px-8 py-5">
                <div className="max-w-6xl mx-auto flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-primary-600">Operations</p><h1 className="text-3xl font-bold text-gray-900 mt-1">Admin Dashboard</h1><p className="text-sm text-gray-500 mt-1">Monitor demo adoption, trips, and engagement.</p></div><button onClick={() => { localStorage.removeItem('gt_admin_auth'); navigate('/admin/login'); }} className="text-sm font-semibold text-gray-600 hover:text-red-600">Admin logout</button></div>
            </header>
            <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Metric label="Users" value={users.length} />
                    <Metric label="Trips created" value={trips.length} />
                    <Metric label="Planned value" value={formatCurrency(totalBudget)} />
                    <Metric label="Active trips" value={trips.filter((trip) => trip.status !== 'completed').length} />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
                    <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4"><div><h2 className="text-lg font-semibold text-gray-900">Trip management</h2><p className="text-xs text-gray-500 mt-1">Search and remove demo records.</p></div><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search trips" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" /></div>
                        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs uppercase text-gray-400 border-b"><tr><th className="py-3">Trip</th><th>Destination</th><th>Status</th><th>Budget</th><th /></tr></thead><tbody>{filteredTrips.map((trip) => <tr key={trip.id} className="border-b last:border-0"><td className="py-3 font-medium text-gray-800">{trip.title}</td><td className="text-gray-500">{trip.destination_name}, {trip.country}</td><td><span className="capitalize text-gray-600">{trip.status}</span></td><td className="text-gray-600">{formatCurrency(trip.budget)}</td><td className="text-right"><button onClick={() => { api.deleteTrip(trip.id).then(refresh); }} className="text-xs font-semibold text-red-500 hover:text-red-700">Delete</button></td></tr>)}</tbody></table></div>
                    </section>
                    <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-5"><h2 className="text-lg font-semibold text-gray-900">Popular destinations</h2><div className="mt-4 space-y-4">{popularDestinations.map(([name, count]) => <div key={name}><div className="flex justify-between text-sm"><span className="text-gray-600">{name}</span><strong>{count}</strong></div><div className="h-2 rounded-full bg-gray-100 mt-2"><div className="h-full rounded-full bg-primary-500" style={{ width: `${Math.max(12, count / Math.max(1, trips.length) * 100)}%` }} /></div></div>)}{popularDestinations.length === 0 && <p className="text-sm text-gray-400">No trip data yet.</p>}</div></section>
                </div>
                <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-5"><h2 className="text-lg font-semibold text-gray-900 mb-4">User management</h2><div className="divide-y divide-gray-100">{users.map((user) => <div key={user.email} className="py-3 flex items-center justify-between"><div><p className="font-medium text-gray-800">{user.name || `${user.firstName || ''} ${user.lastName || ''}`}</p><p className="text-xs text-gray-500">{user.email}</p></div><button onClick={() => { api.deleteUser(user.email).then(refresh); }} className="text-xs font-semibold text-red-500">Remove user</button></div>)}{users.length === 0 && <p className="text-sm text-gray-400">No registered demo users yet.</p>}</div></section>
            </main>
        </div>
    );
}
function Metric({ label, value }) { return <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5"><p className="text-sm text-gray-500">{label}</p><p className="text-2xl font-bold text-gray-900 mt-2">{value}</p></div>; }
export default AdminPage;
