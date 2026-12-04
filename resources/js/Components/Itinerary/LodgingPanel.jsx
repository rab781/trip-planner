import { useState } from 'react';
import InputError from '@/Components/InputError';
import { PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

const emptyForm = {
    name: '',
    check_in_date: '',
    check_out_date: '',
    cost_per_night: '',
};

// Laravel sends dates as ISO timestamps; the date inputs need YYYY-MM-DD
const toDateInput = (value) => (value ? String(value).slice(0, 10) : '');

const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.content || '';

/**
 * LodgingPanel - list and form for the itinerary's lodgings (penginapan).
 *
 * Saves straight to /api/itineraries/{id}/lodgings. Every response carries the
 * recalculated budget, which is handed to onBudgetChange.
 */
export default function LodgingPanel({ itineraryId, lodgings: initialLodgings = [], onBudgetChange }) {
    const [lodgings, setLodgings] = useState(initialLodgings);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const baseUrl = `/api/itineraries/${itineraryId}/lodgings`;

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
        setErrors({});
    };

    const startEdit = (lodging) => {
        setEditingId(lodging.id);
        setErrors({});
        setFormError(null);
        setForm({
            name: lodging.name ?? '',
            check_in_date: toDateInput(lodging.check_in_date),
            check_out_date: toDateInput(lodging.check_out_date),
            cost_per_night: lodging.cost_per_night ?? '',
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});
        setFormError(null);

        try {
            const response = await fetch(editingId ? `${baseUrl}/${editingId}` : baseUrl, {
                method: editingId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify(form),
            });

            const result = await response.json().catch(() => ({}));

            if (response.status === 422) {
                setErrors(result.errors ?? {});
                return;
            }

            if (!response.ok) {
                throw new Error(result.message || `HTTP ${response.status}`);
            }

            setLodgings(prev =>
                editingId
                    ? prev.map(item => (item.id === editingId ? result.data : item))
                    : [...prev, result.data]
            );
            if (result.budget) {
                onBudgetChange(result.budget);
            }
            resetForm();
        } catch (error) {
            console.error('Error saving lodging:', error);
            setFormError('Penginapan gagal disimpan. Coba lagi.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (lodging) => {
        if (!confirm(`Hapus penginapan "${lodging.name}"?`)) return;

        setFormError(null);
        setDeletingId(lodging.id);

        try {
            const response = await fetch(`${baseUrl}/${lodging.id}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                },
                credentials: 'same-origin',
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(result.message || `HTTP ${response.status}`);
            }

            setLodgings(prev => prev.filter(item => item.id !== lodging.id));
            if (result.budget) {
                onBudgetChange(result.budget);
            }
            if (editingId === lodging.id) {
                resetForm();
            }
        } catch (error) {
            console.error('Error deleting lodging:', error);
            setFormError(`Penginapan "${lodging.name}" gagal dihapus. Coba lagi.`);
        } finally {
            setDeletingId(null);
        }
    };

    const fieldClass = 'w-full px-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium';
    const labelClass = 'block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 ml-1';

    const setField = (field) => (event) => setForm(prev => ({ ...prev, [field]: event.target.value }));

    return (
        <div className="glass-card rounded-3xl p-6 mb-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none group-hover:bg-teal-500/10 transition-colors duration-500" />

            <div className="relative z-10">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-teal-500 rounded-full"></span>
                    Penginapan
                </h3>

                {formError && (
                    <div role="alert" className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {formError}
                    </div>
                )}

                {lodgings.length > 0 && (
                    <ul className="space-y-2 mb-6">
                        {lodgings.map(lodging => (
                            <li
                                key={lodging.id}
                                className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/60 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700"
                            >
                                <div className="min-w-0">
                                    <p className="font-semibold text-gray-900 dark:text-white truncate">{lodging.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {toDateInput(lodging.check_in_date)} s/d {toDateInput(lodging.check_out_date)}
                                        {' · '}Rp {Number(lodging.cost_per_night || 0).toLocaleString('id-ID')} per malam
                                    </p>
                                    <p className="text-sm font-bold text-teal-600 dark:text-teal-400">
                                        Total Rp {Number(lodging.total_cost || 0).toLocaleString('id-ID')}
                                    </p>
                                </div>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => startEdit(lodging)}
                                        disabled={saving || deletingId === lodging.id}
                                        className="p-2 text-gray-500 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded-lg transition-colors disabled:opacity-50"
                                        aria-label={`Ubah penginapan ${lodging.name}`}
                                    >
                                        <PencilIcon className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(lodging)}
                                        disabled={saving || deletingId === lodging.id}
                                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors disabled:opacity-50"
                                        aria-label={`Hapus penginapan ${lodging.name}`}
                                    >
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="md:col-span-2">
                        <label htmlFor="lodging-name" className={labelClass}>Nama Penginapan</label>
                        <input
                            id="lodging-name"
                            type="text"
                            value={form.name}
                            onChange={setField('name')}
                            className={fieldClass}
                            placeholder="Contoh: Hotel Dago"
                        />
                        <InputError message={errors.name?.[0]} className="mt-2" />
                    </div>
                    <div>
                        <label htmlFor="lodging-check-in" className={labelClass}>Check-in</label>
                        <input
                            id="lodging-check-in"
                            type="date"
                            value={form.check_in_date}
                            onChange={setField('check_in_date')}
                            className={fieldClass}
                        />
                        <InputError message={errors.check_in_date?.[0]} className="mt-2" />
                    </div>
                    <div>
                        <label htmlFor="lodging-check-out" className={labelClass}>Check-out</label>
                        <input
                            id="lodging-check-out"
                            type="date"
                            value={form.check_out_date}
                            onChange={setField('check_out_date')}
                            className={fieldClass}
                        />
                        <InputError message={errors.check_out_date?.[0]} className="mt-2" />
                    </div>
                    <div>
                        <label htmlFor="lodging-cost" className={labelClass}>Harga per Malam</label>
                        <input
                            id="lodging-cost"
                            type="number"
                            min="0"
                            value={form.cost_per_night}
                            onChange={setField('cost_per_night')}
                            className={fieldClass}
                            placeholder="Rp"
                        />
                        <InputError message={errors.cost_per_night?.[0]} className="mt-2" />
                    </div>
                    <div className="flex items-end justify-end gap-3 md:col-span-2 lg:col-span-4">
                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                disabled={saving}
                                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all text-sm font-bold disabled:opacity-50"
                            >
                                Batal
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-teal-500/30 transition-all disabled:opacity-50"
                        >
                            {!editingId && <PlusIcon className="w-5 h-5" />}
                            {saving ? 'Menyimpan...' : editingId ? 'Simpan Penginapan' : 'Tambah Penginapan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
