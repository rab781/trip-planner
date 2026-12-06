import { Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            aria-current={active ? 'page' : undefined}
            className={
                'inline-flex items-center border-b-2 px-1 pt-1 text-sm font-medium leading-5 transition-colors duration-150 ease-in-out focus:outline-none ' +
                (active
                    ? 'border-button text-headline'
                    : 'border-transparent text-paragraph hover:border-secondary hover:text-headline') +
                ' ' +
                className
            }
        >
            {children}
        </Link>
    );
}
