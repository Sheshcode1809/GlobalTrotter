// src/utils/itineraryGenerator.js
// Intelligent template & procedural generator for city itineraries

const CITY_TEMPLATES = {
    kerala: [
        [
            { id: 'act-k1-1', name: 'Arrival in Cochin & Transfer to Alleppey Backwaters', time: '10:00 AM', cost: 1800 },
            { id: 'act-k1-2', name: 'Traditional Houseboat Check-in & Welcome Karimeen Lunch', time: '01:00 PM', cost: 0 },
            { id: 'act-k1-3', name: 'Leisurely Backwaters Sunset Cruise along Palm Canals', time: '05:00 PM', cost: 0 },
            { id: 'act-k1-4', name: 'Candlelight Kerala Seafood Dinner on Houseboat', time: '08:00 PM', cost: 0 },
        ],
        [
            { id: 'act-k2-1', name: 'Morning Backwaters Canoe & Kayaking through Narrow Canals', time: '07:00 AM', cost: 1500 },
            { id: 'act-k2-2', name: 'Kumarakom Bird Sanctuary Walk & Coir Village Tour', time: '11:00 AM', cost: 600 },
            { id: 'act-k2-3', name: 'Authentic Ayurvedic Full-Body Massage & Spa Session', time: '03:00 PM', cost: 3500 },
            { id: 'act-k2-4', name: 'Kathakali Dance & Cultural Performance', time: '07:00 PM', cost: 1200 },
        ],
        [
            { id: 'act-k3-1', name: 'Spice Plantation Guided Tour in Thekkady', time: '09:30 AM', cost: 800 },
            { id: 'act-k3-2', name: 'Traditional Kerala Sadhya Feast Served on Banana Leaf', time: '01:30 PM', cost: 700 },
            { id: 'act-k3-3', name: 'Fort Kochi Chinese Fishing Nets & Heritage Sunset Walk', time: '05:30 PM', cost: 400 },
            { id: 'act-k3-4', name: 'Local Handicrafts & Banana Chips Shopping before Departure', time: '08:00 PM', cost: 1500 },
        ],
    ],
    goa: [
        [
            { id: 'act-g1-1', name: 'Resort Check-in & Baga Beach Welcome Drinks', time: '11:00 AM', cost: 0 },
            { id: 'act-g1-2', name: 'Water Sports & Parasailing at Calangute Beach', time: '03:00 PM', cost: 2500 },
            { id: 'act-g1-3', name: 'Sunset Clifftop Dinner at Vagator Beach Shack', time: '07:30 PM', cost: 1800 },
        ],
        [
            { id: 'act-g2-1', name: 'Dudhsagar Waterfalls Jeep Safari & Jungle Trek', time: '08:00 AM', cost: 2200 },
            { id: 'act-g2-2', name: 'Spice Plantation Tour with Goan Buffet Lunch', time: '01:30 PM', cost: 900 },
            { id: 'act-g2-3', name: 'Mandovi River Sunset Cruise with Live Music', time: '06:30 PM', cost: 1200 },
        ],
        [
            { id: 'act-g3-1', name: 'Fontainhas Latin Quarter Heritage Architecture Walk', time: '10:00 AM', cost: 500 },
            { id: 'act-g3-2', name: 'Basilica of Bom Jesus & Old Goa Churches Tour', time: '02:00 PM', cost: 300 },
            { id: 'act-g3-3', name: 'Anjuna Night Market Shopping & Departure Transfer', time: '07:00 PM', cost: 1500 },
        ],
    ],
    manali: [
        [
            { id: 'act-m1-1', name: 'Arrival in Manali & Hotel Check-in with Beas River View', time: '10:00 AM', cost: 0 },
            { id: 'act-m1-2', name: 'Hidimba Devi Cedar Forest Temple Visit', time: '02:00 PM', cost: 300 },
            { id: 'act-m1-3', name: 'Old Manali Riverside Cafe Hopping & Trout Dinner', time: '07:00 PM', cost: 1400 },
        ],
        [
            { id: 'act-m2-1', name: 'Solang Valley Paragliding, Ropeway & Snow Activity', time: '08:30 AM', cost: 3500 },
            { id: 'act-m2-2', name: 'Atal Tunnel Drive to Scenic Sissu Waterfalls', time: '02:00 PM', cost: 2500 },
            { id: 'act-m2-3', name: 'Vashisht Village Hot Sulphur Springs Dip', time: '06:30 PM', cost: 400 },
        ],
        [
            { id: 'act-m3-1', name: 'Short Trek to Jogini Waterfalls & Valley Overlook', time: '09:00 AM', cost: 600 },
            { id: 'act-m3-2', name: 'Mall Road Shopping for Wooden Crafts & Shawls', time: '02:30 PM', cost: 2000 },
        ],
    ],
    jaipur: [
        [
            { id: 'act-j1-1', name: 'Hotel Check-in & Welcome Pink City Chai', time: '10:00 AM', cost: 0 },
            { id: 'act-j1-2', name: 'Amber Fort Elephant / Jeep Hilltop Palace Tour', time: '01:30 PM', cost: 1200 },
            { id: 'act-j1-3', name: 'Nahargarh Fort Rooftop Sunset Dinner over Jaipur Skyline', time: '06:30 PM', cost: 2200 },
        ],
        [
            { id: 'act-j2-1', name: 'Hawa Mahal (Palace of Winds) Photo Stop & City Palace Tour', time: '09:30 AM', cost: 800 },
            { id: 'act-j2-2', name: 'Jantar Mantar Astronomical Observatory Walk', time: '01:00 PM', cost: 400 },
            { id: 'act-j2-3', name: 'Johari Bazaar Jewelry & Block-Printed Textile Shopping', time: '04:30 PM', cost: 2500 },
            { id: 'act-j2-4', name: 'Chokhi Dhani Ethnic Rajasthani Village Cultural Night', time: '07:30 PM', cost: 1500 },
        ],
        [
            { id: 'act-j3-1', name: 'Jal Mahal Lake View Sunrise Photography', time: '07:00 AM', cost: 0 },
            { id: 'act-j3-2', name: 'Albert Hall Museum & Local Lassi Experience', time: '11:00 AM', cost: 500 },
        ],
    ],
    rishikesh: [
        [
            { id: 'act-r1-1', name: 'Resort Check-in by the Ganges River', time: '10:00 AM', cost: 0 },
            { id: 'act-r1-2', name: 'Laxman Jhula & Ram Jhula Suspension Bridge Stroll', time: '02:00 PM', cost: 200 },
            { id: 'act-r1-3', name: 'Triveni Ghat Evening Ganga Aarti with Diya Offering', time: '06:00 PM', cost: 300 },
        ],
        [
            { id: 'act-r2-1', name: 'White Water Rafting on Ganges (Shivpuri 16km Rapid)', time: '08:30 AM', cost: 1800 },
            { id: 'act-r2-2', name: 'Beatles Ashram (Chaurasi Kutia) Art & Graffiti Tour', time: '02:30 PM', cost: 600 },
            { id: 'act-r2-3', name: 'Organic Cafe Dinner & Acoustic Music Session', time: '07:30 PM', cost: 1000 },
        ],
        [
            { id: 'act-r3-1', name: 'Early Morning Sunset Yoga & Meditation by River', time: '06:30 AM', cost: 500 },
            { id: 'act-r3-2', name: 'Neer Garh Waterfall Hike & Natural Pool Dip', time: '10:30 AM', cost: 400 },
        ],
    ],
};

