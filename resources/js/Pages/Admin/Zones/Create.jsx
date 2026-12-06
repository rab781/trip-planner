import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { PageHeader } from '../Partials/AdminUI';
import ZoneForm from '../Partials/ZoneForm';

export default function Create({ cities }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
        city_id: '',
        center_latitude: '',
        center_longitude: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.zones.store'));
    };

    return (
        <AdminLayout>
            <Head title="Tambah Zona" />

            <div className="mx-auto max-w-2xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.zones.index'), label: 'Kembali' }}
                    title="Tambah Zona Baru"
                />

                <ZoneForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={handleSubmit}
                    cities={cities}
                    cancelHref={route('admin.zones.index')}
                    submitLabel="Simpan Zona"
                />
            </div>
        </AdminLayout>
    );
}
