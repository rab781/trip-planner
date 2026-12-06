/**
 * Chip: pilihan yang bisa dipilih (minat, gaya perjalanan, transportasi).
 * Memakai aria-pressed, dan state terpilih berupa isi penuh, bukan hanya warna border.
 */
export default function Chip({
    selected = false,
    disabled = false,
    className = '',
    children,
    ...props
}) {
    return (
        <button
            type="button"
            {...props}
            aria-pressed={selected}
            disabled={disabled}
            className={
                'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium ' +
                'transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ' +
                (selected
                    ? 'border-button bg-button text-button-text'
                    : 'border-secondary bg-main text-headline hover:border-paragraph/60 hover:bg-secondary/40') +
                ' ' +
                className
            }
        >
            {children}
        </button>
    );
}
