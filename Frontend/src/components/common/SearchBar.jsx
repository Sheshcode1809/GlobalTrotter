// src/components/common/SearchBar.jsx
function SearchBar({ placeholder = 'Search...', onSearch, value, onChange, showControls = true, onSortChange, onFilterChange, onGroupChange, filterValue = 'all', groupValue = 'grouped' }) {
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
                    {onGroupChange && <select className={controlBtnClass} value={groupValue} onChange={(e) => onGroupChange(e.target.value)} aria-label="Group by options">
                        <option value="grouped">Group by status</option>
                        <option value="flat">Ungrouped</option>
                    </select>}
                    {onFilterChange && <select className={controlBtnClass} value={filterValue} onChange={(e) => onFilterChange(e.target.value)} aria-label="Filter options">
                        <option value="all">All statuses</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="completed">Completed</option>
                    </select>}
                    {onSortChange && <select className={controlBtnClass} defaultValue="date" onChange={(e) => onSortChange(e.target.value)} aria-label="Sort by options">
                        <option value="date">Date (soonest first)</option>
                        <option value="budget">Budget (high to low)</option>
                        <option value="name">Name (A-Z)</option>
                    </select>}
                </div>
            )}
        </div>
    );
}

export default SearchBar;
