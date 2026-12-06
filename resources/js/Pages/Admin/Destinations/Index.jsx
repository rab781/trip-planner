import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Button from '@/Components/UI/Button';
import Card, { CardBody } from '@/Components/UI/Card';
import Input from '@/Components/UI/Input';
import Select from '@/Components/UI/Select';
import {
    AdminLinkButton,
    Badge,
    DataTable,
    Flash,
    Pagination,
    PageHeader,
    RowAction,
    RowButton,
    TableBody,
    TableEmpty,
    TableRow,
    Td,
    Th,
} from '../Partials/AdminUI';

export default function Index({ destinations, zones, categories, filters }) {
    const { flash } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.destinations.index'), { search, zone_id: filters?.zone_id, category_id: filters?.category_id }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleFilter = (key, value) => {
        router.get(route('admin.destinations.index'), { ...filters, search, [key]: value }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleDelete = (id, name) => {
        if (confirm(`Yakin ingin menghapus destinasi "${name}"?`)) {
            router.delete(route('admin.destinations.destroy', id));
        }
    };

    const rows = destinations?.data || [];

    return (
        <AdminLayout>
            <Head title="Kelola Destinasi" />

            <div className="space-y-6">
                <PageHeader
                    title="Destinasi"
                    description="Kelola semua destinasi wisata"
                    action={
                        <AdminLinkButton href={route('admin.destinations.create')}>
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Tambah Destinasi
                        </AdminLinkButton>
                    }
                />

                <Flash flash={flash} />

                <Card>
                    <CardBody className="py-4">
                        <form onSubmit={handleSearch} className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_14rem_14rem_auto] sm:items-end">
                            <Input
                                aria-label="Cari destinasi"
                                type="search"
                                placeholder="Cari destinasi..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            <Select
                                label="Zona"
                                value={filters?.zone_id || ''}
                                onChange={(e) => handleFilter('zone_id', e.target.value)}
                            >
                                <option value="">Semua Zona</option>
                                {zones?.map((zone) => (
                                    <option key={zone.id} value={zone.id}>{zone.name}</option>
                                ))}
                            </Select>
                            <Select
                                label="Kategori"
                                value={filters?.category_id || ''}
                                onChange={(e) => handleFilter('category_id', e.target.value)}
                            >
                                <option value="">Semua Kategori</option>
                                {categories?.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </Select>
                            <Button type="submit" variant="secondary" className="w-full sm:w-auto">
                                Cari
                            </Button>
                        </form>
                    </CardBody>
                </Card>

                <DataTable
                    label="Daftar destinasi"
                    footer={<Pagination paginator={destinations} noun="destinasi" />}
                >
                    <thead>
                        <tr className="border-b border-secondary">
                            <Th>Destinasi</Th>
                            <Th>Zona</Th>
                            <Th>Kategori</Th>
                            <Th>Tiket</Th>
                            <Th align="right">Aksi</Th>
                        </tr>
                    </thead>
                    <TableBody>
                        {rows.length > 0 ? (
                            rows.map((destination) => (
                                <TableRow key={destination.id}>
                                    <Td>
                                        <div className="flex items-center gap-3">
                                            {destination.thumbnail_url ? (
                                                <img
                                                    src={destination.thumbnail_url}
                                                    alt={destination.name}
                                                    className="h-12 w-12 shrink-0 rounded-control object-cover"
                                                />
                                            ) : (
                                                <div
                                                    aria-hidden="true"
                                                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-secondary text-paragraph"
                                                >
                                                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="font-medium text-headline">{destination.name}</p>
                                                <p className="max-w-xs truncate text-sm text-paragraph">{destination.address}</p>
                                            </div>
                                        </div>
                                    </Td>
                                    <Td>{destination.zone?.name || '-'}</Td>
                                    <Td>
                                        <Badge tone="brand">{destination.category?.name || '-'}</Badge>
                                    </Td>
                                    <Td className="tabular-nums">{destination.ticket_variants_count || 0} varian</Td>
                                    <Td align="right">
                                        <div className="flex items-center justify-end gap-1">
                                            <RowAction href={route('admin.destinations.show', destination.id)} label={`Lihat ${destination.name}`}>
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </RowAction>
                                            <RowAction href={route('admin.destinations.edit', destination.id)} label={`Edit ${destination.name}`}>
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </RowAction>
                                            <RowButton label={`Hapus ${destination.name}`} danger onClick={() => handleDelete(destination.id, destination.name)}>
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </RowButton>
                                        </div>
                                    </Td>
                                </TableRow>
                            ))
                        ) : (
                            <TableEmpty colSpan={5}>Belum ada destinasi</TableEmpty>
                        )}
                    </TableBody>
                </DataTable>
            </div>
        </AdminLayout>
    );
}