/**
 * Generates structured, day-by-day itinerary for any destination.
 */
export function generateItineraryForCity(cityName, numDays = 3, startDateStr = null) {
    const rawName = cityName || 'Destination';
    const cityKey = rawName.toLowerCase();
    const startDate = startDateStr ? new Date(startDateStr + 'T00:00:00') : new Date();

    // Match template by keyword
    let matchedTemplate = null;
    for (const [key, tpl] of Object.entries(CITY_TEMPLATES)) {
        if (cityKey.includes(key)) {
            matchedTemplate = tpl;
            break;
        }
    }

    // Generic dynamic fallback template if no predefined city template exists
    if (!matchedTemplate) {
        matchedTemplate = [
            [
                { id: 'act-gen-1', name: `Arrival in ${rawName} & Hotel Check-in`, time: '10:00 AM', cost: 0 },
                { id: 'act-gen-2', name: `Explore ${rawName} City Center & Famous Landmarks`, time: '02:00 PM', cost: 1500 },
                { id: 'act-gen-3', name: 'Evening Local Street Food & Night Market Stroll', time: '07:30 PM', cost: 1200 },
            ],
            [
                { id: 'act-gen-4', name: `Guided Heritage & Cultural Tour of ${rawName}`, time: '09:30 AM', cost: 2000 },
                { id: 'act-gen-5', name: 'Scenic Hilltop Viewpoint & Photography Session', time: '03:30 PM', cost: 600 },
                { id: 'act-gen-6', name: 'Fine Dining Dinner at Top Local Restaurant', time: '08:00 PM', cost: 2400 },
            ],
            [
                { id: 'act-gen-7', name: 'Morning Nature Walk & Local Botanical Gardens', time: '09:00 AM', cost: 500 },
                { id: 'act-gen-8', name: 'Handicraft & Souvenir Shopping in Downtown', time: '01:30 PM', cost: 1800 },
                { id: 'act-gen-9', name: 'Farewell Dinner & Departure Journey', time: '06:30 PM', cost: 1000 },
            ],
        ];
    }

    const days = [];
    for (let i = 1; i <= numDays; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + (i - 1));
        const dateStr = currentDate.toISOString().split('T')[0];

        const templateIdx = (i - 1) % matchedTemplate.length;
        const dayActs = matchedTemplate[templateIdx].map((act, actIdx) => ({
            ...act,
            id: `generated-act-d${i}-${actIdx}-${Date.now()}`,
        }));

        days.push({
            day: i,
            date: dateStr,
            title: `Day ${i} in ${rawName}`,
            activities: dayActs,
            dailyTotal: dayActs.reduce((sum, a) => sum + Number(a.cost || 0), 0),
        });
    }

    return {
        days,
        stops: [{ id: 'stop-1', name: rawName }],
    };
}
