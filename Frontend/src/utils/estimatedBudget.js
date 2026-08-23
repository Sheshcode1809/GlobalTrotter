// src/utils/estimatedBudget.js
import { formatCurrency } from './formatters';

const DESTINATION_BUDGET_MAP = {
    goa: 30000,
    manali: 45000,
    jaipur: 20000,
    kerala: 35000,
    alleppey: 28000,
    rishikesh: 15000,
    andaman: 55000,
    bali: 85000,
    indonesia: 85000,
    udaipur: 25000,
    leh: 60000,
    ladakh: 60000,
    tokyo: 120000,
    japan: 120000,
    paris: 140000,
    france: 140000,
    europe: 150000,
    asia: 80000,
    'asia-pacific': 80000,
    'latin america': 120000,
    'north america': 180000,
    'middle east': 110000,
    africa: 110000,
    'new york': 170000,
    usa: 170000,
};

/**
 * Returns estimated budget and cost breakdown for a destination name or object.
 * @param {string|object} destination
 * @returns {object} { amount, formattedAmount, breakdown }
 */
export function getEstimatedBudget(destination) {
    if (!destination) {
        return createBudgetResponse(30000);
    }

    // If destination object has explicit estimated_budget or budget property
    if (typeof destination === 'object') {
        if (destination.estimated_budget) {
            return createBudgetResponse(Number(destination.estimated_budget));
        }
        if (destination.budget) {
            return createBudgetResponse(Number(destination.budget));
        }
    }

    const name = (typeof destination === 'string' ? destination : destination.name || destination.destination_name || '')
        .toLowerCase()
        .trim();

    // Check direct or partial map matches
    for (const [key, budget] of Object.entries(DESTINATION_BUDGET_MAP)) {
        if (name.includes(key)) {
            return createBudgetResponse(budget);
        }
    }

    // Default calculation based on string length hash for deterministic custom names
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = (hash << 5) - hash + name.charCodeAt(i);
        hash |= 0;
    }
    const pseudoRandomAmount = 25000 + (Math.abs(hash) % 35000);
    const rounded = Math.round(pseudoRandomAmount / 1000) * 1000;

    return createBudgetResponse(rounded);
}

function createBudgetResponse(amount) {
    const safeAmount = Math.max(5000, amount);
    return {
        amount: safeAmount,
        formattedAmount: formatCurrency(safeAmount),
        breakdown: {
            accommodation: formatCurrency(Math.round(safeAmount * 0.4)),
            food: formatCurrency(Math.round(safeAmount * 0.25)),
            transport: formatCurrency(Math.round(safeAmount * 0.2)),
            activities: formatCurrency(Math.round(safeAmount * 0.15)),
        },
    };
}
