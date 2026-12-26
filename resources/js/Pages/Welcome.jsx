import { Head, Link } from '@inertiajs/react';
import { useRef } from 'react';
import Chatbot from '@/Components/Chatbot';
import { ThemeToggle } from '@/Components/UI/ThemeToggle';
import Wordmark from '@/Components/Wordmark';
import useWelcomeMotion from '@/Hooks/useWelcomeMotion';

// Contoh rencana. Harga adalah tiket masuk lokal hari kerja dari data Serute
// (Kawah Tangkuban Perahu, Farmhouse Lembang, Floating Market Lembang).
// Jam adalah contoh susunan, bukan hasil hitungan.
const sampleStops = [
    { time: '08.00', name: 'Kawah Tangkuban Perahu', meta: '2 jam', price: 30000 },
    { time: '10.45', name: 'Farmhouse Lembang', meta: '1,5 jam', price: 25000 },
    { time: '13.00', name: 'Floating Market Lembang', meta: '2 jam', price: 20000 },
];
const sampleTotal = sampleStops.reduce((sum, stop) => sum + stop.price, 0);

const steps = [
    {
        title: 'Isi pilihan Anda',
        body: 'Jumlah hari dan orang, budget, minat, dan kendaraan. Hanya itu yang perlu diketahui Serute.',
    },
    {
        title: 'Periksa susunannya',
        body: 'Tempat yang berdekatan dikelompokkan per hari. Geser urutannya, ganti tempat, atau hapus yang tidak Anda mau.',
    },
    {
        title: 'Simpan rencananya',
        body: 'Rencana tersimpan di akun Anda dan bisa dibuka lagi kapan saja, lengkap dengan total biayanya.',
    },
];

