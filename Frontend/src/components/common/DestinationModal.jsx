// src/components/common/DestinationModal.jsx
import Modal from './Modal';
import ImageWithFallback from './ImageWithFallback';
import { getEstimatedBudget } from '../../utils/estimatedBudget';

function DestinationModal({ isOpen, onClose, destination, onPlanTrip }) {
    if (!destination) return null;

    const name = destination.name || destination.destination_name || 'Destination';
    const region = destination.region_name || destination.country || 'Global';
    const description = destination.description || destination.details || 'Explore beautiful landscapes, rich culture, and unforgettable local experiences.';
    const rating = destination.rating || 4.8;
    const imgSrc = destination.image_url || destination.imageUrl || `https://picsum.photos/seed/${name.toLowerCase().replace(/\s+/g, '-')}/800/500`;

    const budgetInfo = getEstimatedBudget(destination);

    function handlePlanClick() {
        if (onPlanTrip) {
            onPlanTrip({
                destinationName: name,
                country: region,
                budget: budgetInfo.amount,
            });
        }
        onClose();
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={name} size="md">
            <div className="flex flex-col gap-5">
                {/* Hero Header Image */}
                <div className="relative w-full h-48 rounded-2xl overflow-hidden shadow-card">
                    <ImageWithFallback
                        src={imgSrc}
                        alt={name}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                    <div className="absolute bottom-3 left-4 right-4 text-white flex justify-between items-end">
                        <div>
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold uppercase tracking-wider mb-1 text-white">
                                📍 {region}
                            </span>
                            <h2 className="text-2xl font-bold leading-tight">{name}</h2>
                        </div>
                        <div className="flex items-center gap-1 bg-yellow-400/90 backdrop-blur-sm text-gray-900 px-2.5 py-1 rounded-full text-xs font-bold shadow">
                            ⭐ <span>{rating}</span>
                        </div>
                    </div>
                </div>

                {/* ── Estimated Budget Highlight Box ── */}
                <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 border border-emerald-200/80 rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">💰</span>
                            <div>
                                <h4 className="text-xs uppercase font-bold text-emerald-800 tracking-wider">
                                    Estimated Travel Budget
                                </h4>
                                <p className="text-xs text-emerald-600">Avg. 4-5 day trip estimate</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-2xl font-extrabold text-emerald-700 tracking-tight">
                                {budgetInfo.formattedAmount}
                            </span>
                        </div>
                    </div>

                    {/* Cost Breakdown pills */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-emerald-200/60 text-xs">
                        <div className="bg-white/80 p-2 rounded-xl text-center">
                            <span className="text-gray-500 block text-[10px]">🏨 Stay</span>
                            <span className="font-semibold text-gray-800">{budgetInfo.breakdown.accommodation}</span>
                        </div>
                        <div className="bg-white/80 p-2 rounded-xl text-center">
                            <span className="text-gray-500 block text-[10px]">🍲 Food</span>
                            <span className="font-semibold text-gray-800">{budgetInfo.breakdown.food}</span>
                        </div>
                        <div className="bg-white/80 p-2 rounded-xl text-center">
                            <span className="text-gray-500 block text-[10px]">🚕 Transport</span>
                            <span className="font-semibold text-gray-800">{budgetInfo.breakdown.transport}</span>
                        </div>
                        <div className="bg-white/80 p-2 rounded-xl text-center">
                            <span className="text-gray-500 block text-[10px]">🎟️ Activities</span>
                            <span className="font-semibold text-gray-800">{budgetInfo.breakdown.activities}</span>
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div>
                    <h4 className="text-xs uppercase font-bold text-gray-400 tracking-wider mb-1">About Destination</h4>
                    <p className="text-sm text-gray-700 leading-relaxed">{description}</p>
                </div>

                {/* Modal Footer / Actions */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition"
                    >
                        Close
                    </button>
                    <button
                        type="button"
                        onClick={handlePlanClick}
                        className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white font-semibold text-sm rounded-xl shadow-card hover:shadow-card-hover transition-all flex items-center gap-2"
                    >
                        <span>✈️ Plan Trip with {budgetInfo.formattedAmount} Budget</span>
                    </button>
                </div>
            </div>
        </Modal>
    );
}

export default DestinationModal;
