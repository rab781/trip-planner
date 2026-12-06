import { Head, Link, useForm } from '@inertiajs/react';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';
import Alert from '@/Components/UI/Alert';
import Button from '@/Components/UI/Button';
import Card, { CardBody } from '@/Components/UI/Card';
import Input from '@/Components/UI/Input';

export default function AdminLogin({ status }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('admin.login.post'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Admin Login - Smart Trip Planner" />

            <div className="flex min-h-screen items-center justify-center bg-background p-4 transition-colors duration-300 sm:p-6">
                <div className="w-full max-w-md space-y-6">
                    <header className="text-center">
                        <span
                            aria-hidden="true"
                            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-card bg-button text-button-text"
                        >
                            <ShieldCheckIcon className="h-8 w-8" />
                        </span>
                        <h1 className="text-h3 text-headline">Admin Panel</h1>
                        <p className="mt-2 text-sm text-paragraph">Smart Trip Planner - Bandung Tourism</p>
                    </header>

                    <Card>
                        <CardBody className="space-y-6 sm:p-8">
                            {status && <Alert variant="info">{status}</Alert>}

                            {errors.email && <Alert>{errors.email}</Alert>}

                            <form onSubmit={submit} className="space-y-5">
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    label="Email Admin"
                                    value={data.email}
                                    autoComplete="username"
                                    autoFocus
                                    placeholder="admin@tripplanner.com"
                                    onChange={(e) => setData('email', e.target.value)}
                                />

                                <Input
                                    id="password"
                                    type="password"
                                    name="password"
                                    label="Password"
                                    value={data.password}
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    onChange={(e) => setData('password', e.target.value)}
                                    error={errors.password}
                                />

                                <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-headline">
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="h-5 w-5 rounded border-paragraph accent-button focus-visible:outline-offset-2"
                                    />
                                    Ingat saya
                                </label>

                                <Button type="submit" size="lg" disabled={processing} className="w-full">
                                    {processing ? 'Memproses...' : 'Masuk ke Admin Panel'}
                                </Button>
                            </form>

                            <div className="space-y-2 border-t border-secondary pt-5 text-center text-sm text-paragraph">
                                <p>
                                    Bukan admin?{' '}
                                    <Link
                                        href={route('login')}
                                        className="inline-flex h-10 items-center font-semibold text-button underline-offset-4 hover:underline"
                                    >
                                        Login sebagai User
                                    </Link>
                                </p>
                                <Link
                                    href="/"
                                    className="inline-flex h-10 items-center text-paragraph underline-offset-4 hover:text-headline hover:underline"
                                >
                                    <span aria-hidden="true" className="me-1">←</span> Kembali ke Beranda
                                </Link>
                            </div>
                        </CardBody>
                    </Card>

                    <div className="flex gap-3 rounded-card border border-secondary bg-main p-4 text-sm">
                        <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" aria-hidden="true" />
                        <div>
                            <p className="font-semibold text-headline">Akses Terbatas</p>
                            <p className="mt-1 text-paragraph">
                                Halaman ini hanya untuk administrator. Aktivitas login akan dicatat untuk keamanan sistem.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