const inPlan = [
    ['Urutan per zona', 'Tempat yang berdekatan jatuh di hari yang sama, supaya waktu Anda tidak habis di jalan.'],
    ['Tiket per jenis', 'Hari kerja atau akhir pekan, parkir, dan tambahan lain dipilih satu per satu dengan jumlahnya.'],
    ['Ongkos jalan', 'Biaya motor atau mobil dihitung dari jarak antar tempat dalam rencana.'],
    ['Penginapan', 'Tambahkan tempat menginap dan tanggalnya, biaya per malam ikut masuk ke total.'],
    ['Total yang terbuka', 'Tiket, transport, dan penginapan tampil terpisah, jadi mudah dicari mana yang perlu dihemat.'],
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
    'transition-colors duration-200 hover:bg-button/90 active:bg-button/80';
const textLink =
    'inline-flex h-12 items-center text-base font-semibold text-headline underline decoration-headline/30 underline-offset-4 ' +
    'transition-colors duration-200 hover:decoration-headline';

export default function Welcome({ auth, zones = [] }) {
    const scope = useRef(null);
    useWelcomeMotion(scope);

    const destinationCount = zones.reduce((sum, zone) => sum + zone.destinations.length, 0);
    const startHref = auth.user ? route('itineraries.create') : route('register');

    return (
        <>
            <Head title="Serute: rencana liburan Bandung, lengkap dengan biaya" />

            <div ref={scope} className="min-h-screen overflow-x-clip bg-background text-paragraph">
                <header className="border-b border-secondary">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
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
                    {/* Hero */}
                    <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16 lg:px-8 lg:pb-28">
                        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-8">
                            <div className="lg:col-span-6 lg:pt-8">
                                <h1 data-intro="heading" className="font-display text-hero text-headline">
                                    Dua hari di Bandung, sudah tersusun rapi.
                                </h1>
                                <p data-intro="copy" className="mt-6 max-w-[34rem] text-lg leading-relaxed">
                                    Pilih jumlah hari, budget, dan minat Anda. Serute menyusun urutan tempat dan menghitung tiket serta
                                    ongkos jalannya. Hasilnya bisa Anda ubah sampai pas.
                                </p>
                                <div data-intro="copy" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
                                    <Link href={startHref} className={primaryLink}>
                                        {auth.user ? 'Susun rencana baru' : 'Susun rencana saya'}
                                    </Link>
                                    <a href="#cara-kerja" className={textLink}>
                                        Lihat cara kerjanya
                                    </a>
                                </div>
                                <p data-intro="copy" className="mt-6 text-sm">
                                    Saat ini mencakup {destinationCount || 26} tempat di Bandung dan sekitarnya.
                                </p>
                            </div>

                            <div className="relative lg:col-span-6 lg:pb-16">
                                <figure
                                    data-intro="photo"
                                    className="overflow-hidden rounded-photo bg-secondary lg:ml-auto lg:w-[78%]"
                                >
                                    <img
                                        src="/images/hero/kawah-putih-1024.jpg"
                                        srcSet="/images/hero/kawah-putih-640.jpg 640w, /images/hero/kawah-putih-1024.jpg 1024w"
                                        sizes="(min-width: 1024px) 40vw, 100vw"
                                        width="1024"
                                        height="1024"
                                        alt="Danau kawah berwarna toska di Kawah Putih, Ciwidey, dengan kabut di tebing dan jembatan kayu di tepinya"
                                        className="aspect-[4/5] h-auto w-full object-cover"
                                        fetchPriority="high"
                                    />
                                </figure>

                                <article
                                    data-intro="sheet"
                                    aria-labelledby="contoh-rencana"
                                    className="relative z-10 -mt-24 w-[92%] rounded-card border border-secondary bg-main p-5 shadow-float sm:p-6 lg:absolute lg:-left-2 lg:bottom-0 lg:mt-0 lg:w-[62%] xl:-left-8"
                                >
                                    <div className="flex items-baseline justify-between gap-4">
                                        <h2 id="contoh-rencana" className="font-display text-lg font-semibold text-headline">
                                            Hari 1, Lembang
                                        </h2>
                                        <span className="text-sm">Contoh rencana</span>
                                    </div>

                                    <ol className="relative mt-5 space-y-5">
                                        <span
                                            data-intro="routeline"
                                            aria-hidden="true"
                                            className="absolute bottom-2 left-[3.35rem] top-2 w-px border-l border-dashed border-paragraph/50"
                                        />
                                        {sampleStops.map((stop) => (
                                            <li key={stop.name} data-intro="row" className="relative flex items-start gap-3">
                                                <span className="num w-10 shrink-0 pt-px text-sm font-semibold text-headline">{stop.time}</span>
                                                <span
                                                    aria-hidden="true"
                                                    className="relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-button bg-main"
                                                />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-[0.95rem] font-semibold leading-snug text-headline">{stop.name}</span>
                                                    <span className="block text-sm">{stop.meta}</span>
                                                </span>
                                                <span className="num shrink-0 text-sm font-medium text-headline">{rupiah(stop.price)}</span>
                                            </li>
                                        ))}
                                    </ol>

                                    <dl className="mt-6 flex items-baseline justify-between border-t border-secondary pt-4">
                                        <dt className="text-sm font-medium text-headline">Tiket masuk, 1 orang</dt>
                                        <dd className="num rounded-photo bg-accent px-2 py-0.5 text-base font-semibold text-slate-900">
                                            {rupiah(sampleTotal)}
                                        </dd>
                                    </dl>
                                    <p className="mt-3 text-xs leading-relaxed">
                                        Tiket lokal hari kerja. Ongkos jalan dan penginapan dihitung di rencana Anda.
                                    </p>
                                </article>
                            </div>
                        </div>
                    </section>

                    {/* Cara kerja: memang urutan, jadi bernomor */}
                    <section id="cara-kerja" className="scroll-mt-4 border-t border-secondary bg-main">
                        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                            <h2 className="max-w-xl font-display text-h1 text-headline">Dari pilihan Anda ke jadwal per jam</h2>

                            <ol data-steps className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
                                <span
                                    aria-hidden="true"
                                    data-steps-line
                                    className="absolute left-[0.9rem] top-2 h-[calc(100%-1rem)] w-0.5 origin-top bg-button md:hidden"
                                />
                                <span
                                    aria-hidden="true"
                                    data-steps-line
                                    className="absolute left-0 top-[0.9rem] hidden h-0.5 w-full origin-left bg-button md:block"
                                />
                                {steps.map((step, index) => (
                                    <li key={step.title} className="relative pl-12 md:pl-0 md:pt-12">
                                        <span className="num absolute left-0 top-0 flex h-[1.9rem] w-[1.9rem] items-center justify-center rounded-full bg-button text-sm font-semibold text-button-text">
                                            {index + 1}
                                        </span>
                                        <h3 className="font-display text-h3 text-headline">{step.title}</h3>
                                        <p className="mt-3 max-w-sm leading-relaxed">{step.body}</p>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </section>

                    {/* Isi rencana */}
                    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
                            <div className="lg:col-span-7">
                                <h2 className="max-w-xl font-display text-h1 text-headline">Yang ada di setiap rencana</h2>
                                <dl className="mt-10 divide-y divide-secondary border-y border-secondary">
                                    {inPlan.map(([term, text]) => (
                                        <div key={term} className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:gap-8">
                                            <dt className="font-display text-lg font-semibold text-headline">{term}</dt>
                                            <dd className="leading-relaxed">{text}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                            <figure className="lg:col-span-5">
                                <img
                                    src="/images/hero/kebun-teh-800.jpg"
                                    width="800"
                                    height="800"
                                    loading="lazy"
                                    alt="Hamparan kebun teh bergelombang di Rancabali, Ciwidey, dengan deretan pohon di punggung bukit"
                                    className="aspect-[4/5] w-full rounded-photo bg-secondary object-cover"
                                />
                                <figcaption className="mt-3 text-sm">Kebun teh Rancabali, Ciwidey.</figcaption>
                            </figure>
                        </div>
                    </section>

                    {/* Indeks tempat: data asli */}
                    {zones.length > 0 && (
                        <section id="tempat" className="scroll-mt-4 border-t border-secondary bg-main">
                            <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                                <h2 className="max-w-2xl font-display text-h1 text-headline">
                                    {destinationCount} tempat di {zones.length} zona untuk dipilih
                                </h2>
                                <p className="mt-4 max-w-xl leading-relaxed">
                                    Lama kunjungan tiap tempat sudah tercatat, jadi jadwal per hari bisa dihitung dari sana.
                                </p>

                                <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                                    {zones.map((zone) => (
                                        <section key={zone.id} aria-labelledby={`zona-${zone.id}`}>
                                            <h3 id={`zona-${zone.id}`} className="border-b border-headline/60 pb-2 font-display text-lg font-semibold text-headline">
                                                {zone.name}
                                            </h3>
                                            <ul className="divide-y divide-secondary">
                                                {zone.destinations.map((place) => (
                                                    <li key={place.id} className="flex items-baseline justify-between gap-4 py-2.5">
                                                        <span className="text-headline">{place.name}</span>
                                                        <span className="num shrink-0 text-sm">{duration(place.avg_visit_duration_minutes)}</span>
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
                    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                        <h2 className="max-w-3xl font-display text-h1 text-headline sm:text-[2.75rem] sm:leading-[1.05]">
                            Akhir pekan berikutnya, sudah tahu mau ke mana dan berapa biayanya.
                        </h2>
                        <div className="mt-8">
                            <Link href={startHref} className={primaryLink}>
                                {auth.user ? 'Susun rencana baru' : 'Buat rencana pertama saya'}
                            </Link>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-secondary">
                    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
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
