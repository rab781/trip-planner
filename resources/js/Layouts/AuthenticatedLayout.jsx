import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import Button from '@/Components/UI/Button';
import { ThemeToggle } from '@/Components/UI/ThemeToggle';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    const initial = user.name?.charAt(0).toUpperCase();

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            <nav className="sticky top-0 z-50 border-b border-secondary bg-main/95 backdrop-blur transition-colors duration-300">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        <div className="flex items-center">
                            <Link
                                href="/"
                                className="flex shrink-0 items-center rounded-control"
                            >
                                <ApplicationLogo className="block h-9 w-auto fill-current text-button transition-transform duration-300 hover:scale-105" />
                            </Link>

                            <div className="hidden sm:-my-px sm:ms-10 sm:flex sm:space-x-8">
                                <NavLink
                                    href={route('dashboard')}
                                    active={route().current('dashboard')}
                                >
                                    Dashboard
                                </NavLink>
                            </div>
                        </div>

                        <div className="hidden sm:flex sm:items-center sm:gap-3">
                            <ThemeToggle size="md" />

                            <div className="relative">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <Button
                                            variant="ghost"
                                            aria-haspopup="menu"
                                            className="gap-2.5 px-2 text-headline hover:text-button"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="flex h-8 w-8 items-center justify-center rounded-full bg-button text-sm font-semibold text-button-text"
                                            >
                                                {initial}
                                            </span>
                                            <span className="max-w-[10rem] truncate">
                                                {user.name}
                                            </span>
                                            <svg
                                                className="h-4 w-4 text-paragraph"
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 20 20"
                                                fill="currentColor"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                        </Button>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content>
                                        <Dropdown.Link href={route('profile.edit')}>
                                            Profile
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                            className="text-tertiary hover:text-tertiary"
                                        >
                                            Log Out
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        <div className="-me-2 flex items-center gap-2 sm:hidden">
                            <ThemeToggle size="md" />

                            <Button
                                variant="ghost"
                                size="md"
                                aria-label={
                                    showingNavigationDropdown
                                        ? 'Tutup menu'
                                        : 'Buka menu'
                                }
                                aria-expanded={showingNavigationDropdown}
                                aria-controls="mobile-navigation"
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState,
                                    )
                                }
                                className="w-10 px-0 text-headline"
                            >
                                <svg
                                    className="h-6 w-6"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <path
                                        className={
                                            !showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={
                                            showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </Button>
                        </div>
                    </div>
                </div>

                <div
                    id="mobile-navigation"
                    className={
                        (showingNavigationDropdown ? 'block' : 'hidden') +
                        ' border-t border-secondary bg-main sm:hidden'
                    }
                >
                    <div className="space-y-1 pb-3 pt-2">
                        <ResponsiveNavLink
                            href={route('dashboard')}
                            active={route().current('dashboard')}
                        >
                            Dashboard
                        </ResponsiveNavLink>
                    </div>

                    <div className="border-t border-secondary pb-2 pt-4">
                        <div className="flex items-center gap-3 px-4">
                            <span
                                aria-hidden="true"
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-button text-base font-semibold text-button-text"
                            >
                                {initial}
                            </span>
                            <div className="min-w-0">
                                <div className="truncate text-base font-medium text-headline">
                                    {user.name}
                                </div>
                                <div className="truncate text-sm text-paragraph">
                                    {user.email}
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <ResponsiveNavLink href={route('profile.edit')}>
                                Profile
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                method="post"
                                href={route('logout')}
                                as="button"
                                className="text-tertiary"
                            >
                                Log Out
                            </ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="border-b border-secondary bg-main transition-colors duration-300">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main>{children}</main>
        </div>
    );
}
