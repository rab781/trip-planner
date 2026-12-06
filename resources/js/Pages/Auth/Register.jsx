import Button from '@/Components/UI/Button';
import Input from '@/Components/UI/Input';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Daftar - Serute" />

            <div className="mb-6 text-center">
                <h1 className="text-h3 text-headline">Buat Akun Baru</h1>
                <p className="mt-2 text-sm text-paragraph">Daftar untuk mulai merencanakan perjalanan Anda</p>
            </div>

            <form onSubmit={submit} className="space-y-5">
                <Input
                    id="name"
                    name="name"
                    label="Nama Lengkap"
                    value={data.name}
                    autoComplete="name"
                    autoFocus
                    placeholder="Masukkan nama lengkap Anda"
                    onChange={(e) => setData('name', e.target.value)}
                    error={errors.name}
                    required
                />

                <Input
                    id="email"
                    type="email"
                    name="email"
                    label="Alamat Email"
                    value={data.email}
                    autoComplete="username"
                    placeholder="nama@email.com"
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
                    required
                />

                <Input
                    id="password"
                    type="password"
                    name="password"
                    label="Password"
                    value={data.password}
                    autoComplete="new-password"
                    placeholder="Minimal 8 karakter"
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                    required
                />

                <Input
                    id="password_confirmation"
                    type="password"
                    name="password_confirmation"
                    label="Konfirmasi Password"
                    value={data.password_confirmation}
                    autoComplete="new-password"
                    placeholder="Ulangi password Anda"
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                    error={errors.password_confirmation}
                    required
                />

                <Button type="submit" size="lg" className="w-full" disabled={processing}>
                    {processing ? 'Memproses...' : 'Daftar Sekarang'}
                </Button>
            </form>

            <p className="mt-6 text-center text-sm text-paragraph">
                Sudah punya akun?{' '}
                <Link
                    href={route('login')}
                    className="rounded-control font-semibold text-button hover:text-headline hover:underline"
                >
                    Masuk Sekarang
                </Link>
            </p>

            <p className="mt-6 border-t border-secondary pt-6 text-center text-xs text-paragraph">
                Dengan mendaftar, Anda menyetujui{' '}
                <a href="#" className="rounded-control text-button hover:text-headline hover:underline">
                    Syarat & Ketentuan
                </a>{' '}
                dan{' '}
                <a href="#" className="rounded-control text-button hover:text-headline hover:underline">
                    Kebijakan Privasi
                </a>{' '}
                kami
            </p>
        </GuestLayout>
    );
}
