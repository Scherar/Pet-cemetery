import type { Config } from 'tailwindcss';
export default { content: ['./src/**/*.{ts,tsx}'], theme: { extend: { fontFamily: { serif: ['var(--font-serif)'], sans: ['var(--font-sans)'] } } }, plugins: [] } satisfies Config;
