// src/hooks/usePageTitle.js
// Sets document title for each page

import { useEffect } from 'react';

export function usePageTitle(title) {
    useEffect(() => {
        const prevTitle = document.title;
        document.title = title ? `${title} — GlobeTrotter` : 'GlobeTrotter';
        
        return () => {
            document.title = prevTitle;
        };
    }, [title]);
}
