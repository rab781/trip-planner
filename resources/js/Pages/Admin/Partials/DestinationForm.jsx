import Button from '@/Components/UI/Button';
import Input from '@/Components/UI/Input';
import Select from '@/Components/UI/Select';
import { FileInput, FormFooter, FormSection, RowButton, Textarea } from './AdminUI';

const label = (text) => (
    <>
        {text} <span aria-hidden="true">*</span>
    </>
);

/** Form destinasi, dipakai bersama halaman Create dan Edit. Nama field tidak berubah. */
export default function DestinationForm({
    data,
    setData,
    errors,
    processing,
    onSubmit,
    zones,
    categories,
    thumbnailPreview,
    onThumbnailChange,
    onAddVariant,
    onRemoveVariant,
    onUpdateVariant,
    cancelHref,
    submitLabel,
    processingLabel = 'Menyimpan...',
    thumbnailHint,
}) {
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <FormSection title="Informasi Dasar">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="md:col-span-2">
                        <Input
                            label={label('Nama Destinasi')}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Contoh: Gedung Sate"
                            error={errors.name}
                        />
                    </div>

                    <Select
                        label={label('Zona')}
                        value={data.zone_id}
                        onChange={(e) => setData('zone_id', e.target.value)}
                        error={errors.zone_id}
                    >
                        <option value="">Pilih Zona</option>
                        {zones?.map((zone) => (
                            <option key={zone.id} value={zone.id}>
                                {zone.name}
                            </option>
                        ))}
                    </Select>

                    <Select
                        label={label('Kategori')}
                        value={data.category_id}
                        onChange={(e) => setData('category_id', e.target.value)}
                        error={errors.category_id}
                    >
                        <option value="">Pilih Kategori</option>
                        {categories?.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </Select>

                    <div className="md:col-span-2">
                        <Textarea
                            label="Deskripsi"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            rows={4}
                            placeholder="Deskripsi singkat tentang destinasi ini..."
                        />
                    </div>

                    <div className="md:col-span-2">
                        <Input
                            label={label('Alamat')}
                            value={data.address}
                            onChange={(e) => setData('address', e.target.value)}
                            placeholder="Alamat lengkap destinasi"
                            error={errors.address}
                        />
                    </div>

                    <Input
                        label={label('Latitude')}
                        value={data.latitude}
                        onChange={(e) => setData('latitude', e.target.value)}
                        placeholder="-6.902722"
                        inputMode="decimal"
                        error={errors.latitude}
                    />

                    <Input
                        label={label('Longitude')}
                        value={data.longitude}
                        onChange={(e) => setData('longitude', e.target.value)}
                        placeholder="107.618806"
                        inputMode="decimal"
                        error={errors.longitude}
                    />

                    <Input
                        label="Durasi kunjungan (menit)"
                        type="number"
                        min="0"
                        value={data.avg_duration_minutes}
                        onChange={(e) => setData('avg_duration_minutes', e.target.value)}
                        error={errors.avg_duration_minutes}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Jam buka"
                            type="time"
                            value={data.opening_time}
                            onChange={(e) => setData('opening_time', e.target.value)}
                            error={errors.opening_time}
                        />
                        <Input
                            label="Jam tutup"
                            type="time"
                            value={data.closing_time}
                            onChange={(e) => setData('closing_time', e.target.value)}
                            error={errors.closing_time}
                        />
                    </div>
                </div>
            </FormSection>

            <FormSection title="Gambar">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <div className="shrink-0">
                        {thumbnailPreview ? (
                            <img
                                src={thumbnailPreview}
                                alt="Pratinjau gambar destinasi"
                                className="h-32 w-32 rounded-control object-cover"
                            />
                        ) : (
                            <div
                                aria-hidden="true"
                                className="flex h-32 w-32 items-center justify-center rounded-control bg-secondary text-paragraph"
                            >
                                <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <FileInput
                            label="Pilih gambar"
                            accept="image/*"
                            onChange={onThumbnailChange}
                            hint={thumbnailHint}
                        />
                    </div>
                </div>
            </FormSection>

            <FormSection title="Varian Tiket">
                <div className="space-y-4">
                    {data.ticket_variants.map((variant, index) => (
                        <div
                            key={index}
                            className="flex items-start gap-3 rounded-control border border-secondary p-4"
                        >
                            <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-3">
                                <Input
                                    aria-label={`Nama varian ${index + 1}`}
                                    value={variant.name}
                                    onChange={(e) => onUpdateVariant(index, 'name', e.target.value)}
                                    placeholder="Nama varian"
                                />
                                <Input
                                    aria-label={`Harga varian ${index + 1} dalam rupiah`}
                                    type="number"
                                    value={variant.price}
                                    onChange={(e) => onUpdateVariant(index, 'price', e.target.value)}
                                    placeholder="Harga (Rp)"
                                />
                                <Input
                                    aria-label={`Keterangan varian ${index + 1}`}
                                    value={variant.description}
                                    onChange={(e) => onUpdateVariant(index, 'description', e.target.value)}
                                    placeholder="Keterangan (opsional)"
                                />
                            </div>
                            {data.ticket_variants.length > 1 && (
                                <RowButton label={`Hapus varian ${index + 1}`} danger onClick={() => onRemoveVariant(index)}>
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </RowButton>
                            )}
                        </div>
                    ))}

                    <div>
                        <Button variant="secondary" onClick={onAddVariant}>
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Tambah Varian
                        </Button>
                    </div>
                </div>
            </FormSection>

            <FormFooter cancelHref={cancelHref}>
                <Button type="submit" size="lg" disabled={processing} className="w-full sm:w-auto">
                    {processing ? processingLabel : submitLabel}
                </Button>
            </FormFooter>
        </form>
    );
}
