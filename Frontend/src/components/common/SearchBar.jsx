// src/components/common/SearchBar.jsx
function SearchBar({ placeholder = 'Search...', onSearch, value, onChange, showControls = true }) {
    const controlBtnClass =
        'px-3 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg ' +
        'hover:bg-gray-50 hover:border-gray-400 transition-colors whitespace-nowrap';

    const handleChange = (e) => {
        if (onChange) onChange(e);
        if (onSearch) onSearch(e.target.value);
    };

    return (
        <div className="flex flex-wrap gap-2 items-center w-full">
            <input
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={handleChange}
                className="flex-1 min-w-[160px] px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-800
          placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
            />
            {showControls && (
                <div className="flex gap-2">
                    <button className={controlBtnClass} onClick={() => console.log('Group by')}>
                        Group by
                    </button>
                    <button className={controlBtnClass} onClick={() => console.log('Filter')}>
                        Filter
                    </button>
                    <button className={controlBtnClass} onClick={() => console.log('Sort by')}>
                        Sort by
                    </button>
                </div>
            )}
        </div>
    );
}

export default SearchBar;
