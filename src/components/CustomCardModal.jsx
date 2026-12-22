import React, { useState } from 'react';
import { X, RotateCcw, PlusCircle, Trash2 } from 'lucide-react';
import { LEVELS, TOPIC_PACKS, t } from '../data/packs';
import { loadSeenIds } from '../engine/deckEngine';

/**
 * Offline Custom Card Creator + Anti-Repeat Deck History Manager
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
  const [pack, setPack] = useState('classic');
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
      pack,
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
            ✍️ {t(lang, '自訂話題卡 & 防重覆紀錄', 'Custom Cards & Deck Memory')}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Deck Anti-Repeat Status */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            padding: '10px 12px',
            borderRadius: 14,
            background: 'rgba(255, 245, 230, 0.05)',
            border: '1px solid var(--line-soft)',
            fontSize: 12.5,
          }}
        >
          <span>
            🎲{' '}
            {t(
              lang,
              `已記住 ${seenCount} 張抽過嘅卡（優先抽新卡）`,
              `Remembering ${seenCount} drawn cards (prioritizing unseen)`
            )}
          </span>
          <button
            id="reset-seen-btn"
            type="button"
            className="icon-btn"
            style={{ height: 30, fontSize: 11.5 }}
            onClick={onResetSeenHistory}
          >
            <RotateCcw size={13} />
            {t(lang, '重置', 'Reset')}
          </button>
        </div>

        {/* Add Custom Card Form (Works 100% Offline via localStorage + syncs to Node API when online) */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <label className="field-label" htmlFor="custom-zh">
              {t(lang, '中文問題（必填其一）', 'Question in Chinese / Cantonese')}
            </label>
            <textarea
              id="custom-zh"
              className="field-textarea"
              value={zh}
              onChange={(e) => setZh(e.target.value)}
              placeholder="例如：講一個你哋之間最難忘嘅深夜宵夜回憶！"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="custom-en">
              {t(lang, '英文問題（選填）', 'Question in English (Optional)')}
            </label>
            <input
              id="custom-en"
              className="field-input"
              value={en}
              onChange={(e) => setEn(e.target.value)}
              placeholder="e.g. Share your favorite late-night snack memory together!"
            />
          </div>

          <div className="field-row-2">
            <div>
              <label className="field-label" htmlFor="custom-level">
                {t(lang, '深度等級 Level', 'Depth Level')}
              </label>
              <select
                id="custom-level"
                className="field-select"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                {LEVELS.map((lv) => (
                  <option key={lv.level} value={lv.level} style={{ background: '#211a15' }}>
                    {lv.icon} {lang === 'en' ? lv.shortEn : lv.shortZh}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="custom-min-players">
                {t(lang, '最少人數', 'Min Players')}
              </label>
              <select
                id="custom-min-players"
                className="field-select"
                value={minPlayers}
                onChange={(e) => setMinPlayers(e.target.value)}
              >
                <option value={2} style={{ background: '#211a15' }}>
                  {t(lang, '2 人以上都啱', '2+ Players')}
                </option>
                <option value={3} style={{ background: '#211a15' }}>
                  {t(lang, '只限 3 人以上', '3+ Group Only')}
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="custom-dig">
              {t(lang, '自訂追問卡內容（選填）', 'Custom Dig Deeper Follow-up (Optional)')}
            </label>
            <input
              id="custom-dig"
              className="field-input"
              value={digZh}
              onChange={(e) => setDigZh(e.target.value)}
              placeholder={t(lang, '例如：當時你心入面真實嘅諗法係咩？', 'e.g. What were you truly feeling in that moment?')}
            />
          </div>

          <button
            id="save-custom-card-btn"
            type="submit"
            className="primary-cta"
            style={{ padding: '12px 16px', fontSize: 14.5 }}
          >
            <PlusCircle size={17} />
            {t(lang, '加入牌庫（離線儲存）', 'Add to Offline Deck')}
          </button>
        </form>

        {/* Existing Custom Cards List */}
        {customCards.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="field-label" style={{ marginBottom: 0 }}>
              {t(lang, `已加入嘅自訂卡 (${customCards.length})`, `Your Custom Cards (${customCards.length})`)}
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
