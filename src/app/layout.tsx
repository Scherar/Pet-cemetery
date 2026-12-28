import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource/jost/latin-300.css';
import '@fontsource/jost/latin-400.css';
import '@fontsource/jost/latin-500.css';
import '@fontsource/cormorant-garamond/latin-300.css';
import '@fontsource/cormorant-garamond/latin-300-italic.css';
import '@fontsource/cormorant-garamond/latin-400.css';
import './globals.css';
import { currentUser } from '@/server/auth';
import { logout } from './actions';
import { de } from '@/i18n/de';

export const viewport = { themeColor: '#0f2320' };

export const metadata: Metadata = {
  title: { default: de.brand, template: `%s · ${de.brand}` }, description: de.tagline,
  metadataBase: new URL(process.env.APP_URL ?? 'http://localhost:3000'),
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  return (
    <html lang="de">
      <body className="min-h-screen">
        <a href="#inhalt" className="sr-only focus:not-sr-only">Zum Inhalt springen</a>
        <header className="mx-auto max-w-5xl px-4 pb-2 pt-8 text-center">
          <Link href="/" className="font-serif text-3xl">{de.brand}</Link>
          <nav className="mt-3 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-sm text-[var(--muted)]" aria-label="Hauptnavigation">
            <Link href="/">Friedhof</Link>
            {u ? (<>
              <Link href="/konto">Mein Bereich</Link>
              {u.isAdmin && <Link href="/admin">Prüfung</Link>}
              <form action={logout}><button>Abmelden</button></form>
            </>) : (<>
              <Link href="/anmelden">Anmelden</Link>
              <Link href="/registrieren" className="text-[var(--accent)]">Registrieren</Link>
            </>)}
          </nav>
        </header>
        <main id="inhalt" className="mx-auto max-w-5xl px-4 pb-20 pt-6">{children}</main>
        <footer className="mx-auto max-w-5xl border-t border-[var(--line)] px-4 py-8 text-sm text-[var(--muted)]">
          <p>{de.fictionNote}</p>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/kuendigen" className="text-[var(--ink2)] underline">Verträge hier kündigen</Link><Link href="/impressum">Impressum</Link><Link href="/datenschutz">Datenschutz</Link><Link href="/agb">AGB</Link><Link href="/widerruf">Widerruf</Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
