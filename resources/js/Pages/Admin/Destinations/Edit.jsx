import { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { PageHeader } from '../Partials/AdminUI';
import DestinationForm from '../Partials/DestinationForm';

export default function Edit({ destination, zones, categories }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        name: destination.name || '',
        description: destination.description || '',
        address: destination.address || '',
        latitude: destination.latitude || '',
        longitude: destination.longitude || '',
        zone_id: destination.zone_id || '',
        category_id: destination.category_id || '',
        avg_duration_minutes: destination.avg_duration_minutes ?? 60,
        opening_time: (destination.opening_time || '').slice(0, 5),
        closing_time: (destination.closing_time || '').slice(0, 5),
        thumbnail: null,
        ticket_variants: destination.ticket_variants?.length > 0
            ? destination.ticket_variants.map(v => ({
                id: v.id,
                name: v.name,
                price: v.price,
                description: v.description || ''
            }))
            : [{ name: 'Tiket Masuk', price: '', description: '' }],
    });

    const [thumbnailPreview, setThumbnailPreview] = useState(destination.thumbnail_url || null);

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
        post(route('admin.destinations.update', destination.id));
    };

    return (
        <AdminLayout>
            <Head title={`Edit ${destination.name}`} />

            <div className="mx-auto max-w-4xl space-y-6">
                <PageHeader
                    back={{ href: route('admin.destinations.index'), label: 'Kembali' }}
                    title="Edit Destinasi"
                    description={destination.name}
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
                    submitLabel="Simpan Perubahan"
                    thumbnailHint="Kosongkan jika tidak ingin mengubah gambar."
                />
            </div>
        </AdminLayout>
    );
}
