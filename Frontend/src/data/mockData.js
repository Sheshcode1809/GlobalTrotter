// src/data/mockData.js
// Single source of truth for all demo/mock data across the app.
// Intentionally uses Indian destinations (with a couple international aspirational trips)
// since currency is INR — creates a coherent, intentional demo experience.

export const mockRegions = [
    { id: 'goa', name: 'Goa', country: 'India', estimated_budget: 30000, description: 'Golden sandy beaches, vibrant nightlife, Portuguese heritage, and seafood delights.' },
    { id: 'manali', name: 'Manali', country: 'India', estimated_budget: 45000, description: 'Snow-capped Himalayan peaks, pine forests, adventure sports, and serene valley breezes.' },
    { id: 'jaipur', name: 'Jaipur', country: 'India', estimated_budget: 20000, description: 'The Pink City filled with grand palaces, historical forts, colorful bazaars, and rich cuisine.' },
    { id: 'kerala', name: 'Kerala Backwaters', country: 'India', estimated_budget: 35000, description: 'Tranquil palm-fringed backwaters, traditional houseboats, and lush spice plantations.' },
    { id: 'rishikesh', name: 'Rishikesh', country: 'India', estimated_budget: 15000, description: 'Yoga capital of the world, Ganges river rafting, and spiritual evening Aarti.' },
];

export const mockDestinationGuides = {
    Manali: {
        updated: 'Demo guide · refreshed for 2026 season',
        places: [
            { name: 'Solang Valley', type: 'Adventure', detail: 'Paragliding, ropeway rides, and snow activities with Himalayan views.', cost: 1800, duration: '4-5 hrs', trend: 'Trending' },
            { name: 'Hidimba Devi Temple', type: 'Culture', detail: 'A cedar forest temple and one of Old Manali’s most-loved landmarks.', cost: 0, duration: '1-2 hrs', trend: 'Popular' },
            { name: 'Atal Tunnel & Sissu', type: 'Scenic drive', detail: 'A dramatic mountain drive to waterfalls, valleys, and high-altitude scenery.', cost: 2500, duration: 'Full day', trend: 'New route' },
            { name: 'Old Manali Cafe Walk', type: 'Food & local life', detail: 'Browse independent cafes, music spots, and small local stores by the river.', cost: 1200, duration: '3 hrs', trend: 'Popular' },
            { name: 'Vashisht Hot Springs', type: 'Wellness', detail: 'Relax in the natural hot springs and explore the village above the Beas.', cost: 300, duration: '2-3 hrs', trend: 'Local pick' },
        ],
    },
    Goa: {
        updated: 'Demo guide · refreshed for 2026 season',
        places: [
            { name: 'Vagator Sunset', type: 'Scenic', detail: 'Clifftop sunset views and a lively evening food scene.', cost: 800, duration: '3 hrs', trend: 'Trending' },
            { name: 'Dudhsagar Falls', type: 'Adventure', detail: 'A full-day waterfall and forest excursion.', cost: 2200, duration: 'Full day', trend: 'Popular' },
            { name: 'Fontainhas Walk', type: 'Culture', detail: 'Colorful Latin Quarter lanes and Portuguese heritage.', cost: 500, duration: '2 hrs', trend: 'Local pick' },
        ],
    },
    Jaipur: {
        updated: 'Demo guide · refreshed for 2026 season',
        places: [
            { name: 'Amber Fort', type: 'Culture', detail: 'Hilltop palace complex with courtyards and city views.', cost: 800, duration: '3 hrs', trend: 'Popular' },
            { name: 'Hawa Mahal Market', type: 'Shopping', detail: 'Heritage streets, crafts, textiles, and local snacks.', cost: 1000, duration: '3 hrs', trend: 'Trending' },
        ],
    },
};

