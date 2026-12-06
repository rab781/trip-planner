import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { PageHeader } from '../Partials/AdminUI';
import ZoneForm from '../Partials/ZoneForm';

export default function Edit({ zone, cities }) {
    const { data, setData, put, processing, errors } = useForm({
        name: zone.name || '',
        description: zone.description || '',
        city_id: zone.city_id || '',
        center_latitude: zone.center_latitude || '',
        center_longitude: zone.center_longitude || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('admin.zones.update', zone.id));
    };

    return (
        <AdminLayout>
            <Head title={`Edit ${zone.name}`} />

            <div className="mx-auto max-w-2xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.zones.index'), label: 'Kembali' }}
                    title="Edit Zona"
                    description={zone.name}
                />

                <ZoneForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={handleSubmit}
                    cities={cities}
                    cancelHref={route('admin.zones.index')}
                    submitLabel="Simpan Perubahan"
                />
            </div>
        </AdminLayout>
    );
}
