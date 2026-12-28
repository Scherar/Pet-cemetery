'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GraveCard, type CardData } from './GraveCard';
import { SCENE } from '@/lib/config';

export interface Pin { id: number; name: string; x: number; y: number; pinUrl: string | null; candle: boolean; clickable: boolean; token?: string | null }

export function Cemetery({ pins, title = 'Der Friedhof' }: { pins: Pin[]; title?: string }) {
  const [sel, setSel] = useState<Pin | null>(null);
  const [data, setData] = useState<{ card: CardData; candle: boolean } | null>(null);
  const [err, setErr] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [q, setQ] = useState('');
  const [onlyCandle, setOnlyCandle] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!sel) return;
    setData(null); setErr(false);
    fetch(`/api/graves/${sel.id}/card${sel.token ? `?t=${encodeURIComponent(sel.token)}` : ''}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData).catch(() => setErr(true));
    closeRef.current?.focus();
  }, [sel]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setSel(null);
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return pins.filter((p) => (!needle || p.name.toLowerCase().includes(needle)) && (!onlyCandle || p.candle));
  }, [pins, q, onlyCandle]);

  return (
    <div>
      <div className="relative flex flex-col overflow-hidden rounded-[22px] border border-[var(--line)]">
        <div className="overflow-auto" tabIndex={0} aria-label="Friedhofsübersicht, scrollbar">
          <div className="relative" style={{ width: `max(${zoom * 100}%, ${Math.round(820 * zoom)}px)`, aspectRatio: `${SCENE.w} / ${SCENE.h}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SCENE.src} alt="Stilisierte Landschaft mit Wiesen, Wegen, Bäumen, einem Bach und Brücken" draggable={false} className="scene-img absolute inset-0 h-full w-full select-none" />
            <div className="scene-tint absolute inset-0" aria-hidden />
            {shown.map((p) => (
              <button
                key={p.id} type="button" disabled={!p.clickable} onClick={() => setSel(p)}
                aria-label={`Gedenkort von ${p.name} öffnen${p.candle ? ', eine Kerze brennt' : ''}`}
                className="pin-btn absolute -translate-x-1/2 -translate-y-1/2 text-center disabled:cursor-default"
                style={{ left: `${(p.x / SCENE.w) * 100}%`, top: `${(p.y / SCENE.h) * 100}%` }}
              >
                {p.candle && <span aria-hidden className="flame mb-1 inline-block h-[15px] w-[9px] rounded-[50%/62%_62%_38%_38%] bg-gradient-to-b from-[#ffe9b8] to-[#f0a64a] shadow-[0_0_14px_5px_rgba(240,183,104,.55)]" />}
                <span className="block">
                  {p.pinUrl
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={p.pinUrl} alt="" className="pinphoto mx-auto h-10 w-10 sm:h-11 sm:w-11" />
                    : <i className={`ring${p.candle ? ' on' : ''}`} />}
                </span>
                <span className="pinname" style={p.candle ? { color: '#f2c88f' } : undefined}>{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="panel order-first m-3 p-4 sm:absolute sm:left-5 sm:top-5 sm:order-none sm:m-0 sm:w-[270px] sm:p-5">
          <div className="flex items-baseline justify-between gap-3 sm:block"><div className="eyebrow">{title}</div>
          <div className="font-serif text-[28px] leading-none">{shown.length} {shown.length === 1 ? 'Gedenkort' : 'Gedenkorte'}</div></div>
          <label htmlFor="suche" className="sr-only">Name suchen</label>
          <input id="suche" className="field mt-3 !min-h-[40px] !py-1.5 text-[15px]" placeholder="Name suchen" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="mt-3 flex gap-2" role="group" aria-label="Filter">
            <button type="button" aria-pressed={!onlyCandle} onClick={() => setOnlyCandle(false)} className={`pill ${!onlyCandle ? 'text-[var(--accent)] !border-[rgba(125,212,192,.55)]' : 'text-[var(--muted)]'}`}>Alle</button>
            <button type="button" aria-pressed={onlyCandle} onClick={() => setOnlyCandle(true)} className={`pill ${onlyCandle ? 'text-[var(--accent)] !border-[rgba(125,212,192,.55)]' : 'text-[var(--muted)]'}`}>Mit Kerze</button>
          </div>
        </div>

        <div className="panel absolute bottom-3 right-3 flex flex-col overflow-hidden !rounded-xl sm:bottom-5 sm:right-5" aria-label="Ansicht">
          <button type="button" className="grid h-10 w-10 place-items-center text-xl" onClick={() => setZoom((z) => Math.min(2, z + 0.25))} aria-label="Vergrößern">+</button>
          <button type="button" className="hr grid h-10 w-10 place-items-center text-xl" onClick={() => setZoom((z) => Math.max(1, z - 0.25))} aria-label="Verkleinern">−</button>
        </div>
      </div>
      {pins.length === 0 && <p className="mt-3 text-[var(--muted)]">Noch ruht hier niemand. Der erste Gedenkort wird hier erscheinen.</p>}
      {sel && (
        <div role="dialog" aria-modal="true" aria-label={`Gedenkort ${sel.name}`} className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 sm:items-stretch sm:justify-end" onClick={() => setSel(null)}>
          <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-[24px] border border-[var(--line)] bg-[#12302b] p-6 sm:max-h-none sm:max-w-md sm:rounded-none sm:border-y-0 sm:border-r-0" onClick={(e) => e.stopPropagation()}>
            <button ref={closeRef} type="button" className="smallcaps mb-4" onClick={() => setSel(null)}>← Schließen</button>
            {err && <p>Dieser Gedenkort ist nicht verfügbar.</p>}
            {!data && !err && <p className="text-[var(--muted)]">Wird geladen …</p>}
            {data && (<>
              <GraveCard card={data.card} candle={data.candle} token={sel.token} />
              <p className="mt-6"><a className="lnk text-sm" href={`/grab/${sel.id}${sel.token ? `?t=${sel.token}` : ''}`}>Eigene Seite zum Teilen öffnen →</a></p>
            </>)}
          </div>
        </div>
      )}
    </div>
  );
}
