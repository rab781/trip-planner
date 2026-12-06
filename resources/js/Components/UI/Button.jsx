/**
 * Button: satu komponen untuk semua tombol aksi.
 *
 * variant: 'primary' | 'secondary' | 'ghost' | 'danger'
 * size:    'md' (40 px, default) | 'lg' (48 px, untuk aksi utama)
 *
 * Teks memakai token semantik (text-button-text, dll.) sehingga kontras
 * tetap AA di mode terang dan gelap. Fokus diatur global di app.css.
 */
const base =
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold ' +
    'transition-colors duration-200 ease-out select-none ' +
    'disabled:cursor-not-allowed disabled:opacity-50 ' +
    'focus-visible:outline-offset-2';

const variants = {
    primary: 'bg-button text-button-text hover:bg-button/90 active:bg-button/80',
    secondary:
        'border border-secondary bg-main text-headline hover:bg-secondary/60 active:bg-secondary',
    ghost: 'text-button hover:bg-secondary/60 active:bg-secondary',
    danger:
        'bg-tertiary text-white hover:bg-tertiary/90 dark:text-slate-900',
};

const sizes = {
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-6 text-base',
};

export default function Button({
    variant = 'primary',
    size = 'md',
    type = 'button',
    className = '',
    children,
    ...props
}) {
    return (
        <button
            {...props}
            type={type}
            className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
        >
            {children}
        </button>
    );
}
