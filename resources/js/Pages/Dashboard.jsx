import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import EmptyStateIllustration from '@/Components/Illustrations/EmptyStateIllustration';
import Card, { CardBody, CardFooter, CardHeader } from '@/Components/UI/Card';
import {
    ArrowRightIcon,
    BriefcaseIcon,
    CalendarDaysIcon,
    MapIcon,
    MapPinIcon,
    PlusIcon,
    UserCircleIcon,
} from '@heroicons/react/24/outline';

// Tautan yang tampil seperti tombol (sama dengan Welcome). Komponen Button hanya merender <button>.
const linkButton =
    'inline-flex h-10 items-center justify-center gap-2 rounded-control bg-button px-4 text-sm font-semibold text-button-text transition-colors duration-200 hover:bg-button/90 active:bg-button/80';
const linkButtonLg =
    'inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control bg-button px-6 text-base font-semibold text-button-text transition-colors duration-200 hover:bg-button/90 active:bg-button/80';
const linkGhost =
    'inline-flex h-10 items-center gap-1.5 rounded-control px-3 text-sm font-semibold text-button transition-colors hover:bg-secondary/60 hover:text-headline';

const zones = [
    { name: 'Lembang', desc: 'Alam dan kebun' },
    { name: 'Ciwidey', desc: 'Kawah dan danau' },
    { name: 'Dago', desc: 'Kuliner dan kafe' },
    { name: 'Kota', desc: 'Belanja dan sejarah' },
];

const tips = [
    { title: 'Pilih hari weekday', desc: 'Harga tiket dan penginapan biasanya lebih murah di hari kerja.' },
    { title: 'Kelompokkan per zona', desc: 'Kunjungi destinasi di zona yang sama untuk hemat transportasi.' },
    { title: 'Beli tiket online', desc: 'Beberapa tempat wisata menawarkan diskon untuk pembelian online.' },
];

/**
 * Dashboard pengguna: ringkasan perjalanan, aksi cepat, dan status akun.
 * Data diambil dari /api/itineraries seperti sebelumnya.
 */
