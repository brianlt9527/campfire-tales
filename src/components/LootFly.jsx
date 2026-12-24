import React from 'react';
import { uiText } from '../data/packs';

/** Supply tile: one of each action card flies from the question into the camper's hands. */
export default function LootFly({ lang }) {
  return (
    <div className="loot-fly" aria-hidden="true">
      <span className="is-burn">{uiText(lang, '燒', 'Burn')}</span>
      <span className="is-reverse">{uiText(lang, '彈', 'Pass')}</span>
      <span className="is-dig">{uiText(lang, '問', 'Ask')}</span>
      <b>+1</b>
    </div>
  );
}
