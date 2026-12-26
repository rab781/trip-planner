import { Link } from '@inertiajs/react';

/**
 * Wordmark Serute: dua titik yang dihubungkan garis putus-putus (rute) dan nama.
 * Satu komponen untuk semua layout, supaya identitas sama di setiap halaman.
 */
export default function Wordmark({ href = '/', className = '' }) {
    return (
        <Link
            href={href}
            aria-label="Serute, beranda"
            className={`inline-flex items-center gap-2.5 rounded-control ${className}`}
        >
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true" className="text-button">
                <circle cx="5" cy="21" r="3" fill="currentColor" />
                <circle cx="21" cy="5" r="3" fill="currentColor" />
                <path d="M5 21C5 12 21 14 21 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 4.5" />
            </svg>
            <span className="font-display text-xl font-semibold tracking-tight text-headline">Serute</span>
        </Link>
    );
}
