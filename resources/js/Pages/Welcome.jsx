import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import Chatbot from '@/Components/Chatbot';
import Card, { CardBody } from '@/Components/UI/Card';
import { ThemeToggle } from '@/Components/UI/ThemeToggle';
import { CompassIcon, MapPinIcon, CalendarIcon, WalletIcon, SparklesIcon, RouteIcon } from '@/Components/Icons/TravelIcons';
import { useRevealOnScroll, useStaggeredReveal } from '@/Hooks/useIntersectionObserver';

// Tautan yang tampil seperti tombol. Komponen Button hanya merender <button>,
// jadi gaya primer dan sekunder disalin di sini (lihat laporan).
const primaryLink =
    'inline-flex h-12 w-full items-center justify-center gap-2 rounded-control bg-button px-6 text-base font-semibold text-button-text ' +
    'transition-colors duration-200 hover:bg-button/90 active:bg-button/80 sm:w-auto';
const secondaryLink =
    'inline-flex h-12 w-full items-center justify-center rounded-control border border-secondary bg-main px-6 text-base font-semibold text-headline ' +
    'transition-colors duration-200 hover:bg-secondary/60 active:bg-secondary sm:w-auto';

const cities = ['Bandung', 'Surabaya', 'Yogyakarta', 'Jakarta', 'Medan', 'Semarang', 'Malang', 'Bali'];

const features = [
    {
        icon: MapPinIcon,
        title: 'Smart Grouping',
        description: 'Destinasi otomatis dikelompokkan berdasarkan zona untuk meminimalkan waktu perjalanan.',
    },
    {
        icon: WalletIcon,
        title: 'Budget Transparan',
        description: 'Estimasi biaya lengkap: tiket masuk, transportasi, hingga rekomendasi kuliner.',
    },
    {
        icon: CalendarIcon,
        title: 'Drag & Drop',
        description: 'Atur ulang itinerary dengan mudah. Sistem otomatis menghitung ulang rute terbaik.',
    },
    {
        icon: RouteIcon,
        title: 'Rute Tercerdas',
        description: 'Algoritma optimasi rute untuk memastikan Anda menghabiskan waktu di tempat wisata, bukan di jalan.',
    },
];

const stats = [
    { value: '50k+', label: 'Pengguna' },
    { value: '100+', label: 'Destinasi' },
    { value: '4.9/5', label: 'Rating' },
];

