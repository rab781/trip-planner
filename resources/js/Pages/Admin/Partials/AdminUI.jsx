import { useId } from 'react';
import { Link } from '@inertiajs/react';
import Alert from '@/Components/UI/Alert';
import Card, { CardBody, CardFooter, CardHeader } from '@/Components/UI/Card';
import { FieldShell, fieldBase, fieldBorder, fieldError } from '@/Components/UI/Input';

/*
 * Bagian bersama untuk halaman admin: tabel, paginasi, halaman detail,
 * tombol-tautan, dan field yang belum ada di Components/UI (textarea, file).
 * Semua warna memakai token semantik agar AA di mode terang dan gelap.
 */

/* ---------- Tombol-tautan (Button tidak bisa dipakai untuk <Link>) ---------- */
// Kelas sama dengan Button di Components/UI: tinggi 40 px (md) atau 48 px (lg).
const linkBase =
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold ' +
    'transition-colors duration-200 ease-out select-none focus-visible:outline-offset-2';
const linkVariants = {
    primary: 'bg-button text-button-text hover:bg-button/90 active:bg-button/80',
    secondary:
        'border border-secondary bg-main text-headline hover:bg-secondary/60 active:bg-secondary',
};
const linkSizes = {
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-6 text-base',
};

export function AdminLinkButton({ href, variant = 'primary', size = 'md', className = '', children, ...props }) {
    return (
        <Link
            href={href}
            {...props}
            className={`${linkBase} ${linkVariants[variant]} ${linkSizes[size]} ${className}`}
        >
            {children}
        </Link>
    );
}

/* ---------- Ikon aksi di baris tabel (40 x 40 px) ---------- */
export function RowAction({ href, label, danger = false, children }) {
    return (
        <Link
            href={href}
            title={label}
            aria-label={label}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-control text-paragraph transition-colors duration-200 ${
                danger ? 'hover:bg-tertiary/10 hover:text-tertiary' : 'hover:bg-secondary hover:text-button'
            }`}
        >
            {children}
        </Link>
    );
}

export function RowButton({ label, danger = false, disabled = false, onClick, children }) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-control transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                danger
                    ? 'text-paragraph hover:bg-tertiary/10 hover:text-tertiary'
                    : 'text-paragraph hover:bg-secondary hover:text-button'
            }`}
        >
            {children}
        </button>
    );
}

/* ---------- Header halaman ---------- */
export function PageHeader({ back, title, description, action, leading }) {
    return (
        <div className="space-y-4">
            {back && (
                <Link
                    href={back.href}
                    className="inline-flex h-10 items-center gap-2 rounded-control px-2 text-sm font-semibold text-button transition-colors hover:bg-secondary/60"
                >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    {back.label}
                </Link>
            )}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    {leading}
                    <div className="min-w-0">
                        <h1 className="text-h3 text-headline sm:text-h2 break-words">{title}</h1>
                        {description && <p className="mt-1 text-sm text-paragraph">{description}</p>}
                    </div>
                </div>
                {action && <div className="shrink-0">{action}</div>}
            </div>
        </div>
    );
}

/* ---------- Pesan flash ---------- */
export function Flash({ flash }) {
    if (!flash?.success && !flash?.error) return null;
    return (
        <div className="space-y-3">
            {flash?.success && <Alert variant="success">{flash.success}</Alert>}
            {flash?.error && <Alert variant="error">{flash.error}</Alert>}
        </div>
    );
}

/* ---------- Kartu statistik ---------- */
export function StatCard({ label, value, icon, href }) {
    return (
        <Card className="flex flex-col">
            <CardBody className="flex flex-1 items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm text-paragraph">{label}</p>
                    <p className="mt-1 text-h2 font-bold tabular-nums text-headline">{value}</p>
                </div>
                <span
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-secondary text-button"
                >
                    {icon}
                </span>
            </CardBody>
            {href && (
                <CardFooter>
                    <Link
                        href={href}
                        className="inline-flex h-10 items-center text-sm font-semibold text-button underline-offset-4 hover:underline"
                    >
                        Lihat detail <span aria-hidden="true" className="ms-1">→</span>
                    </Link>
                </CardFooter>
            )}
        </Card>
    );
}

/* ---------- Kartu bagian (judul + isi) ---------- */
export function Section({ title, action, children, className = '' }) {
    return (
        <Card className={className}>
            <CardHeader className="flex items-center justify-between gap-3">
                <h2 className="text-h4 text-headline">{title}</h2>
                {action}
            </CardHeader>
            <CardBody>{children}</CardBody>
        </Card>
    );
}

/* ---------- Daftar detail (dl) ---------- */
export function DetailList({ children }) {
    return <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">{children}</dl>;
}

export function DetailItem({ label, children, className = '' }) {
    return (
        <div className={`min-w-0 ${className}`}>
            <dt className="text-sm text-paragraph">{label}</dt>
            <dd className="mt-1 break-words text-headline tabular-nums">{children}</dd>
        </div>
    );
}

/* ---------- Badge status ---------- */
const badgeTones = {
    neutral: 'bg-secondary text-headline',
    brand: 'bg-secondary text-button',
    success: 'bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300',
    info: 'bg-brand-50 text-brand-800 dark:bg-brand-950/40 dark:text-brand-200',
};

