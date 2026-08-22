// src/components/common/DatePicker.jsx
function DatePicker({ label, value, onChange, min, id }) {
    return (
        <div className="flex flex-col gap-1">
            {label && (
                <label htmlFor={id} className="text-sm font-medium text-gray-700">
                    {label}
                </label>
            )}
            <input
                id={id}
                type="date"
                value={value}
                min={min}
                onChange={onChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition
          [color-scheme:light]"
            />
        </div>
    );
}

export default DatePicker;
