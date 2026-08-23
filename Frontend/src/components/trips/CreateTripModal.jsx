// src/components/trips/CreateTripModal.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../common/Modal';
import DatePicker from '../common/DatePicker';
import ImageWithFallback from '../common/ImageWithFallback';
import { isRequired, isTodayOrLater, isDateNotBefore } from '../../utils/validators';
import { api } from '../../services/api';
import { useToast } from '../common/Toast';
import { mockExploreResults } from '../../data/mockData';
import { getTripStatus } from '../../utils/tripStatus';
import { getEstimatedBudget } from '../../utils/estimatedBudget';

// NOTE: picsum.photos images are demo placeholders — swap for licensed imagery before launch.

const today = new Date().toISOString().split('T')[0];

const emptyForm = {
    title: '',
    destinationName: '',
    country: '',
    startDate: '',
    endDate: '',
    budget: '',
    notes: '',
};

// First 6 explore results as suggestion cards
const suggestionCards = mockExploreResults.slice(0, 6);

function Field({ label, error, children }) {
    return (
        <div className="flex flex-col gap-1">
            {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
            {children}
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}

// Small photo card for the suggestions grid
function SuggestionCard({ result, onSelect }) {
    const imgSrc = `https://picsum.photos/seed/${result.id}/300/200`;
    const budgetInfo = getEstimatedBudget(result);
    return (
        <button
            type="button"
            onClick={() => onSelect(result.name)}
            className="group relative rounded-xl overflow-hidden aspect-square
                       shadow-card hover:shadow-card-hover hover:-translate-y-0.5
                       transition-all duration-200 focus:outline-none focus:ring-2
                       focus:ring-primary-500 focus:ring-offset-1 text-left"
            aria-label={`Select ${result.name}`}
        >
            <ImageWithFallback
                src={imgSrc}
                alt={result.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

            {/* Top-right estimated budget badge */}
            <div className="absolute top-1.5 right-1.5">
                <span className="bg-black/45 backdrop-blur-md border border-white/30 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm">
                    {budgetInfo.formattedAmount}
                </span>
            </div>

            <p className="absolute bottom-2 left-2 right-1 text-white text-xs font-semibold leading-tight truncate">
                {result.name}
            </p>
        </button>
    );
}

function CreateTripModal({ isOpen, onClose, onCreated, initialValues }) {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        if (isOpen && initialValues) {
            const destName = initialValues.destinationName || initialValues.name || '';
            const estBudget = initialValues.budget || initialValues.estimated_budget || (destName ? getEstimatedBudget(destName).amount : '');
            setForm((prev) => ({
                ...prev,
                ...initialValues,
                destinationName: destName || prev.destinationName,
                budget: estBudget ? String(estBudget) : prev.budget,
            }));
        }
    }, [isOpen, initialValues]);

    const inputClass =
        'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-900 ' +
        'placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition';

    const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

    function handleSuggestionSelect(name) {
        const est = getEstimatedBudget(name);
        setForm((prev) => ({ ...prev, destinationName: name, budget: String(est.amount) }));
        setErrors((prev) => ({ ...prev, destinationName: undefined, budget: undefined }));
    }

    function validate() {
        const e = {};
        if (!isRequired(form.title)) e.title = 'Trip title is required.';
        if (!isRequired(form.destinationName)) e.destinationName = 'Destination name is required.';
        if (!isRequired(form.country)) e.country = 'Country is required.';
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
        if (!isRequired(form.budget)) {
            e.budget = 'Budget is required.';
        } else if (Number.isNaN(Number(form.budget)) || Number(form.budget) < 0) {
            e.budget = 'Budget must be a number of 0 or more.';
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
        const payload = {
            title: form.title,
            destination_name: form.destinationName,
            country: form.country,
            start_date: form.startDate,
            end_date: form.endDate,
            budget: Number(form.budget),
            status: getTripStatus({ start_date: form.startDate, end_date: form.endDate }),
            ...(form.notes.trim() && { notes: form.notes.trim() }),
        };
        try {
            const newTrip = await api.createTrip(payload);
            if (onCreated) onCreated(newTrip);
            onClose();
            navigate(`/trips/${newTrip.id}`);
            setForm(emptyForm);
        } catch (error) {
            setApiError(error.message || 'Unable to create trip.');
        } finally {
            setIsLoading(false);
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

                {/* Title */}
                <Field label="Title" error={errors.title}>
                    <input
                        type="text"
                        placeholder="Trip title"
                        value={form.title}
                        onChange={set('title')}
                        className={inputClass}
                    />
                </Field>

                {/* Destination / Country */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Destination Name" error={errors.destinationName}>
                        <input
                            type="text"
                            placeholder="Destination name"
                            value={form.destinationName}
                            onChange={set('destinationName')}
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Country" error={errors.country}>
                        <input
                            type="text"
                            placeholder="Country"
                            value={form.country}
                            onChange={set('country')}
                            className={inputClass}
                        />
                    </Field>
                </div>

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

                {/* Budget */}
                <Field label="Budget" error={errors.budget}>
                    {form.destinationName && (
                        <div className="flex items-center justify-between text-xs bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-3 py-1.5 rounded-xl mb-1.5">
                            <span>💡 Est. Budget for <strong className="font-semibold">{form.destinationName}</strong>: {getEstimatedBudget(form.destinationName).formattedAmount}</span>
                            <button
                                type="button"
                                onClick={() => setForm((prev) => ({ ...prev, budget: String(getEstimatedBudget(form.destinationName).amount) }))}
                                className="font-bold text-emerald-700 hover:underline ml-2"
                            >
                                Use {getEstimatedBudget(form.destinationName).formattedAmount}
                            </button>
                        </div>
                    )}
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">₹</span>
                        <input
                            type="number"
                            min="0"
                            placeholder="0"
                            value={form.budget}
                            onChange={set('budget')}
                            className={`${inputClass} pl-7`}
                        />
                    </div>
                </Field>

                {/* Notes */}
                <Field label="Notes">
                    <textarea
                        placeholder="Notes (optional)"
                        value={form.notes}
                        onChange={set('notes')}
                        rows="3"
                        className={inputClass}
                    />
                </Field>

                {/* Suggestions */}
                <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">
                        Popular Destinations — tap to select
                    </p>
                    <div className="grid grid-cols-3 gap-2.5">
                        {suggestionCards.map((result) => (
                            <SuggestionCard
                                key={result.id}
                                result={result}
                                onSelect={handleSuggestionSelect}
                            />
                        ))}
                    </div>
                </div>

                {apiError && <p className="text-sm text-red-500 text-center">{apiError}</p>}

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm text-white
                                transition-all duration-200 mt-2
                                ${isLoading
                            ? 'bg-primary-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-card hover:shadow-floating hover:-translate-y-0.5'
                        }`}
                >
                    {isLoading ? 'Creating…' : 'Create Trip ✈️'}
                </button>
            </form>
        </Modal>
    );
}

export default CreateTripModal;
