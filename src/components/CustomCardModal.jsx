import React, { useState } from 'react';
import { X, RotateCcw, PlusCircle, Trash2 } from 'lucide-react';
import { LEVELS, uiText } from '../data/packs';
import { loadSeenIds } from '../engine/deckEngine';

/**
 * Clean Offline Custom Card Creator + Anti-Repeat Deck History Manager (Zero Emojis)
 */
export default function CustomCardModal({
  lang,
  customCards,
  onAddCustomCard,
  onDeleteCustomCard,
  onResetSeenHistory,
  onClose,
}) {
  const [zh, setZh] = useState('');
  const [en, setEn] = useState('');
  const [level, setLevel] = useState(2);
  const [minPlayers, setMinPlayers] = useState(2);
  const [digZh, setDigZh] = useState('');

  const seenCount = loadSeenIds().length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!zh.trim() && !en.trim()) return;
    onAddCustomCard({
      zh: zh.trim() || en.trim(),
      en: en.trim() || zh.trim(),
      level: Number(level),
      pack: 'classic',
      minPlayers: Number(minPlayers),
      digDeeperZh: digZh.trim(),
    });
    setZh('');
    setEn('');
    setDigZh('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {uiText(lang, '自訂卡與牌庫', 'Custom Deck')}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Deck Anti-Repeat Status */}
        <div className="deck-memory-row">
          <span>
            {uiText(lang, `已抽 ${seenCount} 張（自動避開重覆）`, `${seenCount} cards seen`)}
          </span>
          <button
            id="reset-seen-btn"
            type="button"
            className="icon-btn"
            style={{ height: 30, fontSize: 12 }}
            onClick={onResetSeenHistory}
          >
            <RotateCcw size={13} />
            <span>{uiText(lang, '重置', 'Reset')}</span>
          </button>
        </div>

        {/* Add Custom Card Form */}
        <form onSubmit={handleSubmit} className="custom-form">
          <div>
            <label className="field-label" htmlFor="custom-zh">
              {uiText(lang, '問題（中文）', 'Question (Chinese)')}
            </label>
            <textarea
              id="custom-zh"
              className="field-textarea"
              value={zh}
              onChange={(e) => setZh(e.target.value)}
              placeholder={uiText(lang, '輸入你想問大家嘅話題…', 'Write your question…')}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="custom-en">
              {uiText(lang, '英文（選填）', 'English (Optional)')}
            </label>
            <input
              id="custom-en"
              className="field-input"
              value={en}
              onChange={(e) => setEn(e.target.value)}
              placeholder="Optional English version…"
            />
          </div>

          <div className="field-row-2">
            <div>
              <label className="field-label" htmlFor="custom-level">
                {uiText(lang, '深度', 'Level')}
              </label>
              <select
                id="custom-level"
                className="field-select"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                {LEVELS.map((lv) => (
                  <option key={lv.level} value={lv.level} style={{ background: '#211a15' }}>
                    Lv.{lv.level} {uiText(lang, lv.shortZh, lv.shortEn)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="custom-min-players">
                {uiText(lang, '人數', 'Players')}
              </label>
              <select
                id="custom-min-players"
                className="field-select"
                value={minPlayers}
                onChange={(e) => setMinPlayers(e.target.value)}
              >
                <option value={2} style={{ background: '#211a15' }}>
                  {uiText(lang, '2人以上', '2+ Players')}
                </option>
                <option value={3} style={{ background: '#211a15' }}>
                  {uiText(lang, '3人以上', '3+ Only')}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="custom-dig">
              {uiText(lang, '追問句（選填）', 'Follow-up (Optional)')}
            </label>
            <input
              id="custom-dig"
              className="field-input"
              value={digZh}
              onChange={(e) => setDigZh(e.target.value)}
              placeholder={uiText(lang, '點解你會咁諗？', 'Why do you feel that way?')}
            />
          </div>

          <button
            id="save-custom-card-btn"
            type="submit"
            className="primary-cta"
            style={{ padding: '12px 16px', fontSize: 14.5 }}
          >
            <PlusCircle size={17} />
            <span>{uiText(lang, '加入離線牌庫', 'Add Card')}</span>
          </button>
        </form>

        {customCards.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="field-label" style={{ marginBottom: 0 }}>
              {uiText(lang, `自訂卡 (${customCards.length})`, `Custom Cards (${customCards.length})`)}
            </div>
            {customCards.map((c) => (
              <div key={c.id} className="custom-card-item">
                <div>
                  <div style={{ fontWeight: 700, color: '#fff4e3' }}>
                    Lv.{c.level} · {c.zh}
                  </div>
                  {c.en && c.en !== c.zh && (
                    <div style={{ color: '#c7b69f', marginTop: 2 }}>{c.en}</div>
                  )}
                </div>
                <button
                  type="button"
                  className="danger-link"
                  onClick={() => onDeleteCustomCard(c.id)}
                  aria-label="Delete custom card"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
