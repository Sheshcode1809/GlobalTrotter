export function getTripStatus({ start_date, end_date }, today = new Date()) {
    const start = new Date(`${start_date}T00:00:00`);
    const end = new Date(`${end_date}T00:00:00`);
    const todayDate = new Date(today);
    todayDate.setHours(0, 0, 0, 0);

    if (todayDate < start) return 'upcoming';
    if (todayDate > end) return 'completed';
    return 'ongoing';
}