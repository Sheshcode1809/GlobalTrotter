// src/components/common/Card.jsx
// Generic placeholder card — used for regional selections, activity suggestions, etc.
function Card({ title, image, children, onClick }) {
    const isInteractive = !!onClick;
    
    const cardContent = (
        <>
            {image && (
                <img src={image} alt={title || 'Card'} className="w-full h-2/3 object-cover rounded-md mb-2" />
            )}
            {children || (
                <div className="flex flex-col items-center justify-center h-full gap-1 text-center">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    {title && <p className="text-xs font-medium text-gray-500 mt-1 truncate w-full text-center">{title}</p>}
                </div>
            )}
        </>
    );

    if (isInteractive) {
        return (
            <button
                onClick={onClick}
                className="flex flex-col items-center justify-center border border-gray-200 rounded-lg bg-white
                    aspect-square min-w-[120px] p-3 transition-all duration-150 hover:shadow-md
                    focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 cursor-pointer"
                aria-label={title || 'Card button'}
            >
                {cardContent}
            </button>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center border border-gray-200 rounded-lg bg-white
            aspect-square min-w-[120px] p-3">
            {cardContent}
        </div>
    );
}

export default Card;
