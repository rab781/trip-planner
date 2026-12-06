import { useState } from 'react';
import Alert from '@/Components/UI/Alert';
import Button from '@/Components/UI/Button';
import Card, { CardBody, CardHeader } from '@/Components/UI/Card';
import Input from '@/Components/UI/Input';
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

const formatRupiah = (amount) => `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;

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

    const setField = (field) => (event) => setForm(prev => ({ ...prev, [field]: event.target.value }));

    return (
        <Card>
            <CardHeader>
                <h2 className="text-h4 text-headline">Penginapan</h2>
            </CardHeader>

            <CardBody className="space-y-6">
                {formError && <Alert>{formError}</Alert>}

                {lodgings.length > 0 ? (
                    <ul className="space-y-3">
                        {lodgings.map(lodging => (
                            <li
                                key={lodging.id}
                                className="flex items-center justify-between gap-4 rounded-control border border-secondary p-4"
                            >
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-headline">{lodging.name}</p>
                                    <p className="text-sm text-paragraph">
                                        {toDateInput(lodging.check_in_date)} s/d {toDateInput(lodging.check_out_date)}
                                        {' · '}{formatRupiah(lodging.cost_per_night)} per malam
                                    </p>
                                    <p className="font-semibold tabular-nums text-button">
                                        Total {formatRupiah(lodging.total_cost)}
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    <Button
                                        variant="ghost"
                                        onClick={() => startEdit(lodging)}
                                        disabled={saving || deletingId === lodging.id}
                                        aria-label={`Ubah penginapan ${lodging.name}`}
                                        className="!px-0 w-10"
                                    >
                                        <PencilIcon className="h-4 w-4" aria-hidden="true" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        onClick={() => handleDelete(lodging)}
                                        disabled={saving || deletingId === lodging.id}
                                        aria-label={`Hapus penginapan ${lodging.name}`}
                                        className="!px-0 w-10 !text-tertiary"
                                    >
                                        <TrashIcon className="h-4 w-4" aria-hidden="true" />
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-paragraph">Belum ada penginapan.</p>
                )}

                <form onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="sm:col-span-2">
                        <Input
                            id="lodging-name"
                            label="Nama penginapan"
                            type="text"
                            value={form.name}
                            onChange={setField('name')}
                            placeholder="Contoh: Hotel Dago"
                            error={errors.name?.[0]}
                        />
                    </div>
                    <Input
                        id="lodging-check-in"
                        label="Check-in"
                        type="date"
                        value={form.check_in_date}
                        onChange={setField('check_in_date')}
                        error={errors.check_in_date?.[0]}
                    />
                    <Input
                        id="lodging-check-out"
                        label="Check-out"
                        type="date"
                        value={form.check_out_date}
                        onChange={setField('check_out_date')}
                        error={errors.check_out_date?.[0]}
                    />
                    <Input
                        id="lodging-cost"
                        label="Harga per malam"
                        type="number"
                        min="0"
                        value={form.cost_per_night}
                        onChange={setField('cost_per_night')}
                        placeholder="Rp"
                        error={errors.cost_per_night?.[0]}
                    />

                    <div className="flex flex-wrap items-center justify-end gap-3 sm:col-span-2 lg:col-span-4">
                        {editingId && (
                            <Button variant="secondary" onClick={resetForm} disabled={saving}>
                                Batal
                            </Button>
                        )}
                        <Button type="submit" disabled={saving}>
                            {!editingId && <PlusIcon className="h-5 w-5" aria-hidden="true" />}
                            {saving ? 'Menyimpan...' : editingId ? 'Simpan penginapan' : 'Tambah penginapan'}
                        </Button>
                    </div>
                </form>
            </CardBody>
        </Card>
    );
}
