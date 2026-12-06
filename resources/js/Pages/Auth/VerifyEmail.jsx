import Alert from '@/Components/UI/Alert';
import Button from '@/Components/UI/Button';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Email Verification" />

            <h1 className="mb-2 text-h3 text-headline">Email Verification</h1>
            <p className="mb-6 text-sm text-paragraph">
                Thanks for signing up! Before getting started, could you verify
                your email address by clicking on the link we just emailed to
                you? If you didn't receive the email, we will gladly send you
                another.
            </p>

            {status === 'verification-link-sent' && (
                <Alert variant="success" className="mb-5">
                    A new verification link has been sent to the email address
                    you provided during registration.
                </Alert>
            )}

            <form onSubmit={submit} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={processing}>
                    Resend Verification Email
                </Button>

                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    className="rounded-control text-center text-sm font-medium text-paragraph underline-offset-4 hover:text-headline hover:underline"
                >
                    Log Out
                </Link>
            </form>
        </GuestLayout>
    );
}