export const mockTrips = [
    {
        id: 'trip-1',
        title: 'Goa Beach Getaway',
        destination_name: 'Goa',
        country: 'India',
        start_date: '2026-09-05',
        end_date: '2026-09-09',
        budget: 32000,
        status: 'upcoming',
        notes: '',
        coverImageSeed: 'goa-trip',
    },
    {
        id: 'trip-2',
        title: 'Manali Mountain Escape',
        destination_name: 'Manali',
        country: 'India',
        start_date: '2026-10-12',
        end_date: '2026-10-17',
        budget: 45000,
        status: 'upcoming',
        notes: '',
        coverImageSeed: 'manali-mountains',
    },
    {
        id: 'trip-3',
        title: 'Jaipur Heritage Tour',
        destination_name: 'Jaipur',
        country: 'India',
        start_date: '2026-03-02',
        end_date: '2026-03-05',
        budget: 18000,
        status: 'completed',
        notes: '',
        coverImageSeed: 'jaipur-palace',
    },
    {
        id: 'trip-4',
        title: 'Kerala Backwaters Retreat',
        destination_name: 'Alleppey',
        country: 'India',
        start_date: '2026-01-10',
        end_date: '2026-01-14',
        budget: 28000,
        status: 'completed',
        notes: '',
        coverImageSeed: 'kerala-backwaters',
    },
    {
        id: 'trip-5',
        title: 'Bali Island Adventure',
        destination_name: 'Bali',
        country: 'Indonesia',
        start_date: '2027-01-05',
        end_date: '2027-01-12',
        budget: 95000,
        status: 'upcoming',
        notes: '',
        coverImageSeed: 'bali-temple',
    },
];

