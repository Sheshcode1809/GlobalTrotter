// src/components/common/Loader.jsx
function Loader({ label = 'Loading…' }) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 py-8">
            <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            {label && <p className="text-sm text-gray-500">{label}</p>}
        </div>
    );
}

export default Loader;
