// src/components/common/ViewToggle.jsx
// Generic segmented control — not hardcoded to timeline/calendar.
// Props:
//   value: currently active option value (string)
//   onChange: (newValue) => void
//   options: [{ value: string, label: string }]

function ViewToggle({ value, onChange, options }) {
    return (
        <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden shadow-sm">
            {options.map((opt, idx) => {
                const isActive = opt.value === value;
                return (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange(opt.value)}
                        className={[
                            'px-5 py-2 text-sm font-medium transition-colors duration-150 focus:outline-none',
                            idx > 0 ? 'border-l border-gray-200' : '',
                            isActive
                                ? 'bg-primary-600 text-white'
                                : 'bg-white text-gray-600 hover:bg-gray-50',
                        ].join(' ')}
                        aria-pressed={isActive}
                    >
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}

export default ViewToggle;
