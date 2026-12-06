import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { PageHeader } from '../Partials/AdminUI';
import CategoryForm from '../Partials/CategoryForm';

export default function Edit({ category }) {
    const { data, setData, put, processing, errors } = useForm({
        name: category.name || '',
        description: category.description || '',
        icon: category.icon || '📍',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.categories.update', category.id));
    };

    return (
        <AdminLayout>
            <Head title={`Edit ${category.name}`} />

            <div className="mx-auto max-w-2xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.categories.index'), label: 'Kembali' }}
                    title="Edit Kategori"
                    description={category.name}
                />

                <CategoryForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={handleSubmit}
                    cancelHref={route('admin.categories.index')}
                    submitLabel="Simpan Perubahan"
                />
            </div>
        </AdminLayout>
    );
}
