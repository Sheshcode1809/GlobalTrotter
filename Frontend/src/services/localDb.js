import { mockTrips, mockItineraries } from '../data/mockData';

const TRIPS_KEY = 'gt_trips';
const ITINERARIES_KEY = 'gt_itineraries';
const USERS_KEY = 'gt_users';

export function seedIfEmpty() {
    if (!localStorage.getItem(TRIPS_KEY)) {
        localStorage.setItem(TRIPS_KEY, JSON.stringify(mockTrips));
    }
    if (!localStorage.getItem(ITINERARIES_KEY)) {
        localStorage.setItem(ITINERARIES_KEY, JSON.stringify(mockItineraries));
    }
}

export function getAllTrips() {
    return JSON.parse(localStorage.getItem(TRIPS_KEY) || '[]');
}

export function getTripById(id) {
    return getAllTrips().find((trip) => trip.id === id) || null;
}

export function createTrip(payload) {
    const trips = getAllTrips();
    const newTrip = { id: `trip-${Date.now()}`, ...payload };
    trips.push(newTrip);
    localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));

    const itineraries = JSON.parse(localStorage.getItem(ITINERARIES_KEY) || '{}');
    itineraries[newTrip.id] = { days: generateEmptyDays(payload.start_date, payload.end_date) };
    localStorage.setItem(ITINERARIES_KEY, JSON.stringify(itineraries));

    return newTrip;
}

function generateEmptyDays(startDate, endDate) {
    const days = [];
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    let dayNum = 1;
    for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
        days.push({ day: dayNum, date: date.toISOString().slice(0, 10), dailyTotal: 0, activities: [] });
        dayNum++;
    }
    return days;
}

export function getItineraryByTripId(tripId) {
    const itineraries = JSON.parse(localStorage.getItem(ITINERARIES_KEY) || '{}');
    return itineraries[tripId] || { days: [] };
}

export function updateTrip(id, updates) {
    const trips = getAllTrips().map((trip) => (
        trip.id === id ? { ...trip, ...updates } : trip
    ));
    localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
    return trips.find((trip) => trip.id === id) || null;
}

export function getAllUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

export function createUser(userData) {
    const users = getAllUsers();
    const user = { ...userData };
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return user;
}

export function authenticateUser(username, password) {
    return getAllUsers().find((user) => user.username === username && user.password === password) || null;
}

export function updatePassword(email, password) {
    const users = getAllUsers().map((user) => user.email === email ? { ...user, password } : user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function updateItinerary(tripId, itinerary) {
    const itineraries = JSON.parse(localStorage.getItem(ITINERARIES_KEY) || '{}');
    itineraries[tripId] = itinerary;
    localStorage.setItem(ITINERARIES_KEY, JSON.stringify(itineraries));
    return itinerary;
}

export function deleteTrip(id) {
    const trips = getAllTrips().filter((trip) => trip.id !== id);
    localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
    const itineraries = JSON.parse(localStorage.getItem(ITINERARIES_KEY) || '{}');
    delete itineraries[id];
    localStorage.setItem(ITINERARIES_KEY, JSON.stringify(itineraries));
    return id;
}

export function deleteUser(email) {
    const users = getAllUsers().filter((user) => user.email !== email);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return email;
}
