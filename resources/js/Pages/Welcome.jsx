import { Head, Link } from '@inertiajs/react';
import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import Chatbot from '@/Components/Chatbot';
import { ThemeToggle } from '@/Components/UI/ThemeToggle';
import Wordmark from '@/Components/Wordmark';
import useWelcomeMotion from '@/Hooks/useWelcomeMotion';

// Leaflet cukup berat dan hanya dipakai di sini, jadi dimuat terpisah.
const PlacesMap = lazy(() => import('@/Components/Welcome/PlacesMap'));

// Warna zona di peta. Nama zona dari database; zona baru memakai abu-abu.
const zoneColorByName = {
    Lembang: '#16875a',
    Ciwidey: '#1a5ba7',
    Dago: '#d97706',
    'Pusat Kota Bandung': '#b42318',
    'Bandung Utara': '#7c4dbd',
    Cihampelas: '#0e8fa0',
    Rancaupas: '#6b7280',
};
const fallbackColor = '#6b7280';

// Contoh jadwal. Harga adalah tiket masuk lokal hari kerja dari data Serute.
// Jam adalah contoh susunan, bukan hasil hitungan.
const sampleDay = [
    { time: '08.00', name: 'Kawah Tangkuban Perahu', zone: 'Lembang', length: '2 jam', price: 30000 },
    { time: '10.45', name: 'Farmhouse Lembang', zone: 'Lembang', length: '1,5 jam', price: 25000 },
    { time: '13.00', name: 'Floating Market Lembang', zone: 'Lembang', length: '2 jam', price: 20000 },
];
const sampleTotal = sampleDay.reduce((sum, row) => sum + row.price, 0);

const youChoose = [
    'Jumlah hari dan tanggalnya',
    'Jumlah orang',
    'Budget per hari, kalau ada batasnya',
    'Minat dan kecepatan jalan: santai, normal, atau padat',
    'Motor atau mobil',
];
const weCompute = [
    'Tempat yang berdekatan dikelompokkan ke hari yang sama',
    'Tiket masuk per jenis, dikali jumlah orang',
    'Ongkos jalan dari jarak antar tempat',
    'Total biaya, dipecah menjadi tiket, transport, dan penginapan',
    'Susunan yang tetap bisa Anda geser, ganti, atau hapus',
];

const rupiah = (n) => 'Rp ' + new Intl.NumberFormat('id-ID').format(n);
const duration = (minutes) => {
    if (!minutes) return '';
    if (minutes < 60) return `${minutes} menit`;
    const hours = minutes / 60;
    return `${Number.isInteger(hours) ? hours : String(hours).replace('.', ',')} jam`;
};

const primaryLink =
    'inline-flex h-12 items-center justify-center rounded-control bg-button px-6 text-base font-semibold text-button-text ' +
    'transition-colors duration-150 hover:bg-button/90 active:bg-button/80';
const textLink =
    'inline-flex h-12 items-center text-base font-semibold text-headline underline decoration-headline/30 underline-offset-4 ' +
    'transition-colors duration-150 hover:decoration-headline';

