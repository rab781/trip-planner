import Wordmark from '@/Components/Wordmark';
import Card, { CardBody } from '@/Components/UI/Card';
import { ThemeToggle } from '@/Components/UI/ThemeToggle';

/**
 * Layout untuk halaman auth (login, register, lupa/reset password, verifikasi).
 * Logo di atas, kartu form di tengah, toggle tema di pojok kanan atas.
 */
export default function GuestLayout({ children }) {
    return (
        <div className="relative flex min-h-screen flex-col items-center bg-background px-4 pb-10 pt-6 transition-colors duration-300 sm:justify-center sm:pt-0">
            <div className="absolute end-4 top-4">
                <ThemeToggle size="md" />
            </div>

            <Wordmark className="mb-6" />

            <Card className="w-full overflow-hidden sm:max-w-md">
                <CardBody>{children}</CardBody>
            </Card>
        </div>
    );
}
