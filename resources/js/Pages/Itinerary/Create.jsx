import { Head, useForm, router } from '@inertiajs/react';
import { useState, useMemo, useId } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import GeneratedItinerary from '@/Components/Itinerary/GeneratedItinerary';
import { selectedTicketIds, ticketQuantities } from '@/Components/Itinerary/ticketSelection';
import CompleteBudgetSummary from '@/Components/Itinerary/CompleteBudgetSummary';
import RouteMark from '@/Components/RouteMark';
import { LoadingCompass } from '@/Components/Icons/LoadingSpinner';
import Alert from '@/Components/UI/Alert';
import Button from '@/Components/UI/Button';
import Card, { CardBody, CardHeader } from '@/Components/UI/Card';
import Chip from '@/Components/UI/Chip';
import Input from '@/Components/UI/Input';
import Select from '@/Components/UI/Select';
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    CheckIcon,
    SparklesIcon,
} from '@heroicons/react/24/outline';

const STEPS = [
    { number: 1, title: 'Preferensi' },
    { number: 2, title: 'Review Hasil' },
    { number: 3, title: 'Konfirmasi' },
];

const PRIORITY_OPTIONS = [
    { value: 'balanced', label: 'Seimbang', desc: 'Rating, harga, dan popularitas seimbang' },
    { value: 'budget', label: 'Hemat Budget', desc: 'Prioritaskan destinasi dengan harga terjangkau' },
    { value: 'popular', label: 'Paling Populer', desc: 'Prioritaskan destinasi yang paling banyak dikunjungi' },
    { value: 'rating', label: 'Rating Terbaik', desc: 'Prioritaskan destinasi dengan rating tertinggi' },
];

const PACE_OPTIONS = [
    { value: 'relaxed', label: 'Santai', desc: '2-3 destinasi/hari' },
    { value: 'normal', label: 'Normal', desc: '4 destinasi/hari' },
    { value: 'packed', label: 'Padat', desc: '5-6 destinasi/hari' },
];

const TRANSPORT_OPTIONS = [
    { value: 'MOTOR', label: 'Sepeda motor', desc: 'Lebih cepat, hindari macet' },
    { value: 'CAR', label: 'Mobil pribadi', desc: 'Lebih nyaman untuk keluarga' },
];

