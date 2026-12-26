import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',

    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['"Instrument Sans"', ...defaultTheme.fontFamily.sans],
                display: ['"Bricolage Grotesque"', '"Instrument Sans"', ...defaultTheme.fontFamily.sans],
            },

            fontSize: {
                // Skala judul. 'hero' hanya untuk halaman utama.
                'hero': ['clamp(2.5rem, 1.5rem + 4.4vw, 4.25rem)', { lineHeight: '1.02', letterSpacing: '-0.035em' }],
                'h1': ['2.25rem', { lineHeight: '1.1', letterSpacing: '-0.03em' }],
                'h2': ['1.75rem', { lineHeight: '1.15', letterSpacing: '-0.025em' }],
                'h3': ['1.375rem', { lineHeight: '1.25', letterSpacing: '-0.015em' }],
                'h4': ['1.125rem', { lineHeight: '1.3', letterSpacing: '-0.01em' }],
            },

            borderRadius: {
                // Radius bertingkat menurut peran, bukan satu nilai untuk semuanya.
                'photo': '6px',    // foto dan peta
                'control': '8px',  // tombol dan input
                'card': '10px',    // kartu dan panel
            },

            colors: {
                // Semantic tokens: nilai di-set lewat CSS variable (lihat app.css),
                // sehingga kelas yang sama berfungsi di mode terang dan gelap.
                // Format "R G B" + <alpha-value> agar modifier /opacity tetap jalan.
                background: {
                    light: '#eef2ec', // Kabut
                    dark: '#0e1a16',  // Hutan malam
                    DEFAULT: 'rgb(var(--c-bg) / <alpha-value>)',
                },

                // Token yang dipakai halaman tetapi belum pernah didefinisikan.
                // Sebelumnya kelas seperti text-headline tidak menghasilkan style.
                button: {
                    DEFAULT: 'rgb(var(--c-button) / <alpha-value>)',      // aksi utama
                    text: 'rgb(var(--c-button-text) / <alpha-value>)',    // teks di atas tombol
                },
                secondary: {
                    DEFAULT: 'rgb(var(--c-secondary) / <alpha-value>)',   // latar muted, border
                    dark: '#284038',
                },
                highlight: {
                    DEFAULT: 'rgb(var(--c-highlight) / <alpha-value>)',   // emas: status dan budget
                },
                tertiary: {
                    DEFAULT: 'rgb(var(--c-tertiary) / <alpha-value>)',    // aksi destruktif/keluar
                },
                main: 'rgb(var(--c-surface) / <alpha-value>)',

                // Teks utama dan isi (kontras AA di kedua mode)
                headline: {
                    DEFAULT: 'rgb(var(--c-headline) / <alpha-value>)',
                    light: '#14251f',
                    dark: '#eaf0ea',
                },
                paragraph: {
                    DEFAULT: 'rgb(var(--c-paragraph) / <alpha-value>)',
                    light: '#44534c',
                    dark: '#9dafa5',
                },

                // Semantic Colors
                brand: {
                    50: '#edf5f0',
                    100: '#d6e8dd',
                    200: '#b0d1be',
                    300: '#82b59a',
                    400: '#55926f',
                    500: '#3a7757',
                    600: '#2a6648',
                    700: '#1f5a43', // Hijau teh: aksi utama
                    800: '#184634',
                    900: '#123528',
                    950: '#0a2018',
                    DEFAULT: '#1f5a43',
                },

                accent: {
                    50: '#fcf7e5',
                    100: '#f8edc2',
                    200: '#f1dc8a',
                    300: '#eacb5e',
                    400: '#e2b93b', // Belerang: penanda total dan pilihan aktif
                    500: '#cfa22a',
                    600: '#ae8120',
                    700: '#8a6419',
                    800: '#6b4d17',
                    900: '#523b14',
                    DEFAULT: '#e2b93b',
                },

                surface: {
                    light: '#fbfcf8',
                    dark: '#15251f',
                    card: '#fbfcf8',
                    'card-dark': '#15251f',
                },
            },

            // Gerak: hanya yang dipakai komponen. Tidak ada animasi mengambang.
            animation: {
                'fade-in': 'fadeIn 0.3s ease-out forwards',
                'slide-up': 'slideUp 0.3s ease-out forwards',
            },

            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(100%)' },
                    '100%': { transform: 'translateY(0)' },
                },
            },

            // Hanya satu bayangan: untuk benda yang memang melayang di atas isi lain.
            boxShadow: {
                'float': '0 24px 48px -24px rgba(20, 37, 31, 0.45), 0 2px 6px rgba(20, 37, 31, 0.08)',
            },
        },
    },

    plugins: [forms],
};
