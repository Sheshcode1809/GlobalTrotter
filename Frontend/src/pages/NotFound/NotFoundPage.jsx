import { Link } from 'react-router-dom';

function NotFoundPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
            <span className="text-6xl mb-4">🗺️</span>
            <h1 className="text-5xl font-bold text-gray-800 mb-3">404</h1>
            <p className="text-lg text-gray-600 mb-6">
                Oops — this destination doesn&apos;t exist on the map.
            </p>
            <Link
                to="/"
                className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors duration-150"
            >
                ← Back to Home
            </Link>
        </div>
    );
}

export default NotFoundPage;
