import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Card, { CardBody } from '@/Components/UI/Card';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h1 className="text-h3 text-headline">Profil</h1>
                    <p className="mt-1 text-sm text-paragraph">Kelola data akun dan keamanan Anda.</p>
                </div>
            }
        >
            <Head title="Profil" />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <Card>
                    <CardBody>
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </CardBody>
                </Card>

                <Card>
                    <CardBody>
                        <UpdatePasswordForm className="max-w-xl" />
                    </CardBody>
                </Card>

                <Card>
                    <CardBody>
                        <DeleteUserForm className="max-w-xl" />
                    </CardBody>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
