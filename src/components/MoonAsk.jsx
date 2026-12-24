import React, { useEffect, useState } from 'react';
import { getMascotById } from '../data/mascots';
import { uiText } from '../data/packs';

/** The moon IS the "追問" button: tap it, the other campers pop out, tap yourself to ask. */
export default function MoonAsk({ lang, players, responderId, available, used, unlimited, busy, compact = false, onAsk }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  // Timer, not animationend: with reduced motion the animation never runs
  useEffect(() => {
    if (!closing) return undefined;
    const t = setTimeout(() => setClosing(false), 180);
    return () => clearTimeout(t);
  }, [closing]);
  const others = players.filter((p) => p.id !== responderId);
  const canAsk = available && !used && (unlimited || others.some((p) => p.hand.dig > 0));
  const show = open && canAsk && !busy;
  const close = () => {
    setOpen(false);
    setClosing(true);
  };
  const cols = others.length <= 4 ? others.length : Math.ceil(others.length / 2);
  const label = used ? uiText(lang, '已追問', 'Asked') : uiText(lang, '追問', 'Ask');

  return (
    <div className={`moon-ask ${compact ? 'is-compact' : ''}`}>
      {show && <button type="button" className="moon-ask-scrim" aria-label={uiText(lang, '收埋追問', 'Close')} onClick={close} />}
      <button
        type="button"
        id="moon-ask-btn"
        className={`moon-ask-btn ${canAsk ? 'is-ready' : ''} ${used ? 'is-used' : ''}`}
        disabled={!canAsk || busy}
        aria-expanded={show}
        aria-label={uiText(lang, '追問：揀邊個想問', 'Dig deeper: pick who asks')}
        onClick={() => (open ? close() : (setClosing(false), setOpen(true)))}
      >
        <svg aria-hidden="true" viewBox="0 0 124 124">
          <circle cx="62" cy="62" r="60" fill="#FFF1D6" opacity="0.1" />
          <circle cx="62" cy="62" r="44" fill="#FFF1D6" opacity={canAsk ? 0.26 : 0.1} />
          <path d="M74 36a28 28 0 1 0 12 40 24 24 0 0 1-12-40z" fill="#FFE4AE" opacity={canAsk ? 1 : 0.55} />
        </svg>
        {(canAsk || used) && <span className="moon-ask-label">{label}</span>}
      </button>
      {(show || closing) && (
        <div className={`moon-ask-panel ${show ? '' : 'is-closing'}`} inert={!show} role="group" aria-label={uiText(lang, '邊個想追問？', 'Who is asking?')} style={{ '--cols': cols }}>
          <b>{uiText(lang, '邊個想追問？', 'Who is asking?')}</b>
          <div className="moon-ask-grid">
            {others.map((p, i) => {
              const out = !unlimited && p.hand.dig <= 0;
              return (
                <button key={p.id} type="button" className="moon-ask-camper" disabled={out} aria-label={uiText(lang, `${p.name}追問`, `${p.name} asks`)} style={{ animationDelay: `${i * 0.035}s` }}
                  onClick={() => { close(); onAsk(p.id); }}>
                  <img src={getMascotById(p.mascotId).image} alt="" />
                  <span>{p.name}</span>
                  {!unlimited && <i>{p.hand.dig}</i>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
