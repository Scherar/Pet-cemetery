'use client';
import { useState } from 'react';
import { Candle } from './Candle';

export interface CardData {
  id: number; name: string; species: string; breed: string | null; birth_date: string | null; death_date: string | null;
  memo: string | null; owner_name: string | null; pinUrl: string | null;
  media: { id: number; kind: string; caption: string | null; alt: string | null }[];
}
const fmt = (d: string | null) => (d ? new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }) : null);

export function GraveCard({ card, candle, token, variant = 'sheet' }: { card: CardData; candle: boolean; token?: string | null; variant?: 'sheet' | 'page' }) {
  const [open, setOpen] = useState<number | null>(null);
  const q = token ? `?t=${encodeURIComponent(token)}` : '';
  const cur = card.media.find((m) => m.id === open);
  const page = variant === 'page';
  const dates = [fmt(card.birth_date), fmt(card.death_date)].filter(Boolean).join(' – ');
  const meta = [card.species, card.breed].filter(Boolean).join(' · ');
  const avatar = card.pinUrl
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={card.pinUrl} alt="" className={`rounded-full border border-[var(--line2)] object-cover ${page ? 'h-36 w-36' : 'h-20 w-20'}`} />
    : <div aria-hidden className={`grid place-items-center rounded-full border border-[var(--line2)] bg-gradient-to-br from-[#2c4a45] to-[#18312d] font-serif text-[var(--ink2)] ${page ? 'h-36 w-36 text-5xl' : 'h-20 w-20 text-3xl'}`}>{card.name.slice(0, 1)}</div>;
  return (
    <article className={page ? 'space-y-6 text-center' : 'space-y-5'}>
      <header className={page ? 'flex flex-col items-center gap-4' : 'flex items-center gap-4'}>
        <div className="relative shrink-0">{avatar}{page && candle && <span className="absolute -right-8 bottom-3"><Candle size={22} /></span>}</div>
        <div className="flex-1">
          <h2 className={`font-serif leading-none ${page ? 'text-6xl' : 'text-4xl'}`}>{card.name}</h2>
          {(meta || dates) && <p className="smallcaps mt-2">{[meta, dates].filter(Boolean).join(' · ')}</p>}
        </div>
        {!page && candle && <Candle />}
      </header>
      {card.memo && <p className={`whitespace-pre-line font-serif italic leading-relaxed text-[var(--ink2)] ${page ? 'mx-auto max-w-xl text-2xl' : 'text-xl'}`}>{card.memo}</p>}
      {card.owner_name && <p className="text-sm text-[var(--muted)]">In Liebe, {card.owner_name}</p>}
      {card.media.length > 0 && (
        <ul className={page ? 'mx-auto flex max-w-xl flex-wrap justify-center gap-2.5' : 'grid grid-cols-3 gap-2.5'}>
          {card.media.map((m) => (
            <li key={m.id} className={page ? 'w-[7.5rem]' : ''}>
              <button type="button" onClick={() => setOpen(m.id)} className="block aspect-square w-full overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--card)]" aria-label={m.alt || m.caption || `${m.kind === 'video' ? 'Video' : 'Bild'} öffnen`}>
                {m.kind === 'image'
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={`/api/media/${m.id}${q}`} alt={m.alt ?? ''} loading="lazy" className="h-full w-full object-cover" />
                  : <span className="grid h-full place-items-center text-sm text-[var(--muted)]">▶ Video</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {cur && (
        <div role="dialog" aria-modal="true" aria-label="Bildansicht" className="fixed inset-0 z-50 grid place-items-center bg-[#06120f]/90 p-4" onClick={() => setOpen(null)} onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}>
          <button type="button" autoFocus onClick={() => setOpen(null)} className="btn btn-quiet absolute right-4 top-4">Schließen</button>
          <div onClick={(e) => e.stopPropagation()} className="max-h-full max-w-3xl">
            {cur.kind === 'image'
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={`/api/media/${cur.id}${q}`} alt={cur.alt ?? ''} className="max-h-[80vh] rounded-[10px]" />
              : <video src={`/api/media/${cur.id}${q}`} controls className="max-h-[80vh] rounded-[10px]" />}
            {cur.caption && <p className="mt-2 text-center text-white">{cur.caption}</p>}
          </div>
        </div>
      )}
    </article>
  );
}
