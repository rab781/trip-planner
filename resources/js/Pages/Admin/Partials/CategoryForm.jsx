import Button from '@/Components/UI/Button';
import Input from '@/Components/UI/Input';
import { FormFooter, FormSection, Textarea } from './AdminUI';

export const EMOJI_OPTIONS = ['🏛️', '⛰️', '🌳', '🎢', '🍽️', '🛍️', '🎭', '🏨', '🚗', '📍', '🎪', '🎨', '🏊', '⛳', '🎯'];

/** Form kategori, dipakai bersama halaman Create dan Edit. Nama field tidak berubah. */
export default function CategoryForm({ data, setData, errors, processing, onSubmit, cancelHref, submitLabel, processingLabel = 'Menyimpan...' }) {
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <FormSection title="Informasi Kategori">
                <div className="space-y-5">
                    <fieldset>
                        <legend className="text-sm font-medium text-headline">Ikon</legend>
                        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Ikon kategori">
                            {EMOJI_OPTIONS.map((emoji) => {
                                const selected = data.icon === emoji;
                                return (
                                    <button
                                        key={emoji}
                                        type="button"
                                        role="radio"
                                        aria-checked={selected}
                                        aria-label={`Ikon ${emoji}`}
                                        onClick={() => setData('icon', emoji)}
                                        className={`flex h-12 w-12 items-center justify-center rounded-control border-2 text-2xl transition-colors duration-200 ${
                                            selected
                                                ? 'border-button bg-secondary'
                                                : 'border-secondary bg-main hover:border-paragraph'
                                        }`}
                                    >
                                        <span aria-hidden="true">{emoji}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>

                    <Input
                        label={
                            <>
                                Nama Kategori <span aria-hidden="true">*</span>
                            </>
                        }
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Contoh: Wisata Alam"
                        error={errors.name}
                    />

                    <Textarea
                        label="Deskripsi"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        rows={3}
                        placeholder="Deskripsi singkat tentang kategori ini..."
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
