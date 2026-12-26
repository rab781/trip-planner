import { useLayoutEffect } from 'react';

/**
 * Gerak halaman utama (GSAP).
 *
 * - Pembuka: judul muncul per kata, lalu teks dan daftar zona.
 * - Papan jadwal: baris muncul berurutan satu kali saat papan terlihat.
 * - Tidak ada mesin smooth-scroll: gulir bawaan browser tetap dipakai.
 * - prefers-reduced-motion: tidak ada yang dianimasikan, keadaan akhir langsung tampil.
 * - GSAP dimuat terpisah (dynamic import) agar halaman lain tidak membayarnya.
 * - Jika GSAP gagal dimuat, konten tetap ditampilkan setelah batas waktu singkat.
 */
export default function useWelcomeMotion(scopeRef) {
    useLayoutEffect(() => {
        const scope = scopeRef.current;
        if (!scope) return undefined;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        let cancelled = false;
        let ctx = null;
        let split = null;

        scope.setAttribute('data-motion', 'pending');
        const failSafe = window.setTimeout(() => scope.removeAttribute('data-motion'), 3000);

        (async () => {
            try {
                const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
                    import('gsap'),
                    import('gsap/ScrollTrigger'),
                    import('gsap/SplitText'),
                ]);
                if (cancelled) return;
                gsap.registerPlugin(ScrollTrigger, SplitText);

                // Pecah judul setelah huruf siap, supaya pemenggalan baris tepat.
                if (document.fonts?.ready) await document.fonts.ready;
                if (cancelled) return;

                ctx = gsap.context(() => {
                    const q = gsap.utils.selector(scope);
                    const heading = q('[data-intro="heading"]')[0];

                    // aria: 'auto' menjaga nama aksesibel judul tetap utuh.
                    split = heading
                        ? SplitText.create(heading, { type: 'words', aria: 'auto', wordsClass: 'intro-word' })
                        : null;

                    const copy = q('[data-intro="copy"]');
                    const rows = q('[data-board-row]');

                    // Keadaan awal dipasang lewat GSAP, baru atribut penyembunyi dilepas.
                    if (split) gsap.set(split.words, { autoAlpha: 0, yPercent: 40 });
                    gsap.set(copy, { autoAlpha: 0, y: 12 });
                    gsap.set(rows, { autoAlpha: 0, x: -10 });
                    scope.removeAttribute('data-motion');
                    window.clearTimeout(failSafe);

                    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
                    if (split) tl.to(split.words, { autoAlpha: 1, yPercent: 0, duration: 0.7, stagger: 0.06 }, 0);
                    tl.to(copy, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, '-=0.4');

                    const board = q('[data-board]')[0];
                    if (board && rows.length) {
                        gsap.to(rows, {
                            autoAlpha: 1,
                            x: 0,
                            duration: 0.5,
                            ease: 'power2.out',
                            stagger: 0.14,
                            scrollTrigger: { trigger: board, start: 'top 75%', once: true },
                        });
                    }
                }, scope);

                ScrollTrigger.refresh();
            } catch {
                // GSAP tidak termuat: tampilkan konten apa adanya.
                scope.removeAttribute('data-motion');
            }
        })();

        return () => {
            cancelled = true;
            window.clearTimeout(failSafe);
            scope.removeAttribute('data-motion');
            ctx?.revert();
            split?.revert();
        };
    }, [scopeRef]);
}
