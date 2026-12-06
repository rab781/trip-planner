import { forwardRef, useId } from 'react';
import { FieldShell, fieldBase, fieldBorder, fieldError } from './Input';

/** Select: sama dengan Input (label di atas, error di bawah). */
const Select = forwardRef(function Select(
    { id, label, error, hint, className = '', children, ...props },
    ref,
) {
    const autoId = useId();
    const selectId = id ?? autoId;

    return (
        <FieldShell id={selectId} label={label} error={error} hint={hint} className={className}>
            {(describedBy, invalid) => (
                <div className="relative">
                    <select
                        {...props}
                        ref={ref}
                        id={selectId}
                        aria-invalid={invalid || undefined}
                        aria-describedby={describedBy}
                        className={`${fieldBase} ${invalid ? fieldError : fieldBorder} appearance-none pe-10 ps-3.5`}
                    >
                        {children}
                    </select>
                    <svg
                        className="pointer-events-none absolute inset-y-0 end-3 my-auto h-4 w-4 text-paragraph"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            )}
        </FieldShell>
    );
});

export default Select;
