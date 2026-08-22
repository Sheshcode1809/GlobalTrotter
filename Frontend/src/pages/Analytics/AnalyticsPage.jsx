import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { usePageTitle } from '../../hooks/usePageTitle';
import Loader from '../../components/common/Loader';

function AnalyticsPage() {
    usePageTitle('Analytics');
    const [analytics, setAnalytics] = useState(null);
    const [trips, setTrips] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        Promise.all([
            api.getAnalyticsSummary().catch(() => null),
            api.getTrips().catch(() => []),
        ])
            .then(([summary, userTrips]) => {
                setAnalytics(summary);
                setTrips(userTrips);
            })
            .finally(() => setIsLoading(false));
    }, []);

    const totalBudget = trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0);
    const averageBudget = trips.length ? totalBudget / trips.length : 0;
    const statusCounts = ['upcoming', 'ongoing', 'completed'].map((status) => ({
        status,
        count: trips.filter((trip) => trip.status === status).length,
    }));

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
            <div className="bg-white/70 border-b border-white/60 px-4 sm:px-8 py-4">
                <h1 className="text-3xl font-bold text-gray-900">Travel Analytics</h1>
                <p className="text-sm text-gray-500 mt-1">Your planning overview</p>
            </div>
            <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
                {isLoading ? (
                    <Loader label="Calculating statistics…" />
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                            <Metric label="Total Trips" value={analytics?.total_trips ?? trips.length} />
                            <Metric label="Countries Visited" value={analytics?.countries_visited ?? new Set(trips.map(t => t.country)).size} />
                            <Metric label="Total Budget" value={formatCurrency(analytics?.total_budget_spent ?? totalBudget)} />
                            <Metric label="Average Budget" value={formatCurrency(averageBudget)} />
                        </div>
                        <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-5">Trips by status</h2>
                            <div className="space-y-4">
                                {statusCounts.map(({ status, count }) => (
                                    <div key={status}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="capitalize text-gray-600">{status}</span>
                                            <strong>{count}</strong>
                                        </div>
                                        <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-primary-500 transition-all duration-300"
                                                style={{ width: `${trips.length ? (count / trips.length) * 100 : 0}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </>
                )}
            </main>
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

export default AnalyticsPage;
