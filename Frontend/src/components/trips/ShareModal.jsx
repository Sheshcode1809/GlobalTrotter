// src/components/trips/ShareModal.jsx
// Share trip modal with copy link, email/WhatsApp shortcuts, and public toggle

import { useState } from 'react';
import Modal from '../common/Modal';
import { useToast } from './../../components/common/Toast';
import { api } from '../../services/api';

function ShareModal({ isOpen, onClose, tripId, tripName }) {
    const [isCopied, setIsCopied] = useState(false);
    const [isPublic, setIsPublic] = useState(true);

    const shareUrl = `${window.location.origin}/shared/${tripId}`;
    const emailSubject = encodeURIComponent(`Check out my trip: ${tripName}`);
    const emailBody = encodeURIComponent(`I'm planning a trip and thought you might be interested!\n\n${shareUrl}`);
    const whatsappText = encodeURIComponent(`Check out my trip: ${tripName}\n${shareUrl}`);

    const { showToast } = useToast();

    async function handleCopyLink() {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setIsCopied(true);
            showToast('🔗 Link copied to clipboard!');
            setTimeout(() => setIsCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Share this trip">
            <div className="flex flex-col gap-4">
                {/* Share URL field with copy button */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Share Link
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={shareUrl}
                            readOnly
                            className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-700
                                       bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <button
                            onClick={handleCopyLink}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap
                                ${isCopied
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white shadow-card hover:shadow-floating hover:-translate-y-0.5'
                                }`}
                        >
                            {isCopied ? '✓ Copied!' : 'Copy Link'}
                        </button>
                    </div>
                </div>

                {/* Share shortcuts */}
                <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Share via</p>
                    <div className="flex gap-2">
                        <a
                            href={`mailto:?subject=${emailSubject}&body=${emailBody}`}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-200
                                       rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            Email
                        </a>
                        <a
                            href={`https://wa.me/?text=${whatsappText}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-200
                                       rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
                            WhatsApp
                        </a>
                    </div>
                </div>

                {/* Public toggle */}
                <div className="flex items-center justify-between py-2 border-t border-gray-200">
                    <div>
                        <p className="text-sm font-medium text-gray-700">Make trip public</p>
                        <p className="text-xs text-gray-500">Allow anyone with the link to view</p>
                    </div>
                    <button
                        onClick={() => {
                            const nextValue = !isPublic;
                            setIsPublic(nextValue);
                            api.updateTrip(tripId, { is_public: nextValue });
                        }}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                            focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
                            ${isPublic ? 'bg-primary-600' : 'bg-gray-300'}`}
                        aria-pressed={isPublic}
                        aria-label="Toggle public visibility"
                    >
                        <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                                ${isPublic ? 'translate-x-6' : 'translate-x-1'}`}
                        />
                    </button>
                </div>

                {isPublic && (
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                        <strong>Note:</strong> Public visibility is frontend-only. Backend API integration needed.
                    </p>
                )}
            </div>
        </Modal>
    );
}

export default ShareModal;
