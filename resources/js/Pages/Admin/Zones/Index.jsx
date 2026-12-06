import { Head, Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Card, { CardBody } from '@/Components/UI/Card';
import Select from '@/Components/UI/Select';
import {
    AdminLinkButton,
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

export default function Index({ zones, cities, filters }) {
    const { flash } = usePage().props;

    const handleFilter = (cityId) => {
        router.get(route('admin.zones.index'), { city_id: cityId }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleDelete = (id, name, destinationsCount) => {
        if (destinationsCount > 0) {
            alert(`Zona "${name}" tidak dapat dihapus karena masih memiliki ${destinationsCount} destinasi`);
            return;
        }
        if (confirm(`Yakin ingin menghapus zona "${name}"?`)) {
            router.delete(route('admin.zones.destroy', id));
        }
    };

    const rows = zones?.data || [];

    return (
        <AdminLayout>
            <Head title="Kelola Zona" />

            <div className="space-y-6">
                <PageHeader
                    title="Zona"
                    description="Kelola zona/wilayah destinasi wisata"
                    action={
                        <AdminLinkButton href={route('admin.zones.create')}>
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Tambah Zona
                        </AdminLinkButton>
                    }
                />

                <Flash flash={flash} />

                <Card>
                    <CardBody className="py-4">
                        <div className="sm:w-72">
                            <Select
                                label="Filter kota"
                                value={filters?.city_id || ''}
                                onChange={(e) => handleFilter(e.target.value)}
                            >
                                <option value="">Semua Kota</option>
                                {cities?.map((city) => (
                                    <option key={city.id} value={city.id}>{city.name}</option>
                                ))}
                            </Select>
                        </div>
                    </CardBody>
                </Card>

                <DataTable
                    label="Daftar zona"
                    footer={<Pagination paginator={zones} noun="zona" />}
                >
                    <thead>
                        <tr className="border-b border-secondary">
                            <Th>Zona</Th>
                            <Th>Kota</Th>
                            <Th>Koordinat</Th>
                            <Th>Destinasi</Th>
                            <Th align="right">Aksi</Th>
                        </tr>
                    </thead>
                    <TableBody>
                        {rows.length > 0 ? (
                            rows.map((zone) => (
                                <TableRow key={zone.id}>
                                    <Td>
                                        <div className="min-w-0">
                                            <p className="font-medium text-headline">{zone.name}</p>
                                            {zone.description && (
                                                <p className="max-w-xs truncate text-sm text-paragraph">{zone.description}</p>
                                            )}
                                        </div>
                                    </Td>
                                    <Td>{zone.city?.name || '-'}</Td>
                                    <Td>
                                        {zone.center_latitude && zone.center_longitude ? (
                                            <span className="font-mono text-xs tabular-nums">
                                                {Number(zone.center_latitude).toFixed(4)}, {Number(zone.center_longitude).toFixed(4)}
                                            </span>
                                        ) : (
                                            <span>-</span>
                                        )}
                                    </Td>
                                    <Td className="tabular-nums">{zone.destinations_count || 0} destinasi</Td>
                                    <Td align="right">
                                        <div className="flex items-center justify-end gap-1">
                                            <RowAction href={route('admin.zones.show', zone.id)} label={`Lihat ${zone.name}`}>
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </RowAction>
                                            <RowAction href={route('admin.zones.edit', zone.id)} label={`Edit ${zone.name}`}>
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </RowAction>
                                            <RowButton
                                                label={zone.destinations_count > 0 ? `${zone.name} tidak dapat dihapus` : `Hapus ${zone.name}`}
                                                danger
                                                disabled={zone.destinations_count > 0}
                                                onClick={() => handleDelete(zone.id, zone.name, zone.destinations_count)}
                                            >
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </RowButton>
                                        </div>
                                    </Td>
                                </TableRow>
                            ))
                        ) : (
                            <TableEmpty colSpan={5}>Belum ada zona</TableEmpty>
                        )}
                    </TableBody>
                </DataTable>
            </div>
        </AdminLayout>
    );
}
