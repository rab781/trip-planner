import { forwardRef, useId } from 'react';

/**
 * Input: label di atas, pesan error di bawah, ikon opsional di kiri.
 * Border input memakai token paragraph (terang 7:1, gelap 5.6:1 di surface, WCAG 1.4.11).
 * Ring fokus memakai warna penuh button agar lolos 3:1 di kedua mode.
 */
export const fieldBase =
    'block w-full h-11 rounded-control bg-main text-headline text-sm ' +
    'placeholder:text-paragraph/70 transition-colors duration-200 ' +
    'disabled:cursor-not-allowed disabled:opacity-50 ' +
    'focus:border-button focus:ring-2 focus:ring-button focus:outline-none';

export const fieldBorder = 'border-paragraph hover:border-headline/60';

export const fieldError = 'border-tertiary focus:border-tertiary focus:ring-tertiary/30';

/** Bagian label, ikon, dan pesan error bersama untuk Input dan Select. */
export function FieldShell({ id, label, error, hint, children, className = '' }) {
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const describedBy = [error ? errorId : null, hint && !error ? hintId : null]
        .filter(Boolean)
        .join(' ') || undefined;

    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            {label && (
                <label htmlFor={id} className="text-sm font-medium text-headline">
                    {label}
                </label>
            )}
            {children(describedBy, !!error)}
            {hint && !error && (
                <p id={hintId} className="text-sm text-paragraph">
                    {hint}
                </p>
            )}
            {error && (
                <p id={errorId} className="text-sm text-tertiary">
                    {error}
                </p>
            )}
        </div>
    );
}

const Input = forwardRef(function Input(
    { id, label, error, hint, icon, className = '', type = 'text', ...props },
    ref,
) {
    const autoId = useId();
    const inputId = id ?? autoId;

    return (
        <FieldShell id={inputId} label={label} error={error} hint={hint} className={className}>
            {(describedBy, invalid) => (
                <div className="relative">
                    {icon && (
                        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-paragraph">
                            {icon}
                        </span>
                    )}
                    <input
                        {...props}
                        ref={ref}
                        id={inputId}
                        type={type}
                        aria-invalid={invalid || undefined}
                        aria-describedby={describedBy}
                        className={`${fieldBase} ${invalid ? fieldError : fieldBorder} px-3.5 ${icon ? 'pl-10' : ''}`}
                    />
                </div>
            )}
        </FieldShell>
    );
});

export default Input;