/** Indikator tiga langkah: nomor, judul, dan status (selesai, aktif, belum). */
function StepIndicator({ current }) {
    return (
        <nav aria-label="Langkah perencanaan">
            <ol className="flex items-center gap-2 sm:gap-3">
                {STEPS.map((s, index) => {
                    const isDone = current > s.number;
                    const isCurrent = current === s.number;

                    return (
                        <li
                            key={s.number}
                            aria-current={isCurrent ? 'step' : undefined}
                            className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3"
                        >
                            <span
                                aria-hidden="true"
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold sm:h-10 sm:w-10 ${isDone || isCurrent
                                        ? 'border-button bg-button text-button-text'
                                        : 'border-secondary bg-main text-paragraph'
                                    }`}
                            >
                                {isDone ? <CheckIcon className="h-5 w-5" /> : s.number}
                            </span>
                            <span className="min-w-0">
                                <span className="hidden text-xs font-medium uppercase tracking-wider text-paragraph sm:block">
                                    Langkah {s.number}
                                </span>
                                <span
                                    className={`block text-xs leading-tight sm:text-sm font-semibold ${isCurrent ? 'text-headline' : 'text-paragraph'
                                        }`}
                                >
                                    {s.title}
                                </span>
                            </span>
                            {index < STEPS.length - 1 && (
                                <span
                                    aria-hidden="true"
                                    className={`hidden h-0.5 flex-1 rounded-full sm:block ${isDone ? 'bg-button' : 'bg-secondary'}`}
                                />
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

/**
 * Itinerary Create Page - Multi-step wizard with AI Generation
 *
 * Step 1: Preferences (title, dates, pax, transport, categories, priority, pace, solo mode)
 * Step 2: Review Generated Itinerary (drag-drop, regenerate, replace)
 * Step 3: Final Review & Confirm
 */
// Batas yang sama dengan server (ItineraryController::MAX_PAX / MAX_TRIP_DAYS).
const MAX_PAX = 50;
const MAX_TRIP_DAYS = 14;

function maxEndDate(startDate) {
    if (!startDate) return undefined;
    const d = new Date(startDate + 'T00:00:00');
    d.setDate(d.getDate() + MAX_TRIP_DAYS - 1);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Pesan galat dari server dalam bahasa yang dimengerti pengguna.
function requestErrorMessage(response, result, fallback) {
    if (response.status === 429) {
        return 'Terlalu banyak permintaan. Susun rencana dibatasi 5 kali per menit, tunggu sebentar lalu coba lagi.';
    }
    if (response.status === 422 && result?.errors) {
        const first = Object.values(result.errors).flat()[0];
        if (first) return first;
    }
    return fallback;
}

export default function Create({ cities = [], zones = [], categories = [], destinations = [] }) {
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedDays, setGeneratedDays] = useState([]);
    const [completeBudget, setCompleteBudget] = useState({});
    const [fallbackUsed, setFallbackUsed] = useState(false);
    const [fallbackMessage, setFallbackMessage] = useState('');
    const [generationError, setGenerationError] = useState(null);
    const [saveError, setSaveError] = useState(null);
    const [budgetOpen, setBudgetOpen] = useState(false);
    const budgetPanelId = useId();

    const { data, setData, reset } = useForm({
        city_id: cities[0]?.id || '',
        title: '',
        description: '',
        start_date: '',
        end_date: '',
        total_pax_count: 2,
        transportation_preference: 'CAR',
        // New preference fields
        categories: [],
        priority: 'balanced',
        pace: 'normal',
        budget_per_day: '',
        solo_mode: false,
    });

    const today = new Date().toISOString().split('T')[0];

    // Calculate trip duration
    const tripDuration = useMemo(() => {
        if (!data.start_date || !data.end_date) return 0;
        const start = new Date(data.start_date);
        const end = new Date(data.end_date);
        return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    }, [data.start_date, data.end_date]);

    // Toggle category selection
    const handleToggleCategory = (categoryId) => {
        setData('categories',
            data.categories.includes(categoryId)
                ? data.categories.filter(id => id !== categoryId)
                : [...data.categories, categoryId]
        );
    };

    // Validate step 1
    const isStep1Valid = data.title &&
        data.start_date &&
        data.end_date &&
        data.total_pax_count > 0 &&
        data.categories.length > 0;

    // Validate step 2
    const isStep2Valid = generatedDays.length > 0 &&
        generatedDays.some(d => d.destinations.length > 0);

    // Generate itinerary
    const handleGenerate = async () => {
        setIsGenerating(true);
        setGenerationError(null);

        try {
            const response = await fetch('/api/itineraries/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    city_id: data.city_id,
                    start_date: data.start_date,
                    end_date: data.end_date,
                    total_pax_count: data.total_pax_count,
                    transportation_preference: data.transportation_preference,
                    categories: data.categories,
                    priority: data.priority,
                    pace: data.pace,
                    budget_per_day: data.budget_per_day ? parseInt(data.budget_per_day) : null,
                    solo_mode: data.solo_mode,
                }),
            });

            const result = await response.json();

            if (result.success) {
                setGeneratedDays(result.data.days || []);
                setCompleteBudget(result.data.complete_budget || {});
                setFallbackUsed(result.data.fallback_used || false);
                setFallbackMessage(result.data.fallback_message || '');
                setStep(2);
            } else {
                setGenerationError(requestErrorMessage(response, result, 'Rencana belum bisa disusun. Coba lagi.'));
            }
        } catch (error) {
            console.error('Error generating itinerary:', error);
            setGenerationError('Terjadi kesalahan saat generate itinerary');
        } finally {
            setIsGenerating(false);
        }
    };

    // Regenerate entire itinerary
    const handleRegenerate = async () => {
        await handleGenerate();
    };

    // Regenerate specific day
    const handleRegenerateDay = async (dayNumber) => {
        setIsGenerating(true);
        setGenerationError(null);
        try {
            const response = await fetch('/api/itineraries/regenerate-day', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    city_id: data.city_id,
                    day_number: dayNumber,
                    total_days: tripDuration,
                    total_pax_count: data.total_pax_count,
                    transportation_preference: data.transportation_preference,
                    categories: data.categories,
                    priority: data.priority,
                    pace: data.pace,
                    solo_mode: data.solo_mode,
                    exclude_ids: generatedDays.flatMap(d => d.destinations.map(dest => dest.id)),
                }),
            });

            const result = await response.json();

            if (result.success && result.data.day) {
                setGeneratedDays(prev => prev.map(d =>
                    d.day === dayNumber ? result.data.day : d
                ));
            } else {
                setGenerationError(requestErrorMessage(response, result, `Hari ${dayNumber} belum bisa disusun ulang. Coba lagi.`));
            }
        } catch (error) {
            console.error('Error regenerating day:', error);
            setGenerationError(`Terjadi kesalahan saat generate ulang hari ${dayNumber}`);
        } finally {
            setIsGenerating(false);
        }
    };

    // Handle next step
    const handleNextStep = () => {
        if (step === 1 && isStep1Valid) {
            handleGenerate();
        } else if (step === 2 && isStep2Valid) {
            setStep(3);
        }
    };

    // Handle previous step
    const handlePrevStep = () => {
        if (step > 1) {
            setStep(step - 1);
        }
    };

    // Handle form submission
    const handleSubmit = async () => {
        setIsSubmitting(true);
        setSaveError(null);

        try {
            // Create itinerary via API with days format
            const response = await fetch('/api/itineraries', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    city_id: data.city_id,
                    title: data.title,
                    description: data.description,
                    start_date: data.start_date,
                    end_date: data.end_date,
                    total_pax_count: data.total_pax_count,
                    transportation_preference: data.transportation_preference,
                    days: generatedDays.map(day => ({
                        ...day,
                        destinations: day.destinations.map(dest => ({
                            ...dest,
                            ticket_variant_ids: selectedTicketIds(dest),
                            ticket_quantities: ticketQuantities(selectedTicketIds(dest), dest.ticket_quantities, data.total_pax_count),
                        })),
                    })), // Full days array with destinations and selected ticket variants
                }),
            });

            const result = await response.json();

            if (response.ok) {
                router.visit(route('itineraries.show', result.data.id));
            } else {
                setSaveError(result.message || 'Terjadi kesalahan');
            }
        } catch (error) {
            console.error('Error creating itinerary:', error);
            setSaveError('Terjadi kesalahan saat membuat itinerary');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Calculate total destinations
    const totalDestinations = generatedDays.reduce((sum, d) => sum + d.destinations.length, 0);

    const selectedPriority = PRIORITY_OPTIONS.find(o => o.value === data.priority);
    const selectedPace = PACE_OPTIONS.find(o => o.value === data.pace);
    const selectedTransport = TRANSPORT_OPTIONS.find(o => o.value === data.transportation_preference);
    const cityName = cities.find(c => c.id == data.city_id)?.name;

    return (
        <AuthenticatedLayout>
            <Head title="Buat Rencana Perjalanan" />

            {isGenerating && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-main/90 p-6 backdrop-blur-sm"
                >
                    <div className="max-w-md text-center">
                        <RouteMark animated className="mx-auto mb-6 h-20 w-20" />
                        <h2 className="mb-2 text-h4 text-headline">Menyusun rencana Anda</h2>
                        <p className="text-paragraph">
                            Mengelompokkan tempat per zona, lalu menghitung tiket dan ongkos jalan.
                        </p>
                    </div>
                </div>
            )}

            <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-start gap-4">
                    <Button
                        variant="ghost"
                        onClick={() => window.history.back()}
                        aria-label="Kembali ke halaman sebelumnya"
                        className="!px-0 w-10 shrink-0"
                    >
                        <ArrowLeftIcon className="h-5 w-5" />
                    </Button>
                    <div className="min-w-0">
                        <h1 className="text-h3 text-headline sm:text-h2">Buat rencana perjalanan</h1>
                        <p className="mt-1 text-sm text-paragraph">Susun perjalananmu dalam tiga langkah.</p>
                    </div>
                </div>

                <StepIndicator current={step} />

                {generationError && <Alert>{generationError}</Alert>}

                {/* Step 1: Preferences */}
                {step === 1 && (
                    <>
                        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                            <Card className="lg:col-span-7">
                                <CardHeader>
                                    <h2 className="text-h4 text-headline">Detail perjalanan</h2>
                                </CardHeader>
                                <CardBody className="space-y-6">
                                    <Input
                                        id="trip-title"
                                        label="Nama perjalanan"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        placeholder="Contoh: Liburan seru di Lembang"
                                    />

                                    <div className="grid gap-6 sm:grid-cols-2">
                                        <Select
                                            id="trip-city"
                                            label="Kota tujuan"
                                            value={data.city_id}
                                            onChange={(e) => setData('city_id', e.target.value)}
                                        >
                                            {cities.map(city => (
                                                <option key={city.id} value={city.id}>{city.name}</option>
                                            ))}
                                        </Select>

                                        <div className="flex items-end gap-2">
                                            <Button
                                                variant="secondary"
                                                aria-label="Kurangi jumlah peserta"
                                                onClick={() => setData('total_pax_count', Math.max(1, data.total_pax_count - 1))}
                                                className="!px-0 w-10 shrink-0"
                                            >
                                                −
                                            </Button>
                                            <Input
                                                id="trip-pax"
                                                label="Jumlah peserta"
                                                type="number"
                                                min={1}
                                                max={MAX_PAX}
                                                value={data.total_pax_count}
                                                onChange={(e) => setData('total_pax_count', Math.min(MAX_PAX, Math.max(1, parseInt(e.target.value) || 1)))}
                                                className="min-w-0 flex-1"
                                            />
                                            <Button
                                                variant="secondary"
                                                aria-label="Tambah jumlah peserta"
                                                onClick={() => setData('total_pax_count', Math.min(MAX_PAX, data.total_pax_count + 1))}
                                                className="!px-0 w-10 shrink-0"
                                            >
                                                +
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="grid gap-6 sm:grid-cols-2">
                                        <Input
                                            id="trip-start"
                                            type="date"
                                            label="Mulai"
                                            value={data.start_date}
                                            onChange={(e) => setData('start_date', e.target.value)}
                                            min={today}
                                        />
                                        <Input
                                            id="trip-end"
                                            type="date"
                                            label="Selesai"
                                            value={data.end_date}
                                            onChange={(e) => setData('end_date', e.target.value)}
                                            min={data.start_date || today}
                                            max={maxEndDate(data.start_date)}
                                        />
                                    </div>

                                    <fieldset className="space-y-3">
                                        <legend className="text-sm font-medium text-headline">Transportasi utama</legend>
                                        <div className="flex flex-wrap gap-2">
                                            {TRANSPORT_OPTIONS.map(opt => (
                                                <Chip
                                                    key={opt.value}
                                                    selected={data.transportation_preference === opt.value}
                                                    onClick={() => setData('transportation_preference', opt.value)}
                                                >
                                                    {opt.label}
                                                </Chip>
                                            ))}
                                        </div>
                                        {selectedTransport && (
                                            <p className="text-sm text-paragraph">{selectedTransport.desc}</p>
                                        )}
                                    </fieldset>

                                    <div className="grid gap-6 sm:grid-cols-2">
                                        <Select
                                            id="trip-priority"
                                            label="Prioritas"
                                            value={data.priority}
                                            onChange={(e) => setData('priority', e.target.value)}
                                            hint={selectedPriority?.desc}
                                        >
                                            {PRIORITY_OPTIONS.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </Select>
                                        <Input
                                            id="trip-budget"
                                            type="number"
                                            min={0}
                                            label="Budget per hari (opsional)"
                                            placeholder="Rp"
                                            value={data.budget_per_day}
                                            onChange={(e) => setData('budget_per_day', e.target.value)}
                                            hint="Kosongkan jika tidak ada batas."
                                        />
                                    </div>
                                </CardBody>
                            </Card>

                            <Card className="lg:col-span-5">
                                <CardHeader>
                                    <h2 className="text-h4 text-headline">Minat dan gaya</h2>
                                </CardHeader>
                                <CardBody className="space-y-6">
                                    <fieldset className="space-y-3">
                                        <legend className="text-sm font-medium text-headline">
                                            Minat destinasi <span className="font-normal text-paragraph">(pilih minimal 1)</span>
                                        </legend>
                                        {categories.length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {categories.map(cat => (
                                                    <Chip
                                                        key={cat.id}
                                                        selected={data.categories.includes(cat.id)}
                                                        onClick={() => handleToggleCategory(cat.id)}
                                                    >
                                                        {cat.name}
                                                    </Chip>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-paragraph">Belum ada kategori yang tersedia.</p>
                                        )}
                                    </fieldset>

                                    <fieldset className="space-y-3">
                                        <legend className="text-sm font-medium text-headline">Gaya perjalanan</legend>
                                        <div className="flex flex-wrap gap-2">
                                            {PACE_OPTIONS.map(opt => (
                                                <Chip
                                                    key={opt.value}
                                                    selected={data.pace === opt.value}
                                                    onClick={() => setData('pace', opt.value)}
                                                >
                                                    {opt.label}
                                                </Chip>
                                            ))}
                                        </div>
                                        {selectedPace && (
                                            <p className="text-sm text-paragraph">{selectedPace.desc}</p>
                                        )}
                                    </fieldset>

                                    <label className="flex min-h-10 cursor-pointer items-start gap-3 rounded-card border border-secondary p-4 hover:bg-secondary/30">
                                        <input
                                            type="checkbox"
                                            checked={data.solo_mode}
                                            onChange={(e) => setData('solo_mode', e.target.checked)}
                                            className="mt-0.5 h-5 w-5 shrink-0 rounded accent-button"
                                        />
                                        <span>
                                            <span className="block font-semibold text-headline">Solo traveler mode</span>
                                            <span className="block text-sm text-paragraph">
                                                Rekomendasi khusus untuk keamanan dan kenyamanan solo trip.
                                            </span>
                                        </span>
                                    </label>
                                </CardBody>
                            </Card>
                        </div>

                        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-paragraph">
                                {isStep1Valid
                                    ? 'Semua data sudah lengkap.'
                                    : 'Lengkapi nama, tanggal, dan minimal satu minat untuk melanjutkan.'}
                            </p>
                            <Button
                                size="lg"
                                onClick={handleNextStep}
                                disabled={!isStep1Valid || isGenerating}
                                className="w-full sm:w-auto"
                            >
                                {isGenerating ? (
                                    <>
                                        <LoadingCompass className="h-5 w-5 animate-spin" />
                                        Sedang menyusun...
                                    </>
                                ) : (
                                    <>
                                        <SparklesIcon className="h-5 w-5" />
                                        Generate itinerary
                                    </>
                                )}
                            </Button>
                        </div>
                    </>
                )}

                {/* Step 2: Generated Itinerary */}
                {step === 2 && (
                    <>
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            <div className="min-w-0 lg:col-span-2">
                                <GeneratedItinerary
                                    days={generatedDays}
                                    onDaysChange={setGeneratedDays}
                                    totalPax={data.total_pax_count}
                                    fallbackUsed={fallbackUsed}
                                    fallbackMessage={fallbackMessage}
                                    completeBudget={completeBudget}
                                    preferences={{
                                        priority: data.priority,
                                        pace: data.pace,
                                        solo_mode: data.solo_mode,
                                    }}
                                    cityId={data.city_id}
                                    categories={categories}
                                    onRegenerate={handleRegenerate}
                                    onRegenerateDay={handleRegenerateDay}
                                    isLoading={isGenerating}
                                />
                            </div>

                            {/* Budget: always visible from lg; on smaller screens it opens on demand */}
                            <aside className="lg:sticky lg:top-6 lg:self-start" aria-label="Estimasi biaya">
                                <Button
                                    variant="secondary"
                                    onClick={() => setBudgetOpen(open => !open)}
                                    aria-expanded={budgetOpen}
                                    aria-controls={budgetPanelId}
                                    className="w-full lg:hidden"
                                >
                                    {budgetOpen ? 'Sembunyikan estimasi biaya' : 'Tampilkan estimasi biaya'}
                                </Button>
                                <div
                                    id={budgetPanelId}
                                    className={`mt-4 space-y-4 lg:mt-0 lg:block ${budgetOpen ? 'block' : 'hidden'}`}
                                >
                                    <CompleteBudgetSummary
                                        budget={completeBudget}
                                        paxCount={data.total_pax_count}
                                        isSticky={false}
                                    />
                                    <div className="rounded-card border border-brand-200 bg-brand-50 p-4 text-sm text-brand-800 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-200">
                                        <p className="mb-1 flex items-center gap-2 font-semibold">
                                            <SparklesIcon className="h-4 w-4" aria-hidden="true" />
                                            Tips
                                        </p>
                                        <p>
                                            Seret destinasi untuk mengubah urutan antar hari, atau tekan "Generate ulang hari ini" jika ingin variasi lain.
                                        </p>
                                    </div>
                                </div>
                            </aside>
                        </div>

                        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <Button variant="secondary" onClick={handlePrevStep}>
                                <ArrowLeftIcon className="h-5 w-5" />
                                Kembali
                            </Button>
                            <Button
                                size="lg"
                                onClick={handleNextStep}
                                disabled={!isStep2Valid}
                                className="w-full sm:w-auto"
                            >
                                Lanjut ke konfirmasi
                                <ArrowRightIcon className="h-5 w-5" />
                            </Button>
                        </div>
                    </>
                )}

                {/* Step 3: Confirmation */}
                {step === 3 && (
                    <>
                        {saveError && <Alert>{saveError}</Alert>}

                        <Card className="mx-auto max-w-2xl">
                            <CardBody className="space-y-6 text-center sm:py-10">
                                <span
                                    aria-hidden="true"
                                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                                >
                                    <CheckIcon className="h-8 w-8" />
                                </span>
                                <div className="space-y-2">
                                    <h2 className="text-h4 text-headline">Itinerary siap disimpan</h2>
                                    <p className="text-paragraph">
                                        Perjalanan "{data.title}" ke {cityName} selama {tripDuration} hari sudah tersusun.
                                    </p>
                                </div>

                                <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-control border border-secondary p-5 text-left text-sm">
                                    <dt className="text-paragraph">Total estimasi biaya</dt>
                                    <dd className="text-right font-semibold tabular-nums text-headline">
                                        Rp {(completeBudget.grand_total?.min || 0).toLocaleString('id-ID')}
                                    </dd>
                                    <dt className="text-paragraph">Total destinasi</dt>
                                    <dd className="text-right font-semibold tabular-nums text-headline">
                                        {totalDestinations} tempat
                                    </dd>
                                    <dt className="text-paragraph">Transportasi</dt>
                                    <dd className="text-right font-semibold text-headline">
                                        {data.transportation_preference === 'MOTOR' ? 'Motor' : 'Mobil'}
                                    </dd>
                                    <dt className="text-paragraph">Jumlah peserta</dt>
                                    <dd className="text-right font-semibold tabular-nums text-headline">
                                        {data.total_pax_count} orang
                                    </dd>
                                </dl>
                            </CardBody>
                        </Card>

                        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <Button variant="secondary" onClick={handlePrevStep}>
                                <ArrowLeftIcon className="h-5 w-5" />
                                Kembali
                            </Button>
                            <Button
                                size="lg"
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="w-full sm:w-auto"
                            >
                                {isSubmitting ? (
                                    <>
                                        <LoadingCompass className="h-5 w-5 animate-spin" />
                                        Menyimpan...
                                    </>
                                ) : (
                                    <>
                                        <CheckIcon className="h-5 w-5" />
                                        Simpan dan selesai
                                    </>
                                )}
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
