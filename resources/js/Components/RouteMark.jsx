/**
 * RouteMark: dua titik dan garis putus-putus. Tanda merek yang sama dengan
 * wordmark, dipakai besar di keadaan kosong dan saat menyusun rute.
 * Garis berjalan hanya jika `animated` dan pengguna tidak membatasi gerak.
 */
export default function RouteMark({ className = 'h-16 w-16', animated = false }) {
    return (
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={`text-button ${className}`}>
            <circle cx="12" cy="52" r="6" fill="currentColor" />
            <circle cx="52" cy="12" r="6" fill="currentColor" />
            <path
                d="M12 52C12 30 52 34 52 12"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="1 9"
                className={animated ? 'route-march' : undefined}
            />
        </svg>
    );
}
