import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

const primaryLink =
    'inline-flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-control bg-button px-6 text-base font-semibold text-button-text transition-colors duration-150 hover:bg-button/90 active:bg-button/80';

const day = (value) => new Date(value);
const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
};
const dayCount = (a, b) => Math.round((day(b) - day(a)) / 86400000) + 1;
const longDate = (value) =>
    day(value).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = (value) => day(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

function countdown(start) {
    const diff = Math.round((day(start) - startOfToday()) / 86400000);
    if (diff > 1) return `${diff} hari lagi`;
    if (diff === 1) return 'Besok';
    if (diff === 0) return 'Hari ini';
    return null;
}

function greeting() {
    const hour = new Date().getHours();
    if (hour < 11) return 'Selamat pagi';
    if (hour < 15) return 'Selamat siang';
    if (hour < 18) return 'Selamat sore';
    return 'Selamat malam';
}

/**
 * Dashboard: perjalanan terdekat di atas, semua rencana sebagai daftar.
 * Data dari /api/itineraries.
 */
export default function Dashboard() {
    const { auth } = usePage().props;
    const user = auth.user;
    const [itineraries, setItineraries] = useState([]);
    const [status, setStatus] = useState('loading'); // loading | ready | failed

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const response = await fetch('/api/itineraries', {
                    headers: {
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                    },
                    credentials: 'same-origin',
                });
                if (!response.ok) throw new Error(String(response.status));
                const result = await response.json();
                if (!cancelled) {
                    setItineraries(result.data || []);
                    setStatus('ready');
                }
            } catch {
                if (!cancelled) setStatus('failed');
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    // Perjalanan terdekat yang belum lewat; jika tidak ada, rencana terbaru.
    const { next, rest } = useMemo(() => {
        const today = startOfToday();
        const sorted = [...itineraries].sort((a, b) => day(a.start_date) - day(b.start_date));
        const upcoming = sorted.find((i) => day(i.end_date) >= today);
        const featured = upcoming ?? [...sorted].reverse()[0] ?? null;
        return { next: featured, rest: sorted.filter((i) => i !== featured).reverse() };
    }, [itineraries]);

    const verified = !!user?.email_verified_at;
    const firstName = user?.name?.split(' ')[0] || 'Traveler';

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <h1 className="font-display text-h1 font-semibold text-headline sm:text-[2.75rem]">
                        {greeting()}, {firstName}
                    </h1>
                    <Link href={route('itineraries.create')} className={primaryLink}>
                        Susun rencana baru
                    </Link>
                </div>

                {!verified && (
                    <p className="mt-6 border-l-4 border-accent bg-accent/15 px-4 py-3 text-sm text-headline">
                        Email Anda belum diverifikasi. Buka tautan di email pendaftaran untuk mengaktifkan semua fitur.
                    </p>
                )}

                {status === 'loading' && (
                    <div className="mt-12 space-y-3" aria-busy="true" aria-label="Memuat rencana">
                        <div className="h-28 rounded-card bg-secondary/60 motion-safe:animate-pulse" />
                        <div className="h-12 rounded-card bg-secondary/40 motion-safe:animate-pulse" />
                        <div className="h-12 rounded-card bg-secondary/40 motion-safe:animate-pulse" />
                    </div>
                )}

                {status === 'failed' && (
                    <div className="mt-12 border-y border-secondary py-8" role="alert">
                        <p className="font-display text-xl font-semibold text-headline">Rencana belum bisa dimuat</p>
                        <p className="mt-1 text-paragraph">Periksa koneksi Anda, lalu muat ulang halaman ini.</p>
                    </div>
                )}

                {status === 'ready' && !next && (
                    <div className="mt-12 border-y border-secondary py-12">
                        <p className="font-display text-2xl font-semibold text-headline">Belum ada rencana</p>
                        <p className="mt-2 max-w-md text-paragraph">
                            Pilih jumlah hari, budget, dan minat. Serute menyusun jadwalnya dan menghitung biayanya.
                        </p>
                        <Link href={route('itineraries.create')} className={`${primaryLink} mt-6`}>
                            Susun rencana pertama
                        </Link>
                    </div>
                )}

                {status === 'ready' && next && (
                    <>
                        <section className="mt-12" aria-labelledby="next-heading">
                            <h2 id="next-heading" className="text-sm font-medium text-paragraph">
                                {countdown(next.start_date) ? 'Perjalanan berikutnya' : 'Rencana terbaru'}
                            </h2>
                            <Link
                                href={route('itineraries.show', next.id)}
                                className="group mt-3 block rounded-card bg-[#0b1219] px-5 py-6 text-[#e9eef3] transition-colors hover:bg-[#0f1a24] sm:px-8 sm:py-8"
                            >
                                <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                                    <div className="min-w-0">
                                        <p className="num font-display text-3xl font-semibold text-accent sm:text-5xl">
                                            {countdown(next.start_date) ?? shortDate(next.start_date)}
                                        </p>
                                        <p className="mt-3 truncate font-display text-xl font-semibold text-white sm:text-3xl">
                                            {next.title}
                                        </p>
                                    </div>
                                    <p className="text-sm text-[#98a7b5] sm:text-right">
                                        <span className="block">{longDate(next.start_date)}</span>
                                        <span className="num block">
                                            {dayCount(next.start_date, next.end_date)} hari, {next.city?.name || 'Bandung'}
                                        </span>
                                    </p>
                                </div>
                                <p className="mt-6 text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 group-hover:decoration-white">
                                    Buka rencana
                                </p>
                            </Link>
                        </section>

                        {rest.length > 0 && (
                            <section className="mt-12" aria-labelledby="all-heading">
                                <div className="flex items-baseline justify-between gap-4 border-b-2 border-headline pb-2">
                                    <h2 id="all-heading" className="font-display text-lg font-semibold text-headline">
                                        Rencana lainnya
                                    </h2>
                                    <Link href={route('itineraries.index')} className="text-sm font-semibold text-button hover:underline">
                                        Lihat semua
                                    </Link>
                                </div>
                                <ul className="divide-y divide-secondary">
                                    {rest.slice(0, 6).map((itinerary) => (
                                        <li key={itinerary.id}>
                                            <Link
                                                href={route('itineraries.show', itinerary.id)}
                                                className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-0.5 py-4 transition-colors hover:bg-secondary/40 sm:grid-cols-[9rem_1fr_auto] sm:px-2"
                                            >
                                                <span className="num col-span-2 text-sm text-paragraph sm:col-span-1">
                                                    {shortDate(itinerary.start_date)}
                                                </span>
                                                <span className="truncate font-semibold text-headline">{itinerary.title}</span>
                                                <span className="num text-sm text-paragraph">
                                                    {dayCount(itinerary.start_date, itinerary.end_date)} hari
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
