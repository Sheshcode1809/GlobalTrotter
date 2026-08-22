// src/components/itinerary/ActivityCard.jsx
import { useState } from 'react';
import { formatCurrency } from '../../utils/formatters';

function ActivityCard({ activity, onUpdate, onDelete }) {
    const { id, name, time, cost } = activity;
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(name || '');
    const [editTime, setEditTime] = useState(time || '');
    const [editCost, setEditCost] = useState(cost ?? 0);

    function handleSave(e) {
        e.preventDefault();
        if (!editName.trim()) return;
        onUpdate({
            ...activity,
            name: editName.trim(),
            time: editTime.trim() || 'All Day',
            cost: Number(editCost || 0),
        });
        setIsEditing(false);
    }

    if (isEditing) {
        return (
            <form onSubmit={handleSave} className="bg-primary-50/50 rounded-xl border border-primary-200 p-3 flex flex-col gap-2">
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_120px_100px] gap-2">
                    <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Activity name"
                        className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                    />
                    <input
                        type="text"
                        value={editTime}
                        onChange={(e) => setEditTime(e.target.value)}
                        placeholder="Time (e.g. 10:00 AM)"
                        className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                    />
                    <input
                        type="number"
                        min="0"
                        value={editCost}
                        onChange={(e) => setEditCost(e.target.value)}
                        placeholder="Cost (₹)"
                        className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                    />
                </div>
                <div className="flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-3 py-1 text-xs font-medium text-gray-600 hover:text-gray-800 bg-white border border-gray-200 rounded-lg"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-3 py-1 text-xs font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-sm"
                    >
                        Save Changes
                    </button>
                </div>
            </form>
        );
    }

    return (
        <div className="group relative flex items-center justify-between gap-3 bg-white rounded-xl border border-gray-200 px-4 py-3 shadow-sm hover:shadow-md transition-all duration-150">
            {/* Activity Info */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{name}</p>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                    {time && <span>⏰ {time}</span>}
                </div>
            </div>

            {/* Expense Box & Controls */}
            <div className="flex items-center gap-3 flex-shrink-0">
                <div className="border border-gray-100 rounded-lg px-3 py-1 text-right bg-gray-50/80">
                    <p className="text-[10px] uppercase font-bold text-gray-400 leading-none">Cost</p>
                    <p className="text-sm font-bold text-primary-700 whitespace-nowrap mt-0.5">
                        {cost === 0 ? 'Free' : formatCurrency(cost)}
                    </p>
                </div>

                {/* Edit & Delete Action Buttons */}
                <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    {onUpdate && (
                        <button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Edit Activity"
                        >
                            ✏️
                        </button>
                    )}
                    {onDelete && (
                        <button
                            type="button"
                            onClick={() => onDelete(id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Activity"
                        >
                            🗑️
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ActivityCard;
