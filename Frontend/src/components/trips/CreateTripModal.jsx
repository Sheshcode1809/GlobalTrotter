// src/components/trips/CreateTripModal.jsx
// NOTE: Implemented as a modal (not a separate route) because wireframe Screen 4
// is triggered from the "+ Plan a trip" FAB on the Dashboard — modal UX is cleaner
// and avoids a full navigation for a quick form. Full route (/trips/new) can be
// added in Phase 3 if needed.

import { useState } from 'react';
import Modal from '../common/Modal';
import DatePicker from '../common/DatePicker';
import Card from '../common/Card';
import { isRequired, isTodayOrLater, isDateNotBefore } from '../../utils/validators';
import { api } from '../../services/api';

const today = new Date().toISOString().split('T')[0];

const emptyForm = {
    tripName: '',
    place: '',
    startDate: '',
    endDate: '',
};

function Field({ label, error, children }) {
    return (
        <div className="flex flex-col gap-1">
            {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
            {children}
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}

function CreateTripModal({ isOpen, onClose, onCreated }) {
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    const inputClass =
        'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 ' +
        'placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition';

    const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

    function validate() {
        const e = {};
        if (!isRequired(form.tripName)) e.tripName = 'Trip name is required.';
        if (!isRequired(form.place)) e.place = 'Please select a place.';
        if (!isRequired(form.startDate)) {
            e.startDate = 'Start date is required.';
        } else if (!isTodayOrLater(form.startDate)) {
            e.startDate = 'Start date must be today or later.';
        }
        if (!isRequired(form.endDate)) {
            e.endDate = 'End date is required.';
        } else if (!isDateNotBefore(form.endDate, form.startDate)) {
            e.endDate = 'End date cannot be before start date.';
        }
        return e;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setErrors({});
        setApiError('');
        setIsLoading(true);
        try {
            await api.createTrip(form);
            if (onCreated) onCreated(form);
        } catch {
            // Backend not live yet — treat as success in Phase 2 (mock fallback)
            console.log('Created trip (mock):', form);
            if (onCreated) onCreated(form);
        } finally {
            setIsLoading(false);
            setForm(emptyForm);
            onClose();
        }
    }

    function handleClose() {
        setForm(emptyForm);
        setErrors({});
        setApiError('');
        onClose();
    }

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Plan a new trip">
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

                {/* Trip Name */}
                <Field label="Trip Name" error={errors.tripName}>
                    <input
                        type="text"
                        placeholder="e.g. Europe Summer 2025"
                        value={form.tripName}
                        onChange={set('tripName')}
                        className={inputClass}
                    />
                </Field>

                {/* Select a Place */}
                <Field label="Select a Place" error={errors.place}>
                    <input
                        type="text"
                        placeholder="Search for a city or destination…"
                        value={form.place}
                        onChange={set('place')}
                        className={inputClass}
                    />
                    {/* TODO: wire to city search API (api.searchCities) once backend /cities endpoint is live (Hour 3 handoff) */}
                </Field>

                {/* Start / End Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field error={errors.startDate}>
                        <DatePicker
                            id="startDate"
                            label="Start Date"
                            value={form.startDate}
                            min={today}
                            onChange={set('startDate')}
                        />
                    </Field>
                    <Field error={errors.endDate}>
                        <DatePicker
                            id="endDate"
                            label="End Date"
                            value={form.endDate}
                            min={form.startDate || today}
                            onChange={set('endDate')}
                        />
                    </Field>
                </div>

                {/* Suggestions */}
                <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">
                        Suggestions for Places to Visit / Activities to Perform
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Card key={i} />
                        ))}
                    </div>
                </div>

                {apiError && <p className="text-sm text-red-500 text-center">{apiError}</p>}

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-colors duration-150 mt-2
            ${isLoading ? 'bg-primary-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700'}`}
                >
                    {isLoading ? 'Creating…' : 'Create Trip'}
                </button>
            </form>
        </Modal>
    );
}

export default CreateTripModal;
