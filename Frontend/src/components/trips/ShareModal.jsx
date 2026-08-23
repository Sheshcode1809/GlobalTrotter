// src/components/trips/ShareModal.jsx
import { useState } from 'react';
import Modal from '../common/Modal';
import { useToast } from './../../components/common/Toast';
import { formatCurrency } from '../../utils/formatters';

function generateFullTripSummaryText(trip, itinerary, shareUrl) {
    if (!trip) return shareUrl;

    const title = trip.title || 'My Trip';
    const dest = trip.destination_name || 'Destination';
    const country = trip.country || 'Global';
    const dates = trip.start_date && trip.end_date ? `${trip.start_date} – ${trip.end_date}` : 'Upcoming';
    const budget = trip.budget ? formatCurrency(trip.budget) : null;

    const days = itinerary?.days || [];
    const plannedCosts = days.reduce((sum, d) => sum + Number(d.dailyTotal || 0), 0);

    let summary = `✈️ *${title}*\n`;
    summary += `📍 Destination: ${dest}, ${country}\n`;
    summary += `🗓️ Dates: ${dates}\n`;
    if (budget) summary += `💰 Total Budget: ${budget} | Planned Costs: ${formatCurrency(plannedCosts)}\n`;

    const stops = itinerary?.stops || [];
    if (stops.length > 0) {
        summary += `🏙️ City Stops: ${stops.map((s) => s.name).join(', ')}\n`;
    }

    summary += `\n📋 *DAY-BY-DAY ITINERARY:*\n`;

    if (days.length === 0) {
        summary += `No detailed activities planned yet.\n`;
    } else {
        days.forEach((d) => {
            const dayTotal = d.dailyTotal > 0 ? ` (Total: ${formatCurrency(d.dailyTotal)})` : '';
            summary += `\n*Day ${d.day}: ${d.title || `Day ${d.day}`}*${dayTotal}\n`;
            const acts = d.activities || [];
            if (acts.length === 0) {
                summary += `  • Leisure / Free Day\n`;
            } else {
                acts.forEach((act) => {
                    const costStr = act.cost ? ` (${formatCurrency(act.cost)})` : '';
                    summary += `  • ${act.time || 'All Day'} - ${act.name}${costStr}\n`;
                });
            }
        });
    }

    summary += `\n🔗 *View interactive trip online:* ${shareUrl}`;
    return summary;
}

function ShareModal({ isOpen, onClose, tripId, tripName, trip, itinerary }) {
    const [isLinkCopied, setIsLinkCopied] = useState(false);

    const effectiveTripId = tripId || trip?.id || '';
    const shareUrl = effectiveTripId ? `${window.location.origin}/shared/${effectiveTripId}` : window.location.origin;
    const fullSummaryText = generateFullTripSummaryText(trip || { title: tripName }, itinerary, shareUrl);

    const emailSubject = encodeURIComponent(`Check out my trip itinerary: ${trip?.title || tripName || 'GlobeTrotter Trip'}`);
    const emailBody = encodeURIComponent(fullSummaryText);
    const whatsappText = encodeURIComponent(fullSummaryText);

    const { showToast } = useToast();

    async function handleCopyLink() {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setIsLinkCopied(true);
            showToast('🔗 Shareable link copied!');
            setTimeout(() => setIsLinkCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy link:', err);
        }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Share Trip & Itinerary">
            <div className="flex flex-col gap-5">

                {/* Share URL field with copy button */}
                <div>
                    <label className="block text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1.5">
                        Shareable Web Link
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={shareUrl}
                            readOnly
                            className="flex-1 px-3.5 py-2 border border-gray-200 rounded-xl text-xs font-mono text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <button
                            type="button"
                            onClick={handleCopyLink}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                                isLinkCopied
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-gray-900 hover:bg-black text-white shadow-sm active:scale-95'
                            }`}
                        >
                            {isLinkCopied ? '✓ Copied' : 'Copy Link'}
                        </button>
                    </div>
                </div>

                {/* Share shortcuts */}
                <div>
                    <label className="block text-xs font-semibold uppercase text-gray-500 tracking-wider mb-2">
                        Send via
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        <a
                            href={`https://wa.me/?text=${whatsappText}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
                            <span>WhatsApp</span>
                        </a>
                        <a
                            href={`mailto:?subject=${emailSubject}&body=${emailBody}`}
                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span>Email</span>
                        </a>
                    </div>
                </div>

                {/* Itinerary Preview Box */}
                <div>
                    <label className="block text-xs font-semibold uppercase text-gray-500 tracking-wider mb-1.5">
                        Itinerary Preview Text
                    </label>
                    <textarea
                        readOnly
                        rows={5}
                        value={fullSummaryText}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono text-gray-700 focus:outline-none resize-none"
                    />
                </div>
            </div>
        </Modal>
    );
}

export default ShareModal;