export function Badge({ tone = 'neutral', children }) {
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeTones[tone]}`}>
            {children}
        </span>
    );
}

/* ---------- Tabel: satu gaya untuk semua daftar admin ---------- */
export function DataTable({ label, children, footer }) {
    return (
        <Card className="overflow-hidden">
            {/* Tabel digulir horizontal di layar sempit, halaman tidak ikut melebar */}
            <div className="overflow-x-auto">
                <table className="w-full min-w-[40rem] text-sm" aria-label={label}>
                    {children}
                </table>
            </div>
            {footer}
        </Card>
    );
}

export function Th({ align = 'left', children }) {
    return (
        <th
            scope="col"
            className={`whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wider text-paragraph ${
                align === 'right' ? 'text-right' : 'text-left'
            }`}
        >
            {children}
        </th>
    );
}

export function Td({ align = 'left', className = '', children }) {
    return (
        <td className={`px-5 py-4 align-middle text-paragraph ${align === 'right' ? 'text-right' : ''} ${className}`}>
            {children}
        </td>
    );
}

export function TableBody({ children }) {
    return <tbody className="divide-y divide-secondary">{children}</tbody>;
}

export function TableRow({ children }) {
    return <tr className="transition-colors hover:bg-secondary/30">{children}</tr>;
}

export function TableEmpty({ colSpan, icon, children }) {
    return (
        <tr>
            <td colSpan={colSpan} className="px-5 py-12 text-center text-paragraph">
                {icon && (
                    <span aria-hidden="true" className="mx-auto mb-3 flex h-12 w-12 items-center justify-center text-paragraph">
                        {icon}
                    </span>
                )}
                <p>{children}</p>
            </td>
        </tr>
    );
}

/* ---------- Paginasi ---------- */
export function Pagination({ paginator, noun }) {
    if (!paginator?.links || paginator.links.length <= 3) return null;

    return (
        <nav
            aria-label="Paginasi"
            className="flex flex-col gap-3 border-t border-secondary px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
            <p className="text-sm text-paragraph">
                Menampilkan {paginator.from} - {paginator.to} dari {paginator.total} {noun}
            </p>
            <div className="flex flex-wrap gap-2">
                {paginator.links.map((link, index) => {
                    const label = link.label.replace(/&laquo;/g, '«').replace(/&raquo;/g, '»');
                    const base =
                        'inline-flex h-10 min-w-[2.5rem] items-center justify-center rounded-control px-3 text-sm font-medium transition-colors';

                    if (!link.url) {
                        return (
                            <span key={index} aria-disabled="true" className={`${base} text-paragraph opacity-50`}>
                                {label}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={index}
                            href={link.url}
                            aria-current={link.active ? 'page' : undefined}
                            className={
                                link.active
                                    ? `${base} bg-button text-button-text`
                                    : `${base} border border-secondary bg-main text-headline hover:bg-secondary/60`
                            }
                        >
                            {label}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}

/* ---------- Field yang belum ada di Components/UI ---------- */
export function Textarea({ id, label, error, hint, rows = 4, className = '', ...props }) {
    const autoId = useId();
    const fieldId = id ?? autoId;

    return (
        <FieldShell id={fieldId} label={label} error={error} hint={hint} className={className}>
            {(describedBy, invalid) => (
                <textarea
                    {...props}
                    id={fieldId}
                    rows={rows}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    className={`${fieldBase} h-auto min-h-[6.5rem] py-2.5 px-3.5 ${invalid ? fieldError : fieldBorder}`}
                />
            )}
        </FieldShell>
    );
}

export function FileInput({ id, label, error, hint, className = '', ...props }) {
    const autoId = useId();
    const fieldId = id ?? autoId;

    return (
        <FieldShell id={fieldId} label={label} error={error} hint={hint} className={className}>
            {(describedBy, invalid) => (
                <input
                    {...props}
                    type="file"
                    id={fieldId}
                    aria-invalid={invalid || undefined}
                    aria-describedby={describedBy}
                    className={`block w-full rounded-control text-sm text-paragraph file:me-4 file:inline-flex file:h-10 file:cursor-pointer file:items-center file:rounded-control file:border-0 file:bg-button file:px-4 file:text-sm file:font-semibold file:text-button-text hover:file:bg-button/90 ${
                        invalid ? 'ring-2 ring-tertiary/30' : ''
                    }`}
                />
            )}
        </FieldShell>
    );
}

/* ---------- Bagian form: kartu dengan judul dan grid field ---------- */
export function FormSection({ title, description, children }) {
    return (
        <Card>
            <CardHeader>
                <h2 className="text-h4 text-headline">{title}</h2>
                {description && <p className="mt-1 text-sm text-paragraph">{description}</p>}
            </CardHeader>
            <CardBody>{children}</CardBody>
        </Card>
    );
}

/* ---------- Footer form: Batal dan Simpan ---------- */
export function FormFooter({ cancelHref, cancelLabel = 'Batal', children }) {
    return (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <AdminLinkButton href={cancelHref} variant="secondary" size="lg" className="w-full sm:w-auto">
                {cancelLabel}
            </AdminLinkButton>
            {children}
        </div>
    );
}
