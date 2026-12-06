import Button from '@/Components/UI/Button';
import Input from '@/Components/UI/Input';
import Select from '@/Components/UI/Select';
import { FormFooter, FormSection, Textarea } from './AdminUI';

/** Form zona, dipakai bersama halaman Create dan Edit. Nama field tidak berubah. */
export default function ZoneForm({ data, setData, errors, processing, onSubmit, cities, cancelHref, submitLabel, processingLabel = 'Menyimpan...' }) {
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <FormSection title="Informasi Zona">
                <div className="grid grid-cols-1 gap-5">
                    <Input
                        label={
                            <>
                                Nama Zona <span aria-hidden="true">*</span>
                            </>
                        }
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Contoh: Bandung Utara"
                        error={errors.name}
                    />

                    <Select
                        label={
                            <>
                                Kota <span aria-hidden="true">*</span>
                            </>
                        }
                        value={data.city_id}
                        onChange={(e) => setData('city_id', e.target.value)}
                        error={errors.city_id}
                    >
                        <option value="">Pilih Kota</option>
                        {cities?.map((city) => (
                            <option key={city.id} value={city.id}>
                                {city.name}
                            </option>
                        ))}
                    </Select>

                    <Textarea
                        label="Deskripsi"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        rows={3}
                        placeholder="Deskripsi singkat tentang zona ini..."
                    />
                </div>
            </FormSection>

            <FormSection title="Koordinat Pusat" description="Opsional. Digunakan untuk memusatkan peta pada zona ini.">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Input
                        label="Center Latitude"
                        value={data.center_latitude}
                        onChange={(e) => setData('center_latitude', e.target.value)}
                        placeholder="-6.8500"
                        inputMode="decimal"
                        error={errors.center_latitude}
                    />
                    <Input
                        label="Center Longitude"
                        value={data.center_longitude}
                        onChange={(e) => setData('center_longitude', e.target.value)}
                        placeholder="107.6200"
                        inputMode="decimal"
                        error={errors.center_longitude}
                    />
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