export const mockItineraries = {
    'trip-1': {
        days: [
            {
                day: 1,
                date: '2026-09-05',
                dailyTotal: 6500,
                activities: [
                    { id: 'a1', name: 'Arrival & Baga Beach Sunset', time: '4:00 PM', cost: 0 },
                    { id: 'a2', name: 'Beach Shack Seafood Dinner', time: '7:30 PM', cost: 2500 },
                    { id: 'a3', name: 'Night Market Shopping', time: '9:00 PM', cost: 4000 },
                ],
            },
            {
                day: 2,
                date: '2026-09-06',
                dailyTotal: 8200,
                activities: [
                    { id: 'a4', name: 'Water Sports at Calangute', time: '10:00 AM', cost: 3200 },
                    { id: 'a5', name: 'Fort Aguada Visit', time: '3:00 PM', cost: 500 },
                    { id: 'a6', name: 'Sunset Cruise on Mandovi River', time: '6:30 PM', cost: 4500 },
                ],
            },
            {
                day: 3,
                date: '2026-09-07',
                dailyTotal: 9100,
                activities: [
                    { id: 'a7', name: 'Dudhsagar Waterfall Trek', time: '8:00 AM', cost: 5500 },
                    { id: 'a8', name: 'Spice Plantation Tour', time: '2:00 PM', cost: 1200 },
                    { id: 'a9', name: "Tito's Lane Nightlife", time: '9:00 PM', cost: 2400 },
                ],
            },
            {
                day: 4,
                date: '2026-09-08',
                dailyTotal: 5200,
                activities: [
                    { id: 'a10', name: 'Anjuna Flea Market', time: '10:00 AM', cost: 3000 },
                    { id: 'a11', name: 'Chapora Fort & Vagator Beach', time: '3:00 PM', cost: 0 },
                    { id: 'a12', name: 'Beach Bonfire & BBQ', time: '7:00 PM', cost: 2200 },
                ],
            },
            {
                day: 5,
                date: '2026-09-09',
                dailyTotal: 3000,
                activities: [
                    { id: 'a13', name: 'Morning Yoga on Beach', time: '7:00 AM', cost: 800 },
                    { id: 'a14', name: 'Old Goa Church Tour', time: '10:00 AM', cost: 0 },
                    { id: 'a15', name: 'Departure Lunch at Panjim', time: '1:00 PM', cost: 2200 },
                ],
            },
        ],
    },
    'trip-2': {
        days: [
            {
                day: 1,
                date: '2026-10-12',
                dailyTotal: 7200,
                activities: [
                    { id: 'b1', name: 'Arrival & Check-in at Mountain Resort', time: '2:00 PM', cost: 0 },
                    { id: 'b2', name: 'Mall Road Evening Walk', time: '5:00 PM', cost: 0 },
                    { id: 'b3', name: 'Himachali Thali Dinner', time: '8:00 PM', cost: 1800 },
                    { id: 'b4', name: 'Bonfire at Resort', time: '9:30 PM', cost: 1500 },
                ],
            },
            {
                day: 2,
                date: '2026-10-13',
                dailyTotal: 9800,
                activities: [
                    { id: 'b5', name: 'Rohtang Pass Day Trip', time: '6:00 AM', cost: 6500 },
                    { id: 'b6', name: 'Snow Activities & Photography', time: '10:00 AM', cost: 2200 },
                    { id: 'b7', name: 'Mountain Café Lunch', time: '2:00 PM', cost: 1100 },
                ],
            },
            {
                day: 3,
                date: '2026-10-14',
                dailyTotal: 8500,
                activities: [
                    { id: 'b8', name: 'Solang Valley Adventure Sports', time: '9:00 AM', cost: 5500 },
                    { id: 'b9', name: 'Paragliding Experience', time: '12:00 PM', cost: 2500 },
                    { id: 'b10', name: 'Local Market Shopping', time: '4:00 PM', cost: 500 },
                ],
            },
            {
                day: 4,
                date: '2026-10-15',
                dailyTotal: 6200,
                activities: [
                    { id: 'b11', name: 'Hidimba Devi Temple Visit', time: '9:00 AM', cost: 0 },
                    { id: 'b12', name: 'Vashisht Hot Springs', time: '11:00 AM', cost: 200 },
                    { id: 'b13', name: 'Old Manali Café Hopping', time: '3:00 PM', cost: 1500 },
                    { id: 'b14', name: 'Tibetan Monastery Tour', time: '5:00 PM', cost: 0 },
                ],
            },
            {
                day: 5,
                date: '2026-10-16',
                dailyTotal: 7800,
                activities: [
                    { id: 'b15', name: 'Jogini Waterfall Trek', time: '7:00 AM', cost: 1000 },
                    { id: 'b16', name: 'Naggar Castle Exploration', time: '1:00 PM', cost: 500 },
                    { id: 'b17', name: 'Riverside Camping Setup', time: '5:00 PM', cost: 4500 },
                    { id: 'b18', name: 'BBQ Dinner by River', time: '8:00 PM', cost: 1800 },
                ],
            },
            {
                day: 6,
                date: '2026-10-17',
                dailyTotal: 2500,
                activities: [
                    { id: 'b19', name: 'Sunrise at Castle View Point', time: '6:00 AM', cost: 0 },
                    { id: 'b20', name: 'Departure Breakfast', time: '9:00 AM', cost: 1200 },
                    { id: 'b21', name: 'Kullu Handicrafts Shopping', time: '11:00 AM', cost: 1300 },
                ],
            },
        ],
    },
    'trip-3': {
        days: [
            {
                day: 1,
                date: '2026-03-02',
                dailyTotal: 5800,
                activities: [
                    { id: 'c1', name: 'Arrival & Hotel Check-in', time: '12:00 PM', cost: 0 },
                    { id: 'c2', name: 'City Palace Guided Tour', time: '3:00 PM', cost: 800 },
                    { id: 'c3', name: 'Jantar Mantar Observatory', time: '5:00 PM', cost: 500 },
                    { id: 'c4', name: 'Rajasthani Dinner at Chokhi Dhani', time: '7:30 PM', cost: 2500 },
                ],
            },
            {
                day: 2,
                date: '2026-03-03',
                dailyTotal: 6700,
                activities: [
                    { id: 'c5', name: 'Amber Fort & Elephant Ride', time: '8:00 AM', cost: 3500 },
                    { id: 'c6', name: 'Jaigarh Fort Visit', time: '12:00 PM', cost: 300 },
                    { id: 'c7', name: 'Lunch at 1135 AD', time: '2:00 PM', cost: 1800 },
                    { id: 'c8', name: 'Hawa Mahal Photography', time: '4:30 PM', cost: 200 },
                    { id: 'c9', name: 'Bapu Bazaar Shopping', time: '6:00 PM', cost: 900 },
                ],
            },
            {
                day: 3,
                date: '2026-03-04',
                dailyTotal: 4200,
                activities: [
                    { id: 'c10', name: 'Jal Mahal Sunrise View', time: '6:30 AM', cost: 0 },
                    { id: 'c11', name: 'Albert Hall Museum', time: '10:00 AM', cost: 500 },
                    { id: 'c12', name: 'Block Printing Workshop', time: '1:00 PM', cost: 1500 },
                    { id: 'c13', name: 'Nahargarh Fort Sunset', time: '5:00 PM', cost: 400 },
                    { id: 'c14', name: 'Rooftop Dinner with Fort View', time: '8:00 PM', cost: 1800 },
                ],
            },
            {
                day: 4,
                date: '2026-03-05',
                dailyTotal: 1300,
                activities: [
                    { id: 'c15', name: 'Jaipur Literature Festival (if timing)', time: '9:00 AM', cost: 0 },
                    { id: 'c16', name: 'Café Coffee & Breakfast', time: '11:00 AM', cost: 800 },
                    { id: 'c17', name: 'Last-minute Johari Bazaar Jewelry Shopping', time: '1:00 PM', cost: 500 },
                ],
            },
        ],
    },
    'trip-4': {
        days: [
            {
                day: 1,
                date: '2026-01-10',
                dailyTotal: 6500,
                activities: [
                    { id: 'd1', name: 'Arrival at Cochin Airport', time: '11:00 AM', cost: 0 },
                    { id: 'd2', name: 'Transfer to Alleppey', time: '1:00 PM', cost: 2500 },
                    { id: 'd3', name: 'Houseboat Check-in & Welcome Lunch', time: '3:00 PM', cost: 0 },
                    { id: 'd4', name: 'Backwaters Cruise Evening', time: '5:00 PM', cost: 0 },
                    { id: 'd5', name: 'Traditional Kerala Dinner on Boat', time: '8:00 PM', cost: 0 },
                ],
            },
            {
                day: 2,
                date: '2026-01-11',
                dailyTotal: 8200,
                activities: [
                    { id: 'd6', name: 'Morning Backwaters Bird Watching', time: '7:00 AM', cost: 0 },
                    { id: 'd7', name: 'Village Walk & Coir-making Demo', time: '10:00 AM', cost: 500 },
                    { id: 'd8', name: 'Kayaking through Narrow Canals', time: '3:00 PM', cost: 2200 },
                    { id: 'd9', name: 'Sunset Toddy Shop Experience', time: '6:00 PM', cost: 800 },
                    { id: 'd10', name: 'Kathakali Dance Performance', time: '8:00 PM', cost: 1500 },
                ],
            },
            {
                day: 3,
                date: '2026-01-12',
                dailyTotal: 7100,
                activities: [
                    { id: 'd11', name: 'Houseboat to Kumarakom Transfer', time: '9:00 AM', cost: 1500 },
                    { id: 'd12', name: 'Kumarakom Bird Sanctuary Visit', time: '11:00 AM', cost: 600 },
                    { id: 'd13', name: 'Ayurvedic Spa Treatment', time: '2:00 PM', cost: 3500 },
                    { id: 'd14', name: 'Sunset at Vembanad Lake', time: '6:00 PM', cost: 0 },
                    { id: 'd15', name: 'Seafood Dinner at Waterfront', time: '8:00 PM', cost: 1500 },
                ],
            },
            {
                day: 4,
                date: '2026-01-13',
                dailyTotal: 5200,
                activities: [
                    { id: 'd16', name: 'Morning Yoga by the Backwaters', time: '7:00 AM', cost: 800 },
                    { id: 'd17', name: 'Cooking Class - Kerala Cuisine', time: '10:00 AM', cost: 2500 },
                    { id: 'd18', name: 'Spice Garden Tour', time: '3:00 PM', cost: 700 },
                    { id: 'd19', name: 'Farewell Dinner Cruise', time: '7:00 PM', cost: 1200 },
                ],
            },
            {
                day: 5,
                date: '2026-01-14',
                dailyTotal: 1000,
                activities: [
                    { id: 'd20', name: 'Sunrise Photography at Backwaters', time: '6:30 AM', cost: 0 },
                    { id: 'd21', name: 'Departure Breakfast', time: '9:00 AM', cost: 0 },
                    { id: 'd22', name: 'Transfer to Cochin Airport', time: '11:00 AM', cost: 1000 },
                ],
            },
        ],
    },
    'trip-5': {
        days: [
            {
                day: 1,
                date: '2027-01-05',
                dailyTotal: 12500,
                activities: [
                    { id: 'e1', name: 'Arrival at Ngurah Rai Airport', time: '2:00 PM', cost: 0 },
                    { id: 'e2', name: 'Transfer to Ubud Resort', time: '4:00 PM', cost: 3500 },
                    { id: 'e3', name: 'Welcome Dinner at Resort', time: '8:00 PM', cost: 4000 },
                    { id: 'e4', name: 'Balinese Massage', time: '9:30 PM', cost: 5000 },
                ],
            },
            {
                day: 2,
                date: '2027-01-06',
                dailyTotal: 15200,
                activities: [
                    { id: 'e5', name: 'Sunrise at Tegalalang Rice Terraces', time: '5:30 AM', cost: 1200 },
                    { id: 'e6', name: 'Ubud Monkey Forest Visit', time: '9:00 AM', cost: 800 },
                    { id: 'e7', name: 'Traditional Balinese Cooking Class', time: '11:00 AM', cost: 4500 },
                    { id: 'e8', name: 'Tirta Empul Temple & Holy Spring', time: '3:00 PM', cost: 1500 },
                    { id: 'e9', name: 'Dinner at Locavore Restaurant', time: '7:00 PM', cost: 7200 },
                ],
            },
            {
                day: 3,
                date: '2027-01-07',
                dailyTotal: 18500,
                activities: [
                    { id: 'e10', name: 'Mount Batur Sunrise Trek', time: '3:00 AM', cost: 6500 },
                    { id: 'e11', name: 'Hot Springs Relaxation', time: '9:00 AM', cost: 2500 },
                    { id: 'e12', name: 'Coffee Plantation Tour', time: '12:00 PM', cost: 2000 },
                    { id: 'e13', name: 'Tanah Lot Sunset Temple', time: '5:00 PM', cost: 1500 },
                    { id: 'e14', name: 'Seafood BBQ on Beach', time: '8:00 PM', cost: 6000 },
                ],
            },
            {
                day: 4,
                date: '2027-01-08',
                dailyTotal: 13800,
                activities: [
                    { id: 'e15', name: 'Transfer to Seminyak Beach Resort', time: '10:00 AM', cost: 2500 },
                    { id: 'e16', name: 'Beach Club Day Pass & Lunch', time: '12:00 PM', cost: 8000 },
                    { id: 'e17', name: 'Surfing Lesson', time: '4:00 PM', cost: 3300 },
                ],
            },
            {
                day: 5,
                date: '2027-01-09',
                dailyTotal: 16800,
                activities: [
                    { id: 'e18', name: 'Uluwatu Temple & Kecak Dance', time: '4:00 PM', cost: 2800 },
                    { id: 'e19', name: 'Cliff-top Sunset Dinner at Jimbaran', time: '7:00 PM', cost: 9000 },
                    { id: 'e20', name: 'Beach Bar Hopping', time: '9:30 PM', cost: 5000 },
                ],
            },
            {
                day: 6,
                date: '2027-01-10',
                dailyTotal: 11200,
                activities: [
                    { id: 'e21', name: 'Nusa Penida Day Trip - Snorkeling', time: '7:00 AM', cost: 8500 },
                    { id: 'e22', name: 'Kelingking Beach Photography', time: '11:00 AM', cost: 0 },
                    { id: 'e23', name: 'Return Ferry & Dinner', time: '6:00 PM', cost: 2700 },
                ],
            },
            {
                day: 7,
                date: '2027-01-11',
                dailyTotal: 9500,
                activities: [
                    { id: 'e24', name: 'Morning Yoga on Beach', time: '7:00 AM', cost: 1500 },
                    { id: 'e25', name: 'Spa Day - Couples Treatment', time: '10:00 AM', cost: 7000 },
                    { id: 'e26', name: 'Farewell Dinner at Beach Club', time: '7:00 PM', cost: 1000 },
                ],
            },
            {
                day: 8,
                date: '2027-01-12',
                dailyTotal: 2500,
                activities: [
                    { id: 'e27', name: 'Leisurely Breakfast at Resort', time: '8:00 AM', cost: 0 },
                    { id: 'e28', name: 'Last-minute Souvenir Shopping', time: '10:00 AM', cost: 2000 },
                    { id: 'e29', name: 'Transfer to Airport', time: '12:00 PM', cost: 500 },
                ],
            },
        ],
    },
};

