import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { PageHeader } from '../Partials/AdminUI';
import CategoryForm from '../Partials/CategoryForm';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
        icon: '📍',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.categories.store'));
    };

    return (
        <AdminLayout>
            <Head title="Tambah Kategori" />

            <div className="mx-auto max-w-2xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.categories.index'), label: 'Kembali' }}
                    title="Tambah Kategori Baru"
                />

                <CategoryForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={handleSubmit}
                    cancelHref={route('admin.categories.index')}
                    submitLabel="Simpan Kategori"
                />
            </div>
        </AdminLayout>
    );
}
