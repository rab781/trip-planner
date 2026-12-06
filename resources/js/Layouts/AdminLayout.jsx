import Button from '@/Components/UI/Button';
import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function AdminLayout({ children }) {
    const { url, props } = usePage();
    const { auth } = props;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigation = [
        {
            name: 'Dashboard',
            href: route('admin.dashboard'),
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            ),
            current: url.startsWith('/admin/dashboard'),
        },
        {
            name: 'Destinasi',
            href: route('admin.destinations.index'),
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            ),
            current: url.startsWith('/admin/destinations'),
        },
        {
            name: 'Kategori',
            href: route('admin.categories.index'),
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
            ),
            current: url.startsWith('/admin/categories'),
        },
        {
            name: 'Zona',
            href: route('admin.zones.index'),
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
            ),
            current: url.startsWith('/admin/zones'),
        },
        {
            name: 'Pengguna',
            href: route('admin.users.index'),
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            ),
            current: url.startsWith('/admin/users'),
        },
        {
            name: 'Laporan',
            href: route('admin.reports'),
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
            current: url.startsWith('/admin/reports'),
        },
    ];

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/60 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                id="admin-sidebar"
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-e border-secondary bg-main transition-transform duration-300 ease-in-out lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Logo */}
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-secondary px-4">
                    <Link
                        href={route('admin.dashboard')}
                        className="flex items-center gap-2.5 rounded-control"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-control bg-button text-sm font-bold text-button-text">
                            TP
                        </span>
                        <span className="font-display text-base font-semibold text-headline">Trip Planner</span>
                    </Link>
                    <Button
                        variant="ghost"
                        aria-label="Tutup menu"
                        onClick={() => setSidebarOpen(false)}
                        className="w-10 px-0 text-paragraph hover:text-headline lg:hidden"
                    >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </Button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                    {navigation.map((item) => (
                        <Link
                            key={item.name}
                            href={item.href}
                            aria-current={item.current ? 'page' : undefined}
                            className={`flex h-10 items-center rounded-control px-3 text-sm font-medium transition-colors duration-200 ${
                                item.current
                                    ? 'bg-secondary text-button'
                                    : 'text-paragraph hover:bg-secondary/60 hover:text-headline'
                            }`}
                        >
                            <span className={item.current ? 'text-button' : 'text-paragraph'} aria-hidden="true">
                                {item.icon}
                            </span>
                            <span className="ms-3">{item.name}</span>
                        </Link>
                    ))}
                </nav>

                {/* User Info */}
                <div className="shrink-0 border-t border-secondary p-4">
                    <div className="flex items-center gap-3">
                        <span
                            aria-hidden="true"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-button text-sm font-semibold text-button-text"
                        >
                            {auth?.user?.name?.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-headline">
                                {auth?.user?.name}
                            </p>
                            <p className="truncate text-xs text-paragraph">
                                {auth?.user?.email}
                            </p>
                        </div>
                    </div>
                    <div className="mt-3 flex gap-2">
                        <Link
                            href={route('dashboard')}
                            className="inline-flex h-10 flex-1 items-center justify-center rounded-control border border-secondary bg-main px-3 text-xs font-semibold text-headline transition-colors hover:bg-secondary/60"
                        >
                            User Dashboard
                        </Link>
                        <Link
                            href={route('admin.logout')}
                            method="post"
                            as="button"
                            className="inline-flex h-10 flex-1 items-center justify-center rounded-control bg-tertiary/10 px-3 text-xs font-semibold text-tertiary transition-colors hover:bg-tertiary/20"
                        >
                            Logout
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="lg:ps-64">
                {/* Top Bar: tinggi dan gaya sama dengan navigasi utama (h-16, border-secondary) */}
                <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-secondary bg-main/95 px-4 backdrop-blur lg:px-8">
                    <Button
                        variant="ghost"
                        aria-label="Buka menu"
                        aria-expanded={sidebarOpen}
                        aria-controls="admin-sidebar"
                        onClick={() => setSidebarOpen(true)}
                        className="w-10 px-0 text-paragraph hover:text-headline lg:hidden"
                    >
                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-lg font-semibold text-headline">Admin Panel</h1>
                    </div>
                    <span className="hidden rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-button sm:inline-flex">
                        Admin
                    </span>
                </header>

                {/* Page Content */}
                <main className="p-4 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
