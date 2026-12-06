import Button from '@/Components/UI/Button';
import Modal from '@/Components/Modal';
import { useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';

// Panel Modal selalu berlatar putih, jadi isi dialog memakai warna terang tetap
// (bukan token) agar kontras terjaga di mode gelap juga.
const dialogInput =
    'mt-2 block h-11 w-full rounded-control border border-slate-500 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/30 focus:outline-none';
const dialogCancel =
    'inline-flex h-10 items-center justify-center rounded-control border border-slate-400 bg-white px-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100';

export default function DeleteUserForm({ className = '' }) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const passwordInput = useRef();

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const confirmUserDeletion = () => {
        setConfirmingUserDeletion(true);
    };

    const deleteUser = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);

        clearErrors();
        reset();
    };

    return (
        <section className={`space-y-6 ${className}`}>
            <header>
                <h2 className="text-h4 text-headline">Hapus akun</h2>
                <p className="mt-1 text-sm text-paragraph">
                    Setelah akun dihapus, seluruh rencana dan data di dalamnya akan dihapus permanen.
                    Unduh data yang ingin Anda simpan sebelum menghapus akun.
                </p>
            </header>

            <Button variant="danger" onClick={confirmUserDeletion}>
                Hapus akun
            </Button>

            <Modal show={confirmingUserDeletion} onClose={closeModal}>
                <form onSubmit={deleteUser} className="p-6">
                    <h2 className="text-h4 text-slate-900">
                        Yakin ingin menghapus akun?
                    </h2>

                    <p className="mt-2 text-sm text-slate-700">
                        Setelah akun dihapus, seluruh data akan hilang permanen.
                        Masukkan password Anda untuk mengonfirmasi.
                    </p>

                    <div className="mt-6">
                        <label htmlFor="password" className="text-sm font-medium text-slate-900">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            name="password"
                            ref={passwordInput}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            autoFocus
                            placeholder="Password"
                            autoComplete="current-password"
                            aria-invalid={errors.password ? true : undefined}
                            aria-describedby={errors.password ? 'password-error' : undefined}
                            className={dialogInput}
                        />

                        {errors.password && (
                            <p id="password-error" role="alert" className="mt-2 text-sm text-red-700">
                                {errors.password}
                            </p>
                        )}
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button type="button" onClick={closeModal} className={dialogCancel}>
                            Batal
                        </button>

                        <Button type="submit" variant="danger" disabled={processing}>
                            Hapus akun
                        </Button>
                    </div>
                </form>
            </Modal>
        </section>
    );
}
