import { useLayoutEffect } from 'react';

/**
 * Gerak halaman utama (GSAP).
 *
 * - Satu rangkaian pembuka: judul per kata, foto, lembar rute, baris jadwal, garis rute.
 * - Satu gerak yang mengikuti gulir: garis di bagian "Cara kerja".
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

                    const photo = q('[data-intro="photo"]');
                    const sheet = q('[data-intro="sheet"]');
                    const rows = q('[data-intro="row"]');
                    const copy = q('[data-intro="copy"]');
                    const routeLine = q('[data-intro="routeline"]');

                    // Keadaan awal dipasang lewat GSAP, baru atribut penyembunyi dilepas.
                    if (split) gsap.set(split.words, { autoAlpha: 0, yPercent: 40 });
                    gsap.set(copy, { autoAlpha: 0, y: 14 });
                    gsap.set(photo, { clipPath: 'inset(0 0 100% 0)' });
                    gsap.set(sheet, { autoAlpha: 0, y: 36 });
                    gsap.set(rows, { autoAlpha: 0, x: -8 });
                    gsap.set(routeLine, { scaleY: 0, transformOrigin: 'top' });
                    scope.removeAttribute('data-motion');
                    window.clearTimeout(failSafe);

                    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
                    tl.to(photo, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power2.inOut' }, 0);
                    if (split) tl.to(split.words, { autoAlpha: 1, yPercent: 0, duration: 0.8, stagger: 0.06 }, 0.1);
                    tl.to(copy, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, '-=0.5');
                    tl.to(sheet, { autoAlpha: 1, y: 0, duration: 0.8 }, '-=0.6');
                    tl.to(routeLine, { scaleY: 1, duration: 1, ease: 'power1.inOut' }, '<0.1');
                    tl.to(rows, { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.18 }, '<0.1');

                    // Satu gerak yang mengikuti gulir: garis rute di "Cara kerja".
                    const steps = q('[data-steps]')[0];
                    const lines = q('[data-steps-line]');
                    if (steps && lines.length) {
                        gsap.fromTo(
                            lines,
                            { scaleX: 0, scaleY: 0 },
                            {
                                scaleX: 1,
                                scaleY: 1,
                                ease: 'none',
                                scrollTrigger: {
                                    trigger: steps,
                                    start: 'top 70%',
                                    end: 'bottom 55%',
                                    scrub: true,
                                },
                            },
                        );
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