export default function Welcome({ auth, zones = [] }) {
    const scope = useRef(null);
    useWelcomeMotion(scope);
    const [activeZone, setActiveZone] = useState(null);

    const zoneColors = useMemo(
        () => Object.fromEntries(zones.map((z) => [z.id, zoneColorByName[z.name] ?? fallbackColor])),
        [zones],
    );
    const allPlaces = useMemo(
        () =>
            zones.flatMap((zone) =>
                zone.destinations
                    .filter((d) => d.latitude != null && d.longitude != null)
                    .map((d) => ({ ...d, zone_id: zone.id, zone_name: zone.name })),
            ),
        [zones],
    );
    const shownPlaces = activeZone ? allPlaces.filter((p) => p.zone_id === activeZone) : allPlaces;
    const destinationCount = zones.reduce((sum, zone) => sum + zone.destinations.length, 0);
    const startHref = auth.user ? route('itineraries.create') : route('register');

    return (
        <>
            <Head title="Serute: rencana liburan Bandung, lengkap dengan biaya" />

            <div ref={scope} className="min-h-screen overflow-x-clip bg-background text-paragraph">
                <header className="border-b border-secondary bg-main">
                    <div className="flex h-16 items-center justify-between px-4 sm:px-8">
                        <Wordmark />
                        <nav className="flex items-center gap-2 sm:gap-4" aria-label="Utama">
                            <ThemeToggle size="md" />
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex h-10 items-center rounded-control bg-button px-4 text-sm font-semibold text-button-text transition-colors hover:bg-button/90"
                                >
                                    Buka dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="inline-flex h-10 items-center rounded-control px-3 text-sm font-semibold text-headline transition-colors hover:text-button"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="inline-flex h-10 items-center rounded-control bg-button px-4 text-sm font-semibold text-button-text transition-colors hover:bg-button/90"
                                    >
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main>
                    {/* Hero: panel di kiri, peta semua tempat di kanan */}
                    <section className="grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[minmax(23rem,31rem)_1fr]">
                        <div className="flex flex-col justify-between gap-12 border-b border-secondary bg-main px-4 py-10 sm:px-8 lg:border-b-0 lg:border-r lg:py-12">
                            <div>
                                <h1 data-intro="heading" className="font-display text-hero font-semibold text-headline">
                                    Dua hari di Bandung, sudah tersusun rapi.
                                </h1>
                                <p data-intro="copy" className="mt-6 max-w-md text-lg leading-relaxed">
                                    Pilih jumlah hari, budget, dan minat Anda. Serute menyusun urutan tempat dan menghitung tiket serta
                                    ongkos jalannya. Hasilnya bisa Anda ubah sampai pas.
                                </p>
                                <div data-intro="copy" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-1">
                                    <Link href={startHref} className={primaryLink}>
                                        {auth.user ? 'Susun rencana baru' : 'Susun rencana saya'}
                                    </Link>
                                    <a href="#papan-jadwal" className={textLink}>
                                        Lihat contoh jadwal
                                    </a>
                                </div>
                            </div>

                            <div data-intro="copy">
                                <p className="font-display text-lg font-semibold text-headline">
                                    {destinationCount || 26} tempat di peta
                                </p>
                                <ul className="mt-3 divide-y divide-secondary border-y border-secondary" aria-label="Saring peta menurut zona">
                                    {zones.map((zone) => {
                                        const selected = activeZone === zone.id;
                                        return (
                                            <li key={zone.id}>
                                                <button
                                                    type="button"
                                                    aria-pressed={selected}
                                                    onClick={() => setActiveZone(selected ? null : zone.id)}
                                                    className={`flex w-full items-center gap-3 px-1 py-2 text-left text-sm transition-colors hover:bg-secondary/50 ${
                                                        selected ? 'bg-secondary/60 font-semibold text-headline' : ''
                                                    }`}
                                                >
                                                    <span
                                                        aria-hidden="true"
                                                        className="h-3 w-3 shrink-0 rounded-[2px]"
                                                        style={{ backgroundColor: zoneColors[zone.id] }}
                                                    />
                                                    <span className="flex-1">{zone.name}</span>
                                                    <span className="num">{zone.destinations.length}</span>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                                <p className="mt-2 text-xs">Klik zona untuk menyaring peta, klik lagi untuk menampilkan semuanya.</p>
                            </div>
                        </div>

                        <div
                            className="relative min-h-[26rem] bg-secondary/40 lg:min-h-0"
                            role="region"
                            aria-label={`Peta ${shownPlaces.length} tempat`}
                        >
                            <Suspense fallback={<p className="p-6 text-sm">Memuat peta…</p>}>
                                {allPlaces.length > 0 && <PlacesMap places={shownPlaces} zoneColors={zoneColors} />}
                            </Suspense>
                        </div>
                    </section>

                    {/* Papan jadwal contoh */}
                    <section id="papan-jadwal" data-board className="scroll-mt-4 bg-[#0b1219] text-[#e9eef3]">
                        <div className="mx-auto max-w-[90rem] px-4 py-16 sm:px-8 lg:py-24">
                            <div className="flex flex-wrap items-end justify-between gap-4">
                                <h2 className="font-display text-h1 font-semibold text-white sm:text-[2.75rem]">
                                    Satu hari di Lembang, jam demi jam
                                </h2>
                                <p className="text-sm text-[#98a7b5]">Contoh jadwal</p>
                            </div>

                            <table className="mt-10 w-full border-collapse text-left">
                                <caption className="sr-only">Contoh jadwal satu hari di Lembang beserta harga tiket</caption>
                                <thead>
                                    <tr className="text-sm text-[#98a7b5]">
                                        <th scope="col" className="w-24 pb-3 font-medium sm:w-36">Jam</th>
                                        <th scope="col" className="pb-3 font-medium">Tempat</th>
                                        <th scope="col" className="hidden pb-3 font-medium md:table-cell">Zona</th>
                                        <th scope="col" className="hidden pb-3 font-medium md:table-cell">Lama</th>
                                        <th scope="col" className="pb-3 text-right font-medium">Tiket</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sampleDay.map((row) => (
                                        <tr key={row.name} data-board-row className="border-t border-white/15">
                                            <td className="num py-5 align-top font-display text-3xl font-semibold text-accent sm:text-5xl">{row.time}</td>
                                            <td className="py-5 align-top">
                                                <span className="block font-display text-xl font-semibold text-white sm:text-3xl">{row.name}</span>
                                                <span className="mt-1 block text-sm text-[#98a7b5] md:hidden">
                                                    {row.zone}, {row.length}
                                                </span>
                                            </td>
                                            <td className="hidden py-5 align-top md:table-cell">{row.zone}</td>
                                            <td className="num hidden py-5 align-top md:table-cell">{row.length}</td>
                                            <td className="num py-5 text-right align-top text-lg text-white sm:text-2xl">{rupiah(row.price)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr className="border-t-2 border-accent">
                                        <th scope="row" colSpan={2} className="py-5 text-left align-baseline font-display text-lg font-semibold text-white sm:text-2xl">
                                            Tiket masuk, 1 orang
                                        </th>
                                        <td colSpan={3} className="num py-5 text-right align-baseline font-display text-3xl font-semibold text-accent sm:text-5xl">
                                            {rupiah(sampleTotal)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                            <p className="mt-2 max-w-xl text-sm text-[#98a7b5]">
                                Tiket lokal hari kerja. Ongkos jalan dan penginapan dihitung di rencana Anda, sesuai tanggal dan kendaraan yang dipilih.
                            </p>
                        </div>
                    </section>

                    {/* Pembagian kerja */}
                    <section className="mx-auto max-w-[90rem] px-4 py-16 sm:px-8 lg:py-24">
                        <h2 className="max-w-2xl font-display text-h1 font-semibold text-headline sm:text-[2.75rem]">
                            Anda memilih, Serute menghitung
                        </h2>
                        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-0">
                            <div className="md:border-r md:border-secondary md:pr-10">
                                <h3 className="border-b-2 border-headline pb-2 font-display text-xl font-semibold text-headline">
                                    Anda tentukan
                                </h3>
                                <ul className="divide-y divide-secondary">
                                    {youChoose.map((item) => (
                                        <li key={item} className="py-3.5 text-headline">{item}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="md:pl-10">
                                <h3 className="border-b-2 border-button pb-2 font-display text-xl font-semibold text-button">
                                    Serute hitung dan susun
                                </h3>
                                <ul className="divide-y divide-secondary">
                                    {weCompute.map((item) => (
                                        <li key={item} className="py-3.5 text-headline">{item}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </section>

                    {/* Indeks tempat */}
                    {zones.length > 0 && (
                        <section id="tempat" className="scroll-mt-4 border-t border-secondary bg-main">
                            <div className="mx-auto max-w-[90rem] px-4 py-16 sm:px-8 lg:py-24">
                                <h2 className="max-w-2xl font-display text-h1 font-semibold text-headline sm:text-[2.75rem]">
                                    Semua tempat yang bisa dipilih
                                </h2>
                                <p className="mt-3 max-w-xl text-sm">
                                    Lama kunjungan dan tiket masuk termurah tiap tempat. Tanda – berarti harga tiketnya belum tercatat.
                                </p>

                                <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                                    {zones.map((zone) => (
                                        <section key={zone.id} aria-labelledby={`zona-${zone.id}`}>
                                            <h3
                                                id={`zona-${zone.id}`}
                                                className="flex items-center gap-2.5 border-b-2 pb-2 font-display text-lg font-semibold text-headline"
                                                style={{ borderColor: zoneColors[zone.id] }}
                                            >
                                                <span aria-hidden="true" className="h-3 w-3 rounded-[2px]" style={{ backgroundColor: zoneColors[zone.id] }} />
                                                {zone.name}
                                            </h3>
                                            <ul className="divide-y divide-secondary">
                                                {zone.destinations.map((place) => (
                                                    <li key={place.id} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-2.5">
                                                        <span className="text-headline">{place.name}</span>
                                                        <span className="num text-right text-sm">
                                                            {duration(place.avg_visit_duration_minutes)}
                                                        </span>
                                                        <span className="num col-span-2 text-sm">
                                                            {place.min_ticket != null ? rupiah(place.min_ticket) : '–'}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </section>
                                    ))}
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Penutup */}
                    <section className="border-t border-secondary">
                        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-8 px-4 py-16 sm:px-8 lg:py-20">
                            <h2 className="max-w-3xl font-display text-h1 font-semibold text-headline sm:text-[2.75rem]">
                                Akhir pekan berikutnya, sudah tahu mau ke mana dan berapa biayanya.
                            </h2>
                            <Link href={startHref} className={primaryLink}>
                                {auth.user ? 'Susun rencana baru' : 'Buat rencana pertama saya'}
                            </Link>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-secondary bg-main">
                    <div className="mx-auto flex max-w-[90rem] flex-col gap-6 px-4 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
                        <div>
                            <Wordmark />
                            <p className="mt-3 max-w-md text-sm">
                                Data tempat dan harga tiket saat ini baru mencakup Bandung dan sekitarnya. Harga bisa berubah, cek lagi sebelum berangkat.
                            </p>
                        </div>
                        {!auth.user && (
                            <nav aria-label="Akun" className="flex gap-6 text-sm font-semibold text-headline">
                                <Link href={route('login')} className="hover:text-button">Masuk</Link>
                                <Link href={route('register')} className="hover:text-button">Daftar</Link>
                            </nav>
                        )}
                    </div>
                </footer>

                <Chatbot />
            </div>
        </>
    );
}