export default function Dashboard() {
    const { auth } = usePage().props;
    const user = auth.user;
    const [stats, setStats] = useState({ total_itineraries: 0, total_destinations: 0, upcoming_trips: 0 });
    const [recentItineraries, setRecentItineraries] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await fetch('/api/itineraries', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                },
                credentials: 'same-origin',
            });

            if (response.ok) {
                const result = await response.json();
                const itineraries = result.data || [];

                setRecentItineraries(itineraries.slice(0, 3));

                // Calculate stats
                const upcoming = itineraries.filter(i => new Date(i.start_date) > new Date()).length;
                const totalDestinations = itineraries.reduce((sum, i) => sum + (i.itinerary_items?.length || 0), 0);

                setStats({
                    total_itineraries: itineraries.length,
                    total_destinations: totalDestinations,
                    upcoming_trips: upcoming,
                });
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
        });
    };

    const getDaysDiff = (start, end) => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        return Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    };

    // Greeting based on time of day
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Selamat Pagi';
        if (hour < 17) return 'Selamat Siang';
        return 'Selamat Malam';
    };

    const statItems = [
        { label: 'Rencana', value: stats.total_itineraries, icon: BriefcaseIcon },
        { label: 'Akan datang', value: stats.upcoming_trips, icon: CalendarDaysIcon },
        { label: 'Destinasi', value: stats.total_destinations, icon: MapPinIcon },
    ];

    const quickActions = [
        { href: route('itineraries.create'), icon: PlusIcon, label: 'Buat baru' },
        { href: route('itineraries.index'), icon: BriefcaseIcon, label: 'Lihat semua' },
        { href: '#explore', icon: MapIcon, label: 'Jelajahi' },
        { href: '#tips', icon: CalendarDaysIcon, label: 'Tips hemat' },
    ];

    const verified = !!user?.email_verified_at;

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                {/* Sapaan dan aksi utama */}
                <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-2xl">
                        <p className="text-sm text-paragraph">
                            {getGreeting()}, {user?.name?.split(' ')[0] || 'Traveler'}
                        </p>
                        <h1 className="mt-1 text-h2 text-headline">Mau kemana hari ini?</h1>
                        <p className="mt-2 text-paragraph">
                            Rencanakan perjalanan ke Bandung. Pilih destinasi, atur jadwal,
                            dan dapatkan estimasi biaya secara otomatis.
                        </p>
                    </div>
                    <Link href={route('itineraries.create')} className={linkButtonLg}>
                        <PlusIcon className="h-5 w-5" aria-hidden="true" />
                        Buat rencana baru
                    </Link>
                </section>

                {/* Ringkasan dan status akun */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-3" aria-label="Ringkasan">
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <h2 className="text-h4 text-headline">Ringkasan perjalanan</h2>
                        </CardHeader>
                        <CardBody>
                            <dl className="grid grid-cols-3 gap-4 text-center sm:gap-6">
                                {statItems.map(({ label, value, icon: Icon }) => (
                                    <div key={label} className="flex flex-col items-center rounded-control bg-background px-2 py-4">
                                        <Icon className="mx-auto mb-2 h-5 w-5 text-button" aria-hidden="true" />
                                        <dt className="order-last mt-1 text-sm text-paragraph">{label}</dt>
                                        <dd className="font-display text-h3 tabular-nums text-headline">
                                            {isLoading ? '–' : value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardHeader>
                            <h2 className="text-h4 text-headline">Akun</h2>
                        </CardHeader>
                        <CardBody className="space-y-3">
                            <div className="flex items-center gap-3">
                                <UserCircleIcon className="h-10 w-10 shrink-0 text-paragraph" aria-hidden="true" />
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-headline">{user?.name}</p>
                                    <p className="truncate text-sm text-paragraph">{user?.email}</p>
                                </div>
                            </div>
                            <p className={`text-sm font-medium ${verified ? 'text-green-800 dark:text-green-300' : 'text-highlight'}`}>
                                {verified ? 'Email sudah terverifikasi' : 'Email belum terverifikasi'}
                            </p>
                        </CardBody>
                        <CardFooter>
                            <Link href={route('profile.edit')} className={linkGhost}>
                                Kelola profil
                                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </CardFooter>
                    </Card>
                </section>

                {/* Aksi cepat */}
                <nav aria-label="Aksi cepat" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {quickActions.map(({ href, icon: Icon, label }) => (
                        <Link
                            key={label}
                            href={href}
                            className="group flex min-h-[64px] items-center gap-3 rounded-card border border-secondary bg-main p-4 shadow-sm transition-colors duration-200 hover:border-button"
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-secondary text-button">
                                <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="text-sm font-semibold text-headline">{label}</span>
                        </Link>
                    ))}
                </nav>

                {/* Rencana terbaru */}
                <section aria-labelledby="recent-heading">
                    <div className="mb-4 flex items-center justify-between gap-4">
                        <h2 id="recent-heading" className="text-h4 text-headline">Rencana terbaru</h2>
                        <Link href={route('itineraries.index')} className={linkGhost}>
                            Lihat semua
                            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </div>

                    {isLoading ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3" aria-busy="true">
                            {[1, 2, 3].map((i) => (
                                <Card key={i} className="motion-safe:animate-pulse">
                                    <CardBody className="space-y-3">
                                        <div className="h-4 w-1/3 rounded bg-secondary" />
                                        <div className="h-5 w-3/4 rounded bg-secondary" />
                                        <div className="h-4 w-1/2 rounded bg-secondary" />
                                    </CardBody>
                                </Card>
                            ))}
                        </div>
                    ) : recentItineraries.length === 0 ? (
                        <Card>
                            <CardBody className="flex flex-col items-center text-center">
                                <div className="mb-6 w-56 max-w-full">
                                    <EmptyStateIllustration />
                                </div>
                                <h3 className="text-h4 text-headline">Belum ada rencana</h3>
                                <p className="mb-6 mt-2 text-paragraph">Mulai petualanganmu sekarang.</p>
                                <Link href={route('itineraries.create')} className={linkButton}>
                                    <PlusIcon className="h-5 w-5" aria-hidden="true" />
                                    Buat rencana
                                </Link>
                            </CardBody>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            {recentItineraries.map((itinerary) => (
                                <Link
                                    key={itinerary.id}
                                    href={route('itineraries.show', itinerary.id)}
                                    className="group block rounded-card"
                                >
                                    <Card className="h-full transition-colors duration-200 group-hover:border-button">
                                        <CardBody className="space-y-3">
                                            <span className="inline-flex h-7 items-center rounded-full bg-secondary px-3 text-xs font-medium text-headline">
                                                {itinerary.city?.name || 'Bandung'}
                                            </span>
                                            <h3 className="truncate text-base font-semibold text-headline group-hover:text-button">
                                                {itinerary.title}
                                            </h3>
                                            <p className="flex flex-wrap items-center gap-2 text-sm text-paragraph">
                                                <CalendarDaysIcon className="h-4 w-4" aria-hidden="true" />
                                                <span>{formatDate(itinerary.start_date)}</span>
                                                <span aria-hidden="true">•</span>
                                                <span>{getDaysDiff(itinerary.start_date, itinerary.end_date)} hari</span>
                                            </p>
                                        </CardBody>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>

                {/* Destinasi populer */}
                <section id="explore" aria-labelledby="explore-heading">
                    <h2 id="explore-heading" className="mb-4 text-h4 text-headline">Zona populer di Bandung</h2>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {zones.map((zone) => (
                            <Card key={zone.name}>
                                <CardBody className="py-4">
                                    <h3 className="font-semibold text-headline">{zone.name}</h3>
                                    <p className="mt-1 text-sm text-paragraph">{zone.desc}</p>
                                </CardBody>
                            </Card>
                        ))}
                    </div>
                </section>

                {/* Tips */}
                <section id="tips" aria-labelledby="tips-heading">
                    <Card>
                        <CardHeader>
                            <h2 id="tips-heading" className="text-h4 text-headline">Tips hemat perjalanan</h2>
                        </CardHeader>
                        <CardBody>
                            <ul className="grid gap-4 sm:grid-cols-3">
                                {tips.map((tip) => (
                                    <li key={tip.title} className="rounded-control bg-background p-4">
                                        <h3 className="font-semibold text-headline">{tip.title}</h3>
                                        <p className="mt-1 text-sm text-paragraph">{tip.desc}</p>
                                    </li>
                                ))}
                            </ul>
                        </CardBody>
                    </Card>
                </section>
            </div>
        </AuthenticatedLayout>
    );
}
