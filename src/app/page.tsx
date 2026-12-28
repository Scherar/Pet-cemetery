import Link from 'next/link';
import { Cemetery } from '@/components/Cemetery';
import { publicGraves } from '@/server/domain';
import { pinsFor } from '@/server/pins';
import { currentUser } from '@/server/auth';
import { de } from '@/i18n/de';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const u = await currentUser();
  const pins = pinsFor(publicGraves(), () => ({ isOwner: false, isAdmin: false }));
  return (
    <div className="space-y-10">
      <section className="mx-auto max-w-3xl pt-8 text-center">
        <div className="eyebrow">Virtueller Gedenkort</div>
        <h1 className="mt-5 font-serif text-5xl leading-[1.04] sm:text-7xl">{de.tagline}</h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-[var(--muted)]">Bilder, Worte und eine Kerze am Todestag. Ohne Eile.</p>
        <p className="mt-8 flex flex-wrap items-center justify-center gap-6">
          {u ? <Link className="btn" href="/konto">Mein Bereich</Link> : <Link className="btn" href="/registrieren">Gedenkort anlegen</Link>}
          <a className="lnk" href="#friedhof">Friedhof ansehen →</a>
        </p>
      </section>
      <section id="friedhof" aria-label="Friedhof"><Cemetery pins={pins} /></section>
      <ul className="mx-auto grid max-w-3xl gap-6 text-sm text-[var(--muted)] sm:grid-cols-3">
        <li className="hr pt-3">Bilder und Videos</li><li className="hr pt-3">Rückblick mit Musik</li><li className="hr pt-3">Erinnerung am Todestag</li>
      </ul>
    </div>
  );
}