export const mockExploreResults = [
    { id: 'e1', name: 'Goa', country: 'India', details: 'Beaches, nightlife, and Portuguese heritage — India\'s most popular coastal getaway.' },
    { id: 'e2', name: 'Manali', country: 'India', details: 'Himalayan valley town known for trekking, snow adventures, and Old Manali cafes.' },
    { id: 'e3', name: 'Jaipur', country: 'India', details: 'The Pink City — forts, palaces, and vibrant bazaars.' },
    { id: 'e4', name: 'Kerala Backwaters', country: 'India', details: 'Houseboat cruises through palm-lined canals and lagoons.' },
    { id: 'e5', name: 'Rishikesh', country: 'India', details: 'Yoga capital of the world, river rafting on the Ganges.' },
    { id: 'e6', name: 'Andaman Islands', country: 'India', details: 'Pristine beaches and coral reefs for diving and snorkeling.' },
    { id: 'e7', name: 'Bali, Indonesia', country: 'Indonesia', details: 'Rice terraces, temples, and surf towns across the island.' },
    { id: 'e8', name: 'Udaipur', country: 'India', details: 'City of Lakes — romantic palaces and stunning lakeside views.' },
    { id: 'e9', name: 'Leh-Ladakh', country: 'India', details: 'High-altitude desert, monasteries, and breathtaking mountain passes.' },
];

export const mockUserProfile = {
    firstName: 'Priya',
    lastName: 'Sharma',
    email: 'priya.sharma@example.com',
    city: 'Ahmedabad',
    country: 'India',
};
