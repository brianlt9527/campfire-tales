import React, { useState } from 'react';
import { LEVELS, uiText } from '../data/packs';
import { loadSeenIds } from '../engine/deckEngine';
import { CloseIcon } from './TileGlyph';

/**
 * Paper-Cut Custom Card Creator + Anti-Repeat Deck History Manager
 * Preserves existing offline localStorage schema cleanly (PLAN.md §2 & §4.5).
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
    <div
      className="paper-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-sheet-title"
    >
      <button
        type="button"
        className="paper-sheet-scrim"
        aria-label={uiText(lang, '關閉自訂卡', 'Close custom cards')}
        onClick={onClose}
      />
      <div className="paper-sheet">
        <div className="paper-sheet-head">
          <h2 id="custom-sheet-title" className="paper-sheet-title">
            {uiText(lang, '自訂卡與牌庫', 'Custom Cards')}
          </h2>
          <button
            type="button"
            className="paper-sheet-close"
            onClick={onClose}
            aria-label={uiText(lang, '關閉', 'Close')}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="paper-sheet-scroll">
          {/* Deck Anti-Repeat Status */}
          <div className="paper-memory-row">
            <span>
              {uiText(lang, `已抽 ${seenCount} 張（自動避開重覆）`, `${seenCount} cards seen`)}
            </span>
            <button
              id="reset-seen-btn"
              type="button"
              className="paper-mini-btn"
              onClick={onResetSeenHistory}
            >
              {uiText(lang, '重置記錄', 'Reset')}
            </button>
          </div>

          {/* Add Custom Card Form */}
          <form onSubmit={handleSubmit} className="paper-custom-form">
            <div>
              <label className="paper-field-label" htmlFor="custom-zh">
                {uiText(lang, '問題（中文）', 'Question (Chinese)')}
              </label>
              <textarea
                id="custom-zh"
                className="paper-field-textarea"
                value={zh}
                onChange={(e) => setZh(e.target.value)}
                placeholder={uiText(lang, '輸入你想問大家嘅話題…', 'Write your question…')}
              />
            </div>

            <div>
              <label className="paper-field-label" htmlFor="custom-en">
                {uiText(lang, '英文（選填）', 'English (Optional)')}
              </label>
              <input
                id="custom-en"
                className="paper-field-input"
                value={en}
                onChange={(e) => setEn(e.target.value)}
                placeholder="Optional English version…"
              />
            </div>

            <div className="paper-field-row-2">
              <div>
                <label className="paper-field-label" htmlFor="custom-level">
                  {uiText(lang, '深度', 'Level')}
                </label>
                <select
                  id="custom-level"
                  className="paper-field-select"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  {LEVELS.map((lv) => (
                    <option key={lv.level} value={lv.level}>
                      Lv.{lv.level} {uiText(lang, lv.shortZh, lv.shortEn)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="paper-field-label" htmlFor="custom-min-players">
                  {uiText(lang, '人數', 'Players')}
                </label>
                <select
                  id="custom-min-players"
                  className="paper-field-select"
                  value={minPlayers}
                  onChange={(e) => setMinPlayers(e.target.value)}
                >
                  <option value={2}>{uiText(lang, '2人以上', '2+ Players')}</option>
                  <option value={3}>{uiText(lang, '3人以上', '3+ Only')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="paper-field-label" htmlFor="custom-dig">
                {uiText(lang, '追問句（選填）', 'Follow-up (Optional)')}
              </label>
              <input
                id="custom-dig"
                className="paper-field-input"
                value={digZh}
                onChange={(e) => setDigZh(e.target.value)}
                placeholder={uiText(lang, '點解你會咁諗？', 'Why do you feel that way?')}
              />
            </div>

            <button
              id="save-custom-card-btn"
              type="submit"
              className="paper-accent-btn"
            >
              {uiText(lang, '加入離線牌庫', 'Add to Offline Deck')}
            </button>
          </form>

          {customCards.length > 0 && (
            <div className="paper-custom-list">
              <div className="paper-field-label">
                {uiText(
                  lang,
                  `自訂卡 (${customCards.length})`,
                  `Custom Cards (${customCards.length})`
                )}
              </div>
              {customCards.map((c) => (
                <div key={c.id} className="paper-custom-item">
                  <div className="paper-custom-item-text">
                    <div className="paper-custom-item-zh">
                      Lv.{c.level} · {c.zh}
                    </div>
                    {c.en && c.en !== c.zh && (
                      <div className="paper-custom-item-en">{c.en}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="paper-delete-btn"
                    onClick={() => onDeleteCustomCard(c.id)}
                    aria-label={uiText(lang, '刪除自訂卡', 'Delete custom card')}
                  >
                    {uiText(lang, '刪除', 'Delete')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="paper-sheet-primary"
          onClick={onClose}
        >
          {uiText(lang, '完成', 'Done')}
        </button>
      </div>
    </div>
  );
}
