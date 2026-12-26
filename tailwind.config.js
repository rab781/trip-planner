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
                sans: ['"IBM Plex Sans"', ...defaultTheme.fontFamily.sans],
                display: ['"IBM Plex Sans Condensed"', '"IBM Plex Sans"', ...defaultTheme.fontFamily.sans],
            },

            fontSize: {
                // Skala judul. 'hero' hanya untuk halaman utama.
                'hero': ['clamp(2.75rem, 1.4rem + 4.6vw, 4.75rem)', { lineHeight: '0.98', letterSpacing: '-0.02em' }],
                'h1': ['2.25rem', { lineHeight: '1.08', letterSpacing: '-0.015em' }],
                'h2': ['1.75rem', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
                'h3': ['1.375rem', { lineHeight: '1.25', letterSpacing: '-0.005em' }],
                'h4': ['1.125rem', { lineHeight: '1.3', letterSpacing: '0' }],
            },

            borderRadius: {
                // Radius bertingkat menurut peran, bukan satu nilai untuk semuanya.
                'photo': '3px',    // foto dan peta
                'control': '5px',  // tombol dan input
                'card': '6px',    // kartu dan panel
            },

            colors: {
                // Semantic tokens: nilai di-set lewat CSS variable (lihat app.css),
                // sehingga kelas yang sama berfungsi di mode terang dan gelap.
                // Format "R G B" + <alpha-value> agar modifier /opacity tetap jalan.
                background: {
                    light: '#e8ecef', // Peron
                    dark: '#0b1219',  // Malam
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
                    dark: '#243242',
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
                    light: '#0f1a24',
                    dark: '#e9eef3',
                },
                paragraph: {
                    DEFAULT: 'rgb(var(--c-paragraph) / <alpha-value>)',
                    light: '#44505c',
                    dark: '#98a7b5',
                },

                // Semantic Colors
                brand: {
                    50: '#eef4fb',
                    100: '#d8e6f6',
                    200: '#b2cdec',
                    300: '#82abdd',
                    400: '#5189cb',
                    500: '#2f6db6',
                    600: '#1a5ba7',
                    700: '#0b4f9c', // Biru rambu: aksi utama
                    800: '#0a3f7d',
                    900: '#0a305e',
                    950: '#061e3b',
                    DEFAULT: '#0b4f9c',
                },

                accent: {
                    50: '#fff8e1',
                    100: '#ffedb3',
                    200: '#ffe082',
                    300: '#ffd24d',
                    400: '#f2b705', // Kuning penanda: total dan jam
                    500: '#d99e00',
                    600: '#b38000',
                    700: '#8a6200',
                    800: '#6b4b00',
                    900: '#523a00',
                    DEFAULT: '#f2b705',
                },

                surface: {
                    light: '#f6f7f5',
                    dark: '#121c26',
                    card: '#f6f7f5',
                    'card-dark': '#121c26',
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
                'float': '0 24px 48px -24px rgba(15, 26, 36, 0.45), 0 2px 6px rgba(15, 26, 36, 0.08)',
            },
        },
    },

    plugins: [forms],
};
