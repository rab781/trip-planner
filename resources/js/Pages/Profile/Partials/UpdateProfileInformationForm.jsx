import Alert from '@/Components/UI/Alert';
import Button from '@/Components/UI/Button';
import Input from '@/Components/UI/Input';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: user.name,
            email: user.email,
        });

    const submit = (e) => {
        e.preventDefault();

        patch(route('profile.update'));
    };

    return (
        <section className={className}>
            <header>
                <h2 className="text-h4 text-headline">Informasi profil</h2>
                <p className="mt-1 text-sm text-paragraph">
                    Perbarui nama dan alamat email akun Anda.
                </p>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-5">
                <Input
                    id="name"
                    name="name"
                    label="Nama"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    required
                    autoFocus
                    autoComplete="name"
                    error={errors.name}
                />

                <Input
                    id="email"
                    type="email"
                    name="email"
                    label="Alamat email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    required
                    autoComplete="username"
                    error={errors.email}
                />

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div className="space-y-2">
                        <p className="text-sm text-paragraph">
                            Alamat email Anda belum terverifikasi.{' '}
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                className="inline-flex h-10 items-center rounded-control px-1 font-semibold text-button underline-offset-4 hover:text-headline hover:underline"
                            >
                                Kirim ulang email verifikasi
                            </Link>
                        </p>

                        {status === 'verification-link-sent' && (
                            <Alert variant="success">
                                Tautan verifikasi baru telah dikirim ke alamat email Anda.
                            </Alert>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-4">
                    <Button type="submit" disabled={processing}>
                        Simpan
                    </Button>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out duration-200"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out duration-200"
                        leaveTo="opacity-0"
                    >
                        <p role="status" className="text-sm font-medium text-green-800 dark:text-green-300">
                            Tersimpan.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