export default function Welcome({ auth }) {
    const [currentCityIndex, setCurrentCityIndex] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    const heroReveal = useRevealOnScroll({ animation: 'fade-in-up', delay: 100 });
    const featuresReveal = useStaggeredReveal({ staggerDelay: 150, itemCount: features.length });

    useEffect(() => {
        const interval = setInterval(() => {
            setIsAnimating(true);
            setTimeout(() => {
                setCurrentCityIndex((prevIndex) => (prevIndex + 1) % cities.length);
                setIsAnimating(false);
            }, 500);
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <Head title="Serute - Smart Trip Planner Premium" />

            <div className="min-h-screen overflow-x-hidden bg-background font-sans text-paragraph transition-colors duration-300">
                {/* Header */}
                <header className="sticky top-0 z-50 border-b border-secondary bg-main/95 backdrop-blur transition-colors duration-300">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                        <Link href="/" className="flex items-center gap-2 rounded-control">
                            <span className="flex h-9 w-9 items-center justify-center rounded-control bg-button text-button-text">
                                <SparklesIcon className="h-5 w-5" />
                            </span>
                            <span className="font-display text-xl font-bold tracking-tight text-headline">
                                Serute<span className="text-button">.</span>
                            </span>
                        </Link>

                        <nav className="flex items-center gap-3" aria-label="Utama">
                            <ThemeToggle size="md" />

                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex h-10 items-center justify-center rounded-control bg-button px-4 text-sm font-semibold text-button-text transition-colors duration-200 hover:bg-button/90 active:bg-button/80"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="hidden h-10 items-center rounded-control px-3 text-sm font-semibold text-headline transition-colors hover:text-button sm:inline-flex"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="inline-flex h-10 items-center justify-center rounded-control bg-button px-4 text-sm font-semibold text-button-text transition-colors duration-200 hover:bg-button/90 active:bg-button/80"
                                    >
                                        Mulai Sekarang
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero */}
                <main className="pb-16 pt-12 sm:pb-24 sm:pt-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div
                            ref={heroReveal.ref}
                            className={`grid items-center gap-12 lg:grid-cols-12 lg:gap-16 ${heroReveal.className}`}
                            style={heroReveal.style}
                        >
                            <div className="space-y-8 text-center lg:col-span-6 lg:text-left">
                                <span className="inline-flex h-9 items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 text-sm font-medium text-brand-800 dark:border-brand-800 dark:bg-brand-900/30 dark:text-brand-200">
                                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-button" />
                                    #1 Smart Trip Planner di Indonesia
                                </span>

                                <h1 className="text-h1 text-headline">
                                    Jelajahi <br />
                                    <span
                                        className={`inline-block text-button transition-all duration-500 ${isAnimating ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'}`}
                                    >
                                        {cities[currentCityIndex]}
                                    </span>
                                    <br />
                                    Tanpa Pusing.
                                </h1>

                                <p className="mx-auto max-w-xl text-lg leading-relaxed text-paragraph lg:mx-0">
                                    Serute membantu Anda merencanakan liburan impian dengan algoritma cerdas.
                                    Hemat waktu, hemat budget, dan nikmati setiap momen perjalanan.
                                </p>

                                <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row lg:justify-start">
                                    <Link href={route('register')} className={primaryLink}>
                                        <CompassIcon className="h-5 w-5" />
                                        Buat Itinerary Gratis
                                    </Link>
                                    <a href="#features" className={secondaryLink}>
                                        Pelajari Cara Kerja
                                    </a>
                                </div>

                                <div className="flex items-center justify-center gap-8 pt-4 lg:justify-start">
                                    {stats.map((stat, index) => (
                                        <div key={stat.label} className="flex items-center gap-8">
                                            {index > 0 && <div aria-hidden="true" className="h-10 w-px bg-secondary" />}
                                            <div className="text-center lg:text-left">
                                                <p className="text-h4 font-bold tabular-nums text-headline">{stat.value}</p>
                                                <p className="text-sm text-paragraph">{stat.label}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <figure className="overflow-hidden rounded-card border border-secondary bg-main shadow-sm lg:col-span-6">
                                <img
                                    src="/images/destinations/kawah_putih_1770076394037.png"
                                    alt="Kawah Putih di Bandung dengan danau kawah berwarna hijau toska"
                                    width="1280"
                                    height="800"
                                    className="aspect-[4/3] h-auto w-full object-cover lg:aspect-[4/5]"
                                />
                            </figure>
                        </div>
                    </div>
                </main>

                {/* Features */}
                <section id="features" className="scroll-mt-20 pb-20 sm:pb-24">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto mb-14 max-w-3xl text-center">
                            <h2 className="mb-4 text-h2 text-headline">Kenapa Harus Pakai Serute?</h2>
                            <p className="text-lg text-paragraph">
                                Teknologi kami bekerja di belakang layar agar Anda bisa menikmati perjalanan di depan mata.
                            </p>
                        </div>

                        <div ref={featuresReveal.containerRef} className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                            {features.map((feature, index) => {
                                const itemProps = featuresReveal.getItemProps(index);
                                const IconComponent = feature.icon;

                                return (
                                    <div
                                        key={feature.title}
                                        ref={itemProps.ref}
                                        className={itemProps.className}
                                        style={itemProps.style}
                                    >
                                        <Card className="h-full">
                                            <CardBody className="space-y-4">
                                                <span className="flex h-11 w-11 items-center justify-center rounded-control bg-brand-50 text-button dark:bg-brand-900/40">
                                                    <IconComponent className="h-6 w-6" />
                                                </span>
                                                <h3 className="text-h4 text-headline">{feature.title}</h3>
                                                <p className="text-sm leading-relaxed text-paragraph">{feature.description}</p>
                                            </CardBody>
                                        </Card>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="border-t border-secondary bg-main transition-colors duration-300">
                    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
                        <h2 className="mb-6 text-h2 text-headline">
                            Mulai Petualangan Anda, <br />
                            Gratis Hari Ini.
                        </h2>
                        <p className="mx-auto mb-10 max-w-2xl text-lg text-paragraph">
                            Bergabunglah dengan ribuan traveler yang telah menemukan cara termudah menjelajahi Indonesia.
                        </p>
                        <Link href={route('register')} className={primaryLink}>
                            Daftar Sekarang
                        </Link>
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-secondary bg-background py-10 transition-colors duration-300">
                    <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
                        <p className="mb-3 font-display text-xl font-bold text-headline">
                            Serute<span className="text-button">.</span>
                        </p>
                        <p className="text-sm text-paragraph">
                            &copy; 2026 Serute - Smart Trip Planner. Made with ❤️ in Bandung.
                        </p>
                    </div>
                </footer>

                <Chatbot />
            </div>
        </>
    );
}
