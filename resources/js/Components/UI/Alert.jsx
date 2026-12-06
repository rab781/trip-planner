/**
 * Alert: pesan untuk pengguna. Selalu role="alert" agar dibacakan pembaca layar.
 *
 * variant: 'error' | 'success' | 'info'
 */
const variants = {
    error:
        'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300',
    success:
        'border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300',
    info: 'border-brand-200 bg-brand-50 text-brand-800 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-200',
};

export default function Alert({ variant = 'error', className = '', children, ...props }) {
    return (
        <div
            role="alert"
            {...props}
            className={`rounded-control border px-4 py-3 text-sm ${variants[variant]} ${className}`}
        >
            {children}
        </div>
    );
}
