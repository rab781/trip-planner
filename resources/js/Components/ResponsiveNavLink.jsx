import { Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            aria-current={active ? 'page' : undefined}
            className={`flex w-full items-start border-l-4 py-2.5 pe-4 ps-3 ${
                active
                    ? 'border-button bg-secondary/60 text-headline'
                    : 'border-transparent text-paragraph hover:border-secondary hover:bg-secondary/40 hover:text-headline'
            } text-base font-medium transition-colors duration-150 ease-in-out focus:outline-none ${className}`}
        >
            {children}
        </Link>
    );
}
