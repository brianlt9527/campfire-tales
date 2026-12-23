# 深夜營火會 · Campfire Tales 🔥🦊

一款專為 **一部手機放檯中間共享** 而設嘅中英雙語話題棋盤與深談卡牌 Web App（PWA）— 由輕鬆破冰（Lv.1）漸進升溫至星空 Deep Talk（Lv.4），**100% 支援離線遊玩**、零後端依賴。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbrianlt9527%2Fcampfire-tales)

## 特色功能 Features

* **手繪「深夜營火」視覺與動畫**：手繪森林營火場景、6 隻可愛森林動物公仔（狐狸、柴犬、水豚、貓頭鷹、熊仔、兔仔）、復古金箔卡背、3D 翻牌、木骰翻滾、公仔逐格跳躍、飄浮火星與隨深度變化嘅 4 段動態夜空（暮光 → 微醺 → 繁星 → 翡翠極光）。
* **絕非固定 SOP**：內置 400 張中英雙語話題卡（連 800 句專屬追問）+ 60 張互動小挑戰，合共 460 張原創卡；採用無偏隨機洗牌並以 `localStorage` 記憶最近 1,000 張已抽卡牌避免重覆；棋盤模式每次開局隨機生成 12 格事件佈局。
* **2 人精準篩選（2–8 人）**：2 人模式自動隱藏「3-2-1 齊齊指人」等 3 人以上群體卡，並解鎖 2 人專屬默契／情侶話題。
* **雙模式自由切換 + 打直/打橫雙佈局**：
  * **棋盤旅程模式**：漸進升溫（Lv.1→4）或自由揀 Lv，擲骰觸發話題、破冰挑戰、道具補給、加柴升溫、星夜深潛。
  * **純卡深談模式**：直入抽卡 + 無限功能卡（**換題 Pass**、**追問卡 Dig Deeper**、**反彈卡 Reverse**）+ **共鳴貼紙**。
* **中英雙語（中 / 雙語 / EN）** ＋ **自訂話題卡（離線儲存）** ＋ **純離線 Web Audio 音效**。

## 手機離線安裝方法（PWA）

1. 用手機瀏覽器打開你嘅 Vercel 網址（iPhone 用 **Safari**；Android 用 **Chrome**）。
2. **iOS**：撳底部「分享」→「加至主畫面（Add to Home Screen）」。
3. **Android**：撳右上選單 →「安裝應用程式（Install App）」。
4. 首次打開完成緩存後，開飛行模式或去露營無訊號都完全玩到！

## 本機開發 Local Development

```bash
npm install
npm run dev
```

打包生產版本（自動將所有打包資源及插畫寫入 `dist/sw.js` 離線緩存清單）：

```bash
npm run build
npm run preview
```
