import Alert from '@/Components/UI/Alert';
import Button from '@/Components/UI/Button';
import Input from '@/Components/UI/Input';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Masuk - Serute" />

            <div className="mb-6 text-center">
                <h1 className="text-h3 text-headline">Selamat Datang Kembali!</h1>
                <p className="mt-2 text-sm text-paragraph">Masuk ke akun Anda untuk melanjutkan</p>
            </div>

            {status && <Alert variant="success" className="mb-5">{status}</Alert>}

            <form onSubmit={submit} className="space-y-5">
                <Input
                    id="email"
                    type="email"
                    name="email"
                    label="Alamat Email"
                    value={data.email}
                    autoComplete="username"
                    autoFocus
                    placeholder="nama@email.com"
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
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

                <div className="flex items-center justify-between gap-4">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-paragraph">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-500 text-button focus:ring-button dark:border-slate-400"
                        />
                        Ingat saya
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="rounded-control text-sm font-medium text-button underline-offset-4 hover:text-headline hover:underline"
                        >
                            Lupa password?
                        </Link>
                    )}
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={processing}>
                    {processing ? 'Memproses...' : 'Masuk'}
                </Button>
            </form>

            <p className="mt-6 text-center text-sm text-paragraph">
                Belum punya akun?{' '}
                <Link
                    href={route('register')}
                    className="rounded-control font-semibold text-button hover:text-headline hover:underline"
                >
                    Daftar Sekarang
                </Link>
            </p>

            <div className="mt-6 border-t border-secondary pt-6 text-center">
                <p className="text-xs text-paragraph">
                    Admin?{' '}
                    <Link
                        href={route('admin.login')}
                        className="rounded-control font-medium text-button hover:text-headline hover:underline"
                    >
                        Login sebagai Admin
                    </Link>
                </p>
            </div>
        </GuestLayout>
    );
}
