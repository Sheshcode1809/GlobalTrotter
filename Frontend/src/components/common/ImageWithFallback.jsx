// src/components/common/ImageWithFallback.jsx
// Renders an image with a graceful fallback if loading fails.
// Uses picsum.photos placeholder imagery (seeded by destination name for consistency).
// NOTE: Replace with licensed destination photography before production launch.

import { useState } from 'react';

function ImageWithFallback({ src, alt, className }) {
    const [error, setError] = useState(false);

    if (error) {
        return (
            <div className={`${className} bg-gradient-to-br from-primary-100 to-accent-50 flex items-center justify-center`}>
                <span className="text-4xl" role="img" aria-label="Fallback globe icon">🌍</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            className={className}
            onError={() => setError(true)}
            loading="lazy"
        />
    );
}

export default ImageWithFallback;
