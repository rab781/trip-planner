import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { PageHeader } from '../Partials/AdminUI';
import DestinationForm from '../Partials/DestinationForm';

export default function Create({ zones, categories }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
        address: '',
        latitude: '',
        longitude: '',
        zone_id: '',
        category_id: '',
        avg_duration_minutes: 60,
        opening_time: '',
        closing_time: '',
        thumbnail: null,
        ticket_variants: [{ name: 'Tiket Masuk', price: '', description: '' }],
    });

    const [thumbnailPreview, setThumbnailPreview] = useState(null);

    const handleThumbnailChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('thumbnail', file);
            setThumbnailPreview(URL.createObjectURL(file));
        }
    };

    const addTicketVariant = () => {
        setData('ticket_variants', [
            ...data.ticket_variants,
            { name: '', price: '', description: '' }
        ]);
    };

    const removeTicketVariant = (index) => {
        setData('ticket_variants', data.ticket_variants.filter((_, i) => i !== index));
    };

    const updateTicketVariant = (index, field, value) => {
        const updated = [...data.ticket_variants];
        updated[index][field] = value;
        setData('ticket_variants', updated);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.destinations.store'));
    };

    return (
        <AdminLayout>
            <Head title="Tambah Destinasi" />

            <div className="mx-auto max-w-4xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.destinations.index'), label: 'Kembali' }}
                    title="Tambah Destinasi Baru"
                />

                <DestinationForm
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    onSubmit={handleSubmit}
                    zones={zones}
                    categories={categories}
                    thumbnailPreview={thumbnailPreview}
                    onThumbnailChange={handleThumbnailChange}
                    onAddVariant={addTicketVariant}
                    onRemoveVariant={removeTicketVariant}
                    onUpdateVariant={updateTicketVariant}
                    cancelHref={route('admin.destinations.index')}
                    submitLabel="Simpan Destinasi"
                    thumbnailHint="PNG, JPG, atau WEBP. Maksimal 2MB."
                />
            </div>
        </AdminLayout>
    );
}
