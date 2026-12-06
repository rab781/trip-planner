import { Head, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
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

export default function Index({ categories }) {
    const { flash } = usePage().props;

    const handleDelete = (id, name, destinationsCount) => {
        if (destinationsCount > 0) {
            alert(`Kategori "${name}" tidak dapat dihapus karena masih memiliki ${destinationsCount} destinasi`);
            return;
        }
        if (confirm(`Yakin ingin menghapus kategori "${name}"?`)) {
            router.delete(route('admin.categories.destroy', id));
        }
    };

    const rows = categories?.data || [];

    return (
        <AdminLayout>
            <Head title="Kelola Kategori" />

            <div className="space-y-6">
                <PageHeader
                    title="Kategori"
                    description="Kelola kategori destinasi wisata"
                    action={
                        <AdminLinkButton href={route('admin.categories.create')}>
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Tambah Kategori
                        </AdminLinkButton>
                    }
                />

                <Flash flash={flash} />

                <DataTable
                    label="Daftar kategori"
                    footer={<Pagination paginator={categories} noun="kategori" />}
                >
                    <thead>
                        <tr className="border-b border-secondary">
                            <Th>Kategori</Th>
                            <Th>Ikon</Th>
                            <Th>Destinasi</Th>
                            <Th align="right">Aksi</Th>
                        </tr>
                    </thead>
                    <TableBody>
                        {rows.length > 0 ? (
                            rows.map((category) => (
                                <TableRow key={category.id}>
                                    <Td>
                                        <div className="min-w-0">
                                            <p className="font-medium text-headline">{category.name}</p>
                                            {category.description && (
                                                <p className="max-w-xs truncate text-sm text-paragraph">{category.description}</p>
                                            )}
                                        </div>
                                    </Td>
                                    <Td className="text-2xl">
                                        <span aria-hidden="true">{category.icon || '📍'}</span>
                                    </Td>
                                    <Td className="tabular-nums">{category.destinations_count || 0} destinasi</Td>
                                    <Td align="right">
                                        <div className="flex items-center justify-end gap-1">
                                            <RowAction href={route('admin.categories.edit', category.id)} label={`Edit ${category.name}`}>
                                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </RowAction>
                                            <RowButton
                                                label={category.destinations_count > 0 ? `${category.name} tidak dapat dihapus` : `Hapus ${category.name}`}
                                                danger
                                                disabled={category.destinations_count > 0}
                                                onClick={() => handleDelete(category.id, category.name, category.destinations_count)}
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
                            <TableEmpty colSpan={4}>Belum ada kategori</TableEmpty>
                        )}
                    </TableBody>
                </DataTable>
            </div>
        </AdminLayout>
    );
}
