// src/utils/calendarUtils.js
// Builds a 6×7 calendar grid for a given year + month (0-indexed month).
// Each cell: { date: Date, isCurrentMonth: boolean }

export function getMonthGrid(year, month) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startOffset = firstDay.getDay(); // 0=Sun … 6=Sat
    const totalDays = lastDay.getDate();

    const cells = [];

    // Leading days from previous month
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
        cells.push({
            date: new Date(year, month - 1, prevMonthLastDay - i),
            isCurrentMonth: false,
        });
    }

    // Days in current month
    for (let d = 1; d <= totalDays; d++) {
        cells.push({ date: new Date(year, month, d), isCurrentMonth: true });
    }

    // Trailing days to fill a full 6×7 grid (42 cells)
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
        cells.push({ date: new Date(year, month + 1, d), isCurrentMonth: false });
    }

    // Split into weeks
    const weeks = [];
    for (let i = 0; i < 42; i += 7) {
        weeks.push(cells.slice(i, i + 7));
    }
    return weeks;
}

// Returns a display string like "March 2026"
export function formatMonthYear(year, month) {
    return new Date(year, month, 1).toLocaleString('en-US', {
        month: 'long',
        year: 'numeric',
    });
}

// Check if two Date objects represent the same calendar day
export function isSameDay(a, b) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

// Check if date falls within [startDate, endDate] inclusive (strings or Date objects)
export function isInRange(date, startDate, endDate) {
    const d = new Date(date); d.setHours(0, 0, 0, 0);
    const s = new Date(startDate); s.setHours(0, 0, 0, 0);
    const e = new Date(endDate); e.setHours(0, 0, 0, 0);
    return d >= s && d <= e;
}
