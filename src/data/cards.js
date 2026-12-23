/**
 * Campfire Tales — Curated Bilingual Card Library (480 Topic Cards across 5 Packs × 4 Levels)
 * Packs: classic (80), friends (80), couples (160), icebreaker (80), midnight (80)
 * Levels: 1 (Icebreaker) -> 2 (Warm-Up) -> 3 (Fireside Hearts) -> 4 (Deepest Soul Talk)
 * Player Filtering:
 *   - minPlayers: 2 -> eligible for 2+ players
 *   - minPlayers: 2, maxPlayers: 2 -> 2P Duo-optimized cards
 *   - minPlayers: 3 -> Group-only cards (strictly excluded when playing with 2 players!)
 */

import { EXTRA_CLASSIC_CARDS } from './cardsExtraClassic.js';
import { EXTRA_FRIENDS_CARDS } from './cardsExtraFriends.js';
import { EXTRA_COUPLES_CARDS } from './cardsExtraCouples.js';
import { EXTRA_ICEBREAKER_CARDS } from './cardsExtraIcebreaker.js';
import { EXTRA_MIDNIGHT_CARDS } from './cardsExtraMidnight.js';

const BASE_CARDS = [
  // =========================================================================
  // PACK 1: CLASSIC CAMPFIRE (經典營火) — Lv 1 to Lv 4
  // =========================================================================
  // --- Classic Lv 1 ---
  {
    id: 'cl-1-01',
    pack: 'classic',
    level: 1,
    minPlayers: 2,
    zh: '如果聽日醒起發現自己多咗一樣「毫無用處但好搞笑」嘅超能力，你希望係咩？',
    en: 'If you woke up tomorrow with a completely useless but hilarious superpower, what would you want it to be?',
    digDeeper: [
      { zh: '你第一日有呢個能力會即刻拎去試咩？', en: 'What is the very first thing you would test it on?' },
      { zh: '你覺得身邊啲人發現咗會有咩反應？', en: 'How would the people around you react if they found out?' },
    ],
  },
  {
    id: 'cl-1-02',
    pack: 'classic',
    level: 1,
    minPlayers: 2,
    zh: '最近有冇一首你成日偷偷地無限循環播嘅歌？',
    en: 'Is there a song you have been secretly playing on repeat lately?',
    digDeeper: [
      { zh: '呢首歌令你諗起邊種氣氛或者心情？', en: 'What mood or memory does this song put you in?' },
      { zh: '你平時沖涼定搭車聽得最多？', en: 'Is it more of a commute song or a shower anthem?' },
    ],
  },
  {
    id: 'cl-1-03',
    pack: 'classic',
    level: 1,
    minPlayers: 2,
    zh: '如果可以即刻傳送去世界任何一間餐廳食一餐，你會揀邊度同點咩菜？',
    en: 'If you could teleport to any restaurant in the world for one meal right now, where would you go and what would you order?',
    digDeeper: [
      { zh: '你會想自己慢慢歎，定帶邊個一齊去？', en: 'Would you savor it solo or bring someone along?' },
      { zh: '呢種食物對你有冇咩特別回憶？', en: 'Does that dish tie back to a special memory for you?' },
    ],
  },
  {
    id: 'cl-1-04',
    pack: 'classic',
    level: 1,
    minPlayers: 2,
    zh: '你人生中買過最「唔後悔、買完覺得自己好醒」嘅一樣平價小物係咩？',
    en: 'What is the best cheap purchase you have ever made that still makes you feel like a genius?',
    digDeeper: [
      { zh: '佢每日點樣幫你提升幸福感？', en: 'How does it quietly upgrade your everyday life?' },
      { zh: '相反，買過最伏嘅嘢又係咩？', en: 'On the flip side, what was your funniest impulse-buy regret?' },
    ],
  },
  {
    id: 'cl-1-05',
    pack: 'classic',
    level: 1,
    minPlayers: 2,
    zh: '如果幫你今年嘅生活拍一套電影，你會點改個戲名？',
    en: 'If your life this year were made into a movie, what would the title be?',
    digDeeper: [
      { zh: '佢會係喜劇、療癒文藝片、定係懸疑片？', en: 'Would it be a comedy, indie slice-of-life, or chaotic thriller?' },
      { zh: '邊一幕會係套戲嘅預告片高潮？', en: 'Which moment from this year makes the trailer highlight?' },
    ],
  },
  {
    id: 'cl-1-06',
    pack: 'classic',
    level: 1,
    minPlayers: 3,
    zh: '如果要喺在場揀一個人同你一齊拍旅遊 Vlog，你會揀邊個負責揸機、邊個負責搵食？',
    en: 'If you had to shoot a travel vlog with people at this table, who here would hold the camera and who would pick the food?',
    digDeeper: [
      { zh: '你覺得你哋條片會走搞笑定文青路線？', en: 'Would your channel be chaotic comedy or aesthetic cinema?' },
      { zh: '第一站你會帶大家飛去邊度拍？', en: 'Where would Episode 1 take place?' },
    ],
  },

  // --- Classic Lv 2 ---
  {
    id: 'cl-2-01',
    pack: 'classic',
    level: 2,
    minPlayers: 2,
    zh: '你有冇一個「外人睇落好小事，但每次發生都會令你即刻好開心」嘅日常瞬間？',
    en: 'What is a tiny everyday moment that seems small to others but instantly lifts your mood?',
    digDeeper: [
      { zh: '最近一次遇到呢個瞬間係幾時？', en: 'When was the last time that little joy happened to you?' },
      { zh: '你覺得點解呢樣嘢對你咁有魔力？', en: 'Why do you think that specific detail hits so softly for you?' },
    ],
  },
  {
    id: 'cl-2-02',
    pack: 'classic',
    level: 2,
    minPlayers: 2,
    zh: '你有冇一個細個好堅持、但而家諗返覺得好搞笑嘅奇怪習慣或者規矩？',
    en: 'What is a quirky habit or personal rule you strictly believed in as a kid that cracks you up now?',
    digDeeper: [
      { zh: '咁而家大個咗，你有冇新嘅「隱形小執著」？', en: 'And as an adult, what quirky rule do you still secretly keep?' },
      { zh: '身邊啲人知唔知你有呢個習慣？', en: 'Do people close to you notice it?' },
    ],
  },
  {
    id: 'cl-2-03',
    pack: 'classic',
    level: 2,
    minPlayers: 2,
    zh: '你平時充電（回血）最快嘅方式係「同人熱鬧聚會」定「完全自己一個匿埋」？',
    en: 'When your battery hits 5%, do you recharge faster by being around good people or disappearing into total solitude?',
    digDeeper: [
      { zh: '你理想中嘅「完美回血半日」行程係點？', en: 'What does your ultimate half-day recharge routine look like?' },
      { zh: '有冇邊種人係就算你冇電都唔介意同佢靜靜地一齊？', en: 'What kind of person feels restful even when your social battery is empty?' },
    ],
  },
  {
    id: 'cl-2-04',
    pack: 'classic',
    level: 2,
    minPlayers: 2,
    zh: '你人生之中有冇一次「本身計劃全亂，點知反而變成最好玩回憶」嘅經歷？',
    en: 'Tell us about a time when plans completely fell apart, yet somehow turned into a favorite memory.',
    digDeeper: [
      { zh: '當下亂哂籠嗰刻，你係崩潰定好快笑咗出嚟？', en: 'In the exact moment it went wrong, did you panic or laugh first?' },
      { zh: '件事有冇改變你之後對「計劃」嘅睇法？', en: 'Did that moment change how tightly you hold onto plans?' },
    ],
  },
  {
    id: 'cl-2-05',
    pack: 'classic',
    level: 2,
    minPlayers: 2,
    zh: '如果要學一樣完全唔為搵錢、純粹覺得型或者開心嘅新技能，你最想學咩？',
    en: 'If you could learn one skill purely for fun — zero money or career reason — what would it be?',
    digDeeper: [
      { zh: '係咩令你一直未開始，定係你已經試過少少？', en: 'What has held you back from trying it, or have you dabbled already?' },
      { zh: '學成之後你第一個想展示俾邊個睇？', en: 'Once you master it, who would you want to show first?' },
    ],
  },
  {
    id: 'cl-2-06',
    pack: 'classic',
    level: 2,
    minPlayers: 3,
    zh: '喺在場嘅人裡面，邊個嘅「反差萌」令你最驚喜？講一個你觀察到嘅細節！',
    en: 'Among everyone around the fire tonight, whose unexpected contrast between first impression and real self surprised you most?',
    digDeeper: [
      { zh: '你自己覺得你最大嘅反差又喺邊度？', en: 'What do you think is your own biggest hidden contrast?' },
      { zh: '被點名嗰位，你認唔認同呢個觀察？', en: 'To the person named — do you agree with that read?' },
    ],
  },

  // --- Classic Lv 3 ---
  {
    id: 'cl-3-01',
    pack: 'classic',
    level: 3,
    minPlayers: 2,
    zh: '最近呢一年，有冇一件令你覺得自己「真係大個咗／成長咗少少」嘅事？',
    en: 'Looking back over the past year, what moment made you quietly realize you have genuinely grown?',
    digDeeper: [
      { zh: '如果換轉三年前嘅你遇到同一件事，你覺得自己會點處理？', en: 'How would your self from 3 years ago have handled the exact same situation?' },
      { zh: '你最想同當時撐過去嘅自己講一句咩？', en: 'What would you say to the version of you who got through it?' },
    ],
  },
  {
    id: 'cl-3-02',
    pack: 'classic',
    level: 3,
    minPlayers: 2,
    zh: '當你好大壓力或者唔開心嗰陣，你最希望身邊嘅人「幫你分析解決」定「淨係靜靜聽你講」？',
    en: 'When you are stressed or hurting, do you wish people offered solutions or simply sat and listened?',
    digDeeper: [
      { zh: '有冇試過有人講咗一句好簡單嘅說話，反而即刻安撫到你？', en: 'Has someone ever said one simple thing that instantly calmed your storm?' },
      { zh: '你自己通常會唔會好難開口向人求助？', en: 'Do you find it easy or hard to ask for comfort when you need it?' },
    ],
  },
  {
    id: 'cl-3-03',
    pack: 'classic',
    level: 3,
    minPlayers: 2,
    zh: '有冇一種讚美，你每次聽到都會特別入心、甚至記得好耐？',
    en: 'What kind of compliment lands deepest for you and stays with you long after you hear it?',
    digDeeper: [
      { zh: '點解呢種讚美對你咁有份量？', en: 'Why does being seen in that specific way mean so much?' },
      { zh: '最近一次令你心頭一暖嘅讚美係邊個講嘅？', en: 'Who gave you the last compliment that genuinely warmed your heart?' },
    ],
  },
  {
    id: 'cl-3-04',
    pack: 'classic',
    level: 3,
    minPlayers: 2,
    zh: '你覺得人哋最容易「誤會」你嘅一樣性格係咩？',
    en: 'What is one thing people most often misunderstand about your personality?',
    digDeeper: [
      { zh: '你會唔會主動解釋，定係通常由得佢哋慢慢發現？', en: 'Do you usually clarify it, or wait for people to discover the real you?' },
      { zh: '其實你內心真實嘅狀態係點？', en: 'What is actually going on inside when people misread you?' },
    ],
  },
  {
    id: 'cl-3-05',
    pack: 'classic',
    level: 3,
    minPlayers: 2,
    zh: '如果可以送一樣建議俾 18 歲嘅自己，你會寫一張點樣嘅紙仔？',
    en: 'If you could slip one short handwritten note to your 18-year-old self, what would it say?',
    digDeeper: [
      { zh: '你覺得 18 歲嘅你當時會唔會聽得入耳？', en: 'Honestly — would 18-year-old you actually listen to it?' },
      { zh: '咁如果 18 歲嘅你見到而家嘅你，佢會最驚訝邊樣嘢？', en: 'What would surprise your 18-year-old self most about who you are today?' },
    ],
  },
  {
    id: 'cl-3-06',
    pack: 'classic',
    level: 3,
    minPlayers: 2,
    zh: '有冇一件事你一直好想試，但心入面仲有少少驚失敗或者怕人點睇？',
    en: 'Is there something you quietly dream of trying, yet hesitation or fear of judgment still holds you back?',
    digDeeper: [
      { zh: '如果保證唔會有人笑你，你會唔會即刻去馬？', en: 'If nobody could judge or laugh, would you start tomorrow?' },
      { zh: '如果要行最細最安全嘅第一步，會係咩？', en: 'What would the tiniest, safest first step look like?' },
    ],
  },

  // --- Classic Lv 4 ---
  {
    id: 'cl-4-01',
    pack: 'classic',
    level: 4,
    minPlayers: 2,
    zh: '你而家最真實嘅內心入面，有冇一樣你「成日扮冇事，但其實好在意」嘅嘢？',
    en: 'What is something you often shrug off as "no big deal," even though deep down it genuinely matters to you?',
    digDeeper: [
      { zh: '你覺得自己點解習慣先收埋唔講？', en: 'What taught you to keep that feeling tucked away?' },
      { zh: '今日喺度講咗少少出嚟，感覺有冇輕咗一啲？', en: 'Does naming it out loud by the fire feel even a little lighter?' },
    ],
  },
  {
    id: 'cl-4-02',
    pack: 'classic',
    level: 4,
    minPlayers: 2,
    zh: '喺你人生之中，有冇一句一直好想同某個人講嘅「多謝」或者「對唔住」，到而家仲未講出口？',
    en: 'Is there a "thank you" or "I’m sorry" you have carried in your heart for someone that has gone unsaid?',
    digDeeper: [
      { zh: '如果佢而家聽得到，你最想補返邊一句？', en: 'If they could hear you clearly tonight, what would you add?' },
      { zh: '你覺得仲有冇機會或者想唔想有一日同佢講？', en: 'Do you think you might ever tell them one day?' },
    ],
  },
  {
    id: 'cl-4-03',
    pack: 'classic',
    level: 4,
    minPlayers: 2,
    zh: '當你覺得好孤單或者迷惘嗰陣，係咩信念或者邊個畫面一直撐住你行落去？',
    en: 'In your loneliest or most uncertain seasons, what anchor, memory, or belief kept you moving forward?',
    digDeeper: [
      { zh: '經過嗰段時間之後，你對自己有冇多咗一份溫柔？', en: 'Did coming through that season make you gentler with yourself?' },
      { zh: '如果身邊有人正經歷類似低谷，你會點陪佢？', en: 'How would you show up for a loved one walking through that same fog?' },
    ],
  },
  {
    id: 'cl-4-04',
    pack: 'classic',
    level: 4,
    minPlayers: 2,
    zh: '你最害怕失去嘅一樣嘢係咩？（唔一定係物質，可以係一種感覺或者關係）',
    en: 'What are you most afraid of losing — whether it is a bond, a version of yourself, or a feeling?',
    digDeeper: [
      { zh: '呢份恐懼有冇同時令你更加珍惜而家擁有嘅嘢？', en: 'Does that fear also sharpen how much you treasure what you have now?' },
      { zh: '你可以點樣喺日常裡面好好守護佢？', en: 'How do you try to protect or nurture it in everyday life?' },
    ],
  },
  {
    id: 'cl-4-05',
    pack: 'classic',
    level: 4,
    minPlayers: 2,
    zh: '如果要用一句說話形容你理想中「老咗回望人生嗰陣冇遺憾嘅自己」，佢會係點樣嘅人？',
    en: 'When you imagine looking back on your life at 80 with zero regrets, what kind of person did you become?',
    digDeeper: [
      { zh: '而家嘅你，同嗰個理想中嘅自己最似嘅地方係咩？', en: 'What part of that future self is already alive in you today?' },
      { zh: '有冇一樣你想由呢一刻開始慢慢改變嘅嘢？', en: 'Is there one small shift you want to start making toward that life?' },
    ],
  },
  {
    id: 'cl-4-06',
    pack: 'classic',
    level: 4,
    minPlayers: 2,
    zh: '你覺得喺人與人之間，點樣先算係真正嘅「被理解」？你有冇試過嗰種感覺？',
    en: 'What does it truly feel like to be deeply understood by someone? Have you felt that moment before?',
    digDeeper: [
      { zh: '嗰次令你覺得「原來有人真係明我」嘅瞬間係點發生嘅？', en: 'What happened in that moment that made you think, "They really get me"?' },
      { zh: '你覺得今晚喺度，有冇某句說話令你感受到少少呢種連結？', en: 'Has anything shared around this fire tonight given you a spark of that feeling?' },
    ],
  },

  // =========================================================================
  // PACK 2: BESTIES & FRIENDS (好友聚會) — Lv 1 to Lv 4
  // =========================================================================
  // --- Friends Lv 1 ---
  {
    id: 'fr-1-01',
    pack: 'friends',
    level: 1,
    minPlayers: 2,
    zh: '講一件你哋相識以嚟，一諗起就會笑到停唔到嘅經典蝦碌事！',
    en: 'Share one classic chaotic or hilarious moment from your friendship that still makes you laugh out loud!',
    digDeeper: [
      { zh: '如果而家重演一次，你覺得仲會唔會咁樣收科？', en: 'If that happened again today, would you handle it any wiser?' },
      { zh: '當時在場有冇咩細微表情你到而家都仲記得？', en: 'What tiny visual detail from that day is permanently burned into your brain?' },
    ],
  },
  {
    id: 'fr-1-02',
    pack: 'friends',
    level: 1,
    minPlayers: 2,
    zh: '如果要幫今晚在座嘅朋友組一隊樂隊或者開一間餐廳，你會俾自己咩職位？',
    en: 'If everyone here started a band or opened a café together, what role would you claim?',
    digDeeper: [
      { zh: '邊個最有可能係成日搞氣氛但唔記得落單嗰個？', en: 'Who would be great for vibes yet terrible at paperwork?' },
      { zh: '你間舖嘅招牌特色會係咩？', en: 'What would be the signature item or vibe of your place?' },
    ],
  },
  {
    id: 'fr-1-03',
    pack: 'friends',
    level: 1,
    minPlayers: 2,
    zh: '你手機入面最常用嘅 3 個 Emoji 係咩？你覺得佢哋代唔代表到你個人？',
    en: 'What are your top 3 most-used emojis, and how accurately do they summarize your personality?',
    digDeeper: [
      { zh: '有冇邊個 Emoji 你覺得用嚟敷衍人最好用？', en: 'Which emoji is your secret polite-survival tool?' },
      { zh: '你覆 message 係「秒回型」、「意念回覆型」定「一次過覆十句型」？', en: 'Are you an instant texter, telepathic replier, or 10-burst novelist?' },
    ],
  },
  {
    id: 'fr-1-04',
    pack: 'friends',
    level: 1,
    minPlayers: 3,
    zh: '如果要派一個「在場最搞笑口頭禪大獎」，你會頒俾邊個同埋係邊一句？',
    en: 'If you had to hand out a "Most Iconic Catchphrase" award to someone here, who wins and what is the line?',
    digDeeper: [
      { zh: '講返一次佢講呢句嘢最好笑嘅情境！', en: 'Recount the funniest time they dropped that line!' },
      { zh: '你自己覺得你有冇俾大家傳染到講某啲字？', en: 'Which slang or habit did you catch from this crew?' },
    ],
  },
  {
    id: 'fr-1-05',
    pack: 'friends',
    level: 1,
    minPlayers: 2,
    zh: '講一個你細個曾經覺得超型、而家諗返想搵窿捐嘅中二病或者潮物回憶！',
    en: 'Confess one fashion trend or "cool phase" you went all-in on when younger that makes you cringe-laugh now!',
    digDeeper: [
      { zh: '當時有冇影低黑歷史相仲未刪？', en: 'Does photographic evidence still survive somewhere?' },
      { zh: '其實老實講，嗰陣係咪都幾開心幾熱血？', en: 'Be honest — didn’t it feel awesome at the time though?' },
    ],
  },
  {
    id: 'fr-1-06',
    pack: 'friends',
    level: 1,
    minPlayers: 3,
    zh: '如果大家一齊參加真人騷生存比賽，你覺得邊個會第一個被淘汰，邊個會默默拎冠軍？',
    en: 'If this group joined a reality survival show, who gets voted out first and who quietly wins the whole thing?',
    digDeeper: [
      { zh: '你自己會靠實力、靠外交定靠好運留低？', en: 'Would your own strategy be skill, alliances, or pure luck?' },
      { zh: '你覺得冠軍會唔會同大家分獎金？', en: 'Would the winner split the prize with the table?' },
    ],
  },

  // --- Friends Lv 2 ---
  {
    id: 'fr-2-01',
    pack: 'friends',
    level: 2,
    minPlayers: 2,
    zh: '你仲記唔記得對我（或者在場某位朋友）嘅「第一印象」？同而家差得遠唔遠？',
    en: 'What was your very first impression of someone sitting here — and how different is it from who you know now?',
    digDeeper: [
      { zh: '係邊一件事令你對佢改觀或者瞬間覺得「夾得嚟」？', en: 'What exact moment flipped that first impression or made you click?' },
      { zh: '你又估吓人哋第一眼點睇你？', en: 'What do you guess their first impression of YOU was?' },
    ],
  },
  {
    id: 'fr-2-02',
    pack: 'friends',
    level: 2,
    minPlayers: 2,
    zh: '你覺得好朋友之間最緊要嘅「默契」或者底線係咩？',
    en: 'What is the unspoken golden rule or vibe that makes a friendship feel effortless to you?',
    digDeeper: [
      { zh: '你鍾意日日聯絡，定係幾個月唔見一坐低照樣講唔停嗰種朋友？', en: 'Do you love daily check-ins or low-maintenance friendships that pick right back up?' },
      { zh: '有冇一個舉動會令你瞬間覺得「呢個人好值得交心」？', en: 'What small action instantly makes you trust a friend deeply?' },
    ],
  },
  {
    id: 'fr-2-03',
    pack: 'friends',
    level: 2,
    minPlayers: 2,
    zh: '如果突然俾大家一個星期免費假期一齊去旅行，但全程只可以揀「慢活度假」或「爆走探險」，你點揀？',
    en: 'We win a free week-long group trip — do you vote for slow cabin/beach chill or packed adventure exploring?',
    digDeeper: [
      { zh: '你喺旅行入面通常負責做 plan、帶路、定負責食同影相？', en: 'What is your natural travel squad role: planner, navigator, foodie, or photographer?' },
      { zh: '講一樣你去旅行絕對唔可以冇嘅堅持！', en: 'What is your one non-negotiable travel ritual?' },
    ],
  },
  {
    id: 'fr-2-04',
    pack: 'friends',
    level: 2,
    minPlayers: 2,
    zh: '有冇試過因為睇錯人或者做錯決定而撞板，最後反而是靠朋友拉返你一把？',
    en: 'Has a friend ever pulled you back onto your feet after a messy decision or tough mistake?',
    digDeeper: [
      { zh: '當時佢做咗啲咩令你到而家都好感激？', en: 'What did they do or say that stayed with you?' },
      { zh: '件事教識咗你啲咩關於交朋友？', en: 'What did that experience teach you about real friendship?' },
    ],
  },
  {
    id: 'fr-2-05',
    pack: 'friends',
    level: 2,
    minPlayers: 3,
    zh: '喺在場朋友入面，如果你半夜突然想傾計、想食宵夜、或者要搬屋，你會分別第一個搵邊個？',
    en: 'Around this table: who is your first call for 2 AM advice, a midnight snack run, and helping you move apartments?',
    digDeeper: [
      { zh: '解釋吓點解咁分工！', en: 'Explain your casting choices!' },
      { zh: '你自己覺得你係朋友心目中嘅「邊類救兵」？', en: 'Which type of emergency backup do you think friends call YOU for?' },
    ],
  },
  {
    id: 'fr-2-06',
    pack: 'friends',
    level: 2,
    minPlayers: 2,
    zh: '有冇一個你以前好鍾意、但隨住成長慢慢疏遠咗嘅舊朋友，偶然仲會諗起佢？',
    en: 'Is there an old friend you drifted apart from as life changed that you still fondly think about sometimes?',
    digDeeper: [
      { zh: '如果而家喺街撞返，你最想同佢講第一句咩？', en: 'If you bumped into them on the street tomorrow, what would you say?' },
      { zh: '你覺得友誼係咪有啲本來就屬於某個人生章節？', en: 'Do you think some friendships are meant to shine in a specific chapter?' },
    ],
  },

  // --- Friends Lv 3 ---
  {
    id: 'fr-3-01',
    pack: 'friends',
    level: 3,
    minPlayers: 2,
    zh: '講一樣「我（或者在座某位朋友）做過令你默默記喺心入面好耐」嘅暖心小事！',
    en: 'Share one thoughtful thing someone here once did for you that they might not even realize you still remember.',
    digDeeper: [
      { zh: '當時你有冇即場講多謝，定係收埋喺心入面？', en: 'Did you tell them how much it meant back then, or keep it quietly?' },
      { zh: '你覺得點解嗰一刻特別觸動到你？', en: 'Why did that moment land at just the right time?' },
    ],
  },
  {
    id: 'fr-3-02',
    pack: 'friends',
    level: 3,
    minPlayers: 2,
    zh: '大個咗之後，你覺得維繫友誼最難嘅地方係咩？',
    en: 'As we get older, what do you find is the hardest part of keeping friendships alive and close?',
    digDeeper: [
      { zh: '有冇試過好想約朋友但又怕打擾人？', en: 'Have you ever wanted to reach out but hesitated out of fear of bothering them?' },
      { zh: '我哋可以做啲咩令彼此唔會因為忙而走散？', en: 'What small ritual could help us stay close even during busy seasons?' },
    ],
  },
  {
    id: 'fr-3-03',
    pack: 'friends',
    level: 3,
    minPlayers: 2,
    zh: '喺你低潮嗰陣，你係「會即刻搵朋友吐苦水」定「會自己收埋直到好返先講」？',
    en: 'When you hit a rough patch, do you immediately call your friends or quietly disappear until you feel okay again?',
    digDeeper: [
      { zh: '如果見到你突然靜咗，朋友點樣關心你會令你最舒服？', en: 'When you go quiet, what is the gentlest way a friend can check on you?' },
      { zh: '有冇邊次你破例開口講心事，結果發現好彩有講？', en: 'Was there a time you finally opened up and felt relieved you did?' },
    ],
  },
  {
    id: 'fr-3-04',
    pack: 'friends',
    level: 3,
    minPlayers: 2,
    zh: '你覺得我哋呢段友誼入面，有冇一樣嘢係「只有同你／你哋一齊嗰陣，我先可以咁放心做自己」？',
    en: 'What is something about this friendship that lets you drop your guard and be fully yourself?',
    digDeeper: [
      { zh: '喺外人面前你通常會戴住邊種「保護色」？', en: 'What kind of armor do you usually wear around people you don’t know well?' },
      { zh: '今晚坐喺度傾計，你覺得最舒服嘅位係邊度？', en: 'What feels easiest about hanging out together like this?' },
    ],
  },
  {
    id: 'fr-3-05',
    pack: 'friends',
    level: 3,
    minPlayers: 2,
    zh: '如果朋友做緊一個你覺得會令佢受傷嘅決定，你會「直接坦白勸佢」定「陪住佢唔插手」？',
    en: 'If a close friend is about to make a choice you worry will hurt them, do you speak up honestly or stay quiet and support them?',
    digDeeper: [
      { zh: '相反，如果係你自己行緊彎路，你希望朋友點對你？', en: 'Flip it — if YOU were heading for a mistake, what would you want friends to do?' },
      { zh: '你試過因為太直或者太遲講而後悔嗎？', en: 'Have you ever regretted being too blunt or too quiet?' },
    ],
  },
  {
    id: 'fr-3-06',
    pack: 'friends',
    level: 3,
    minPlayers: 3,
    zh: '揀一位在場嘅朋友，真誠講出一樣「你覺得佢近年進步或者改變得最好」嘅地方！',
    en: 'Choose someone here and sincerely share one way you have watched them grow stronger or kinder over time.',
    digDeeper: [
      { zh: '被講嗰位，聽到呢句有冇覺得自己嘅努力被看見？', en: 'To the person chosen — how does it feel to hear that noticed?' },
      { zh: '你又想幫邊位補充一句打氣說話？', en: 'Want to pass a quick encouragement to someone else at the fire?' },
    ],
  },

  // --- Friends Lv 4 ---
  {
    id: 'fr-4-01',
    pack: 'friends',
    level: 4,
    minPlayers: 2,
    zh: '如果 10 年後我哋依然坐喺營火旁邊，你最希望到時我哋大家嘅生活變成點樣？',
    en: 'If we are still sitting around a campfire 10 years from now, what do you hope life looks like for all of us?',
    digDeeper: [
      { zh: '你最唔希望我哋之間變質或者失去嘅係咩？', en: 'What part of our bond do you hope never changes?' },
      { zh: '有冇一個「10年之約」想今晚順便訂落嚟？', en: 'Want to make one fun promise tonight for 10 years from now?' },
    ],
  },
  {
    id: 'fr-4-02',
    pack: 'friends',
    level: 4,
    minPlayers: 2,
    zh: '老實講，你有冇曾經喺呢段友誼入面覺得自己「唔夠好」或者驚自己做得唔夠稱職？',
    en: 'Honestly, have you ever felt like you weren’t being a good enough friend, even when you cared deeply?',
    digDeeper: [
      { zh: '嗰種壓力通常嚟自邊度？', en: 'Where does that guilt or pressure usually come from?' },
      { zh: '其實喺我哋眼中，你已經俾咗好多溫暖我哋！', en: 'Let the table tell you one reason you are already a great friend.' },
    ],
  },
  {
    id: 'fr-4-03',
    pack: 'friends',
    level: 4,
    minPlayers: 2,
    zh: '你人生之中有冇一段時期係「如果冇呢班朋友／呢個人，我真係唔知點捱過去」？',
    en: 'Was there a season in your life where you genuinely don’t know how you would have survived without a friend’s presence?',
    digDeeper: [
      { zh: '嗰段經歷點樣塑造咗你而家點樣對待身邊人？', en: 'How did that season shape the way you show up for others today?' },
      { zh: '你有冇同佢講過佢當時救咗你一命？', en: 'Have you ever told them how much they meant back then?' },
    ],
  },
  {
    id: 'fr-4-04',
    pack: 'friends',
    level: 4,
    minPlayers: 2,
    zh: '如果今晚可以安全、完全唔會被批判地卸下一個你背負咗好耐嘅重擔，佢會係咩？',
    en: 'If this campfire is a judgment-free safe space tonight, what heavy weight have you been carrying alone lately?',
    digDeeper: [
      { zh: '你覺得我哋可以點樣幫你分擔少少，哪怕只係靜靜陪住你？', en: 'How can the people right here support you, even in a tiny way?' },
      { zh: '講完之後，記得俾自己深呼吸一下。', en: 'Take a slow breath — thank you for trusting us with that.' },
    ],
  },
  {
    id: 'fr-4-05',
    pack: 'friends',
    level: 4,
    minPlayers: 2,
    zh: '喺你心目中，一段「真正長久嘅友誼」最動人嘅瞬間唔係大場面，而係邊種時刻？',
    en: 'In your heart, what quiet, unglamorous moment defines a truly lifelong friendship?',
    digDeeper: [
      { zh: '我哋有冇已經擁有咗屬於自己嘅呢種時刻？', en: 'Have we already created a moment like that together?' },
      { zh: '今晚之後，有冇一樣小事你想同大家一齊去做？', en: 'What simple memory do you want us to make next?' },
    ],
  },
  {
    id: 'fr-4-06',
    pack: 'friends',
    level: 4,
    minPlayers: 2,
    zh: '趁住今晚氣氛咁好，向坐喺你對面或者隔離嗰位講一句平時唔好意思開口嘅真心話！',
    en: 'While the fire is warm tonight, tell someone sitting across or beside you one heartfelt truth you normally feel too shy to say.',
    digDeeper: [
      { zh: '平時點解會唔好意思講呢類肉麻嘢？', en: 'Why is it always hardest to say the warmest things out loud?' },
      { zh: '對方聽到有咩想回應？', en: 'How does the receiver feel hearing that tonight?' },
    ],
  },

  // =========================================================================
  // PACK 3: COUPLES & DATE NIGHT (情侶升溫) — Lv 1 to Lv 4
  // =========================================================================
  // --- Couples Lv 1 ---
  {
    id: 'cp-1-01',
    pack: 'couples',
    level: 1,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '如果我哋今個 weekend 有一個「零預算但要超浪漫」嘅拍拖挑戰，你會點安排行程？',
    en: 'If we had a zero-budget weekend date challenge that still had to feel magical, how would you plan it?',
    digDeeper: [
      { zh: '我哋幾時真係試一次你呢個行程？', en: 'When should we actually try this exact date?' },
      { zh: '裡面邊個環節你覺得會令對方最開心？', en: 'Which part of your plan do you think would make me smile most?' },
    ],
  },
  {
    id: 'cp-1-02',
    pack: 'couples',
    level: 1,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '你覺得對方做邊個小動作或者表情嗰陣最得意、最令你忍唔住想笑？',
    en: 'What tiny habit, face, or quirk of mine secretly makes you melt or grin every time?',
    digDeeper: [
      { zh: '我平時自己知唔知我有做呢個動作？', en: 'Do I even realize I do it?' },
      { zh: '即場模仿一次俾對方睇！', en: 'Do a quick 2-second impression of it right now!' },
    ],
  },
  {
    id: 'cp-1-03',
    pack: 'couples',
    level: 1,
    minPlayers: 2,
    zh: '你理想中嘅「完美拍拖日」入面，一定要包含邊兩樣嘢？（例如：好食嘅嘢、散步、睇日落…）',
    en: 'What two ingredients MUST be in your idea of a perfect date day?',
    digDeeper: [
      { zh: '你最鍾意朝早拍拖、黃昏定深夜？', en: 'Are you more of a sunny morning date, sunset stroll, or midnight drive person?' },
      { zh: '有冇一個你一直想一齊去但仲未去嘅拍拖地點？', en: 'Is there a date spot still waiting on your wishlist?' },
    ],
  },
  {
    id: 'cp-1-04',
    pack: 'couples',
    level: 1,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '如果我哋兩個人係一套卡通或者電影入面嘅拍檔，你覺得我哋最似邊對或者邊兩隻動物？',
    en: 'If the two of us were a duo in a movie or cartoon — or two animals — which pair matches our dynamic best?',
    digDeeper: [
      { zh: '邊個係負責衝動、邊個係負責拉住嗰個？', en: 'Who sparks the chaos and who keeps us grounded?' },
      { zh: '對方認唔認同呢個比喻？', en: 'Do you agree with that comparison?' },
    ],
  },
  {
    id: 'cp-1-05',
    pack: 'couples',
    level: 1,
    minPlayers: 2,
    zh: '講一件「明明係好普通嘅日常，但因為同鍾意嘅人一齊做就變得特別甜」嘅事！',
    en: 'What totally ordinary chore or errand suddenly feels cozy and sweet when done with someone you love?',
    digDeeper: [
      { zh: '例如一齊行超市定一齊煮飯？點解？', en: 'Grocery runs, cooking, or doing nothing side-by-side — why that one?' },
      { zh: '最近一次令你覺得「好甜」嘅日常係幾時？', en: 'When did that sweet ordinary magic last happen?' },
    ],
  },
  {
    id: 'cp-1-06',
    pack: 'couples',
    level: 1,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '如果可以即刻送一樣「唔使錢但對方一定會鍾意」嘅小驚喜俾對面嗰位，你會送咩？',
    en: 'If you could gift the person across from you one priceless, zero-cost surprise tonight, what would it be?',
    digDeeper: [
      { zh: '你覺得對方最容易被邊種細心打動？', en: 'What kind of small thoughtfulness touches them fastest?' },
      { zh: '呢個驚喜可唔可以呢個星期內兌現？', en: 'Can we make this happen sometime this week?' },
    ],
  },

  // --- Couples Lv 2 ---
  {
    id: 'cp-2-01',
    pack: 'couples',
    level: 2,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '你仲記唔記得係邊一個瞬間，令你心入面「叮」一聲覺得對對方心動或者好有好感？',
    en: 'Do you remember the exact moment something clicked and you felt a real spark for me?',
    digDeeper: [
      { zh: '嗰一刻我做緊啲咩或者講緊啲咩？', en: 'What was I doing or saying right at that second?' },
      { zh: '當時你有冇緊張到心跳加速或者特登扮冷靜？', en: 'Did you try to play it cool while your heart raced?' },
    ],
  },
  {
    id: 'cp-2-02',
    pack: 'couples',
    level: 2,
    minPlayers: 2,
    zh: '喺「五種愛的語言」裡面（肯定說話、精心的時刻、禮物、貼心服務、身體接觸），邊兩樣最令你覺得被愛？',
    en: 'Out of the 5 Love Languages (words, quality time, gifts, acts of service, touch), which two make you feel most loved?',
    digDeeper: [
      { zh: '相反，你自己最習慣用邊一種方式去愛人？', en: 'And which love language do YOU naturally express most to others?' },
      { zh: '舉一個具體嘅小例子，講吓點樣做你會即刻加分！', en: 'Give one concrete tiny example that immediately fills your cup!' },
    ],
  },
  {
    id: 'cp-2-03',
    pack: 'couples',
    level: 2,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '我哋一齊嘅記憶入面，邊一次拍拖或者旅行係你最想「時光倒流重溫多次」？',
    en: 'Which date, trip, or evening we shared would you love to relive on replay?',
    digDeeper: [
      { zh: '嗰日最令你難忘嘅畫面或者味道係咩？', en: 'What sight, laugh, or little detail stands out most from that day?' },
      { zh: '下一次我哋可以點樣再創造一個咁難忘嘅回憶？', en: 'What kind of new memory should we plan next?' },
    ],
  },
  {
    id: 'cp-2-04',
    pack: 'couples',
    level: 2,
    minPlayers: 2,
    zh: '你覺得兩個人相處，「興趣一樣」重要啲，定係「價值觀同溝通節奏夾」重要啲？',
    en: 'In a relationship, what matters more to you: sharing the exact same hobbies, or matching in values and communication rhythm?',
    digDeeper: [
      { zh: '有冇一種對方嘅興趣，係你本來唔熟但願意陪佢試？', en: 'Is there an interest of the other person you’d love to try together?' },
      { zh: '當兩個人意見唔同時，你最欣賞對方點樣處理？', en: 'When two people disagree, what way of handling it makes you feel safest?' },
    ],
  },
  {
    id: 'cp-2-05',
    pack: 'couples',
    level: 2,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '你覺得我喺邊方面最了解你，又有邊個小角落其實仲有好多驚喜等你發掘？',
    en: 'Where do you feel I know you best — and what hidden side of you still has surprises to discover?',
    digDeeper: [
      { zh: '有冇一個你嘅小習慣係你覺得我觀察得超準？', en: 'What tiny detail about you was I spot-on about?' },
      { zh: '今日順便劇透一個你仲未點講過嘅小嗜好啦！', en: 'Give me a fun spoiler about a lesser-known side of you!' },
    ],
  },
  {
    id: 'cp-2-06',
    pack: 'couples',
    level: 2,
    minPlayers: 2,
    zh: '如果兩個人一齊住或者長途旅行，你最想喺屋企保留一個點樣嘅「二人專屬儀式感」？',
    en: 'If living together or traveling long-term, what cozy little two-person ritual would you love to protect?',
    digDeeper: [
      { zh: '例如星期日一齊整早餐、定每晚瞓前傾 10 分鐘計？', en: 'Sunday pancakes, evening walks, or 10-minute bedtime check-ins?' },
      { zh: '點解呢個儀式令你覺得好有「屋企」嘅感覺？', en: 'Why does that ritual feel like "home" to you?' },
    ],
  },

  // --- Couples Lv 3 ---
  {
    id: 'cp-3-01',
    pack: 'couples',
    level: 3,
    minPlayers: 2,
    zh: '當我哋有磨擦或者各自攰到唔想講嘢嗰陣，有咩「暗號」或者舉動可以幫我哋溫柔破冰？',
    en: 'When we feel tired, prickly, or out of sync, what gentle signal or gesture helps us soften and reconnect?',
    digDeeper: [
      { zh: '你吵架或者嬲嗰陣，需要冷靜幾耐先想傾？', en: 'When upset, do you need space first or prefer talking it through right away?' },
      { zh: '我哋今晚定一個專屬嘅「和好暗號」好唔好？', en: 'Want to invent a cute peace-offering code word tonight?' },
    ],
  },
  {
    id: 'cp-3-02',
    pack: 'couples',
    level: 3,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '最近呢段時間，我有冇做過一件事令你覺得好有安全感或者好感動？',
    en: 'Recently, what is one thing I did that made you feel genuinely safe, chosen, or moved?',
    digDeeper: [
      { zh: '對你嚟講，「安全感」具體係由啲咩細節組成？', en: 'What small everyday actions build emotional safety for you?' },
      { zh: '仲有冇咩事係我希望可以為你做得更好？', en: 'Is there one small way I can love you even better right now?' },
    ],
  },
  {
    id: 'cp-3-03',
    pack: 'couples',
    level: 3,
    minPlayers: 2,
    zh: '過往嘅感情或者成長經歷，有冇令你喺親密關係入面多咗一份特別在意嘅「敏感位」？',
    en: 'Has any past experience left you with a tender spot or insecurity inside close relationships?',
    digDeeper: [
      { zh: '當呢個敏感位被觸動嗰陣，身邊嘅人可以點樣安撫你？', en: 'When that tender spot gets triggered, what reassures you most?' },
      { zh: '多謝你願意坦白講出嚟，呢份信任好珍貴。', en: 'Thank you for trusting this space with something so real.' },
    ],
  },
  {
    id: 'cp-3-04',
    pack: 'couples',
    level: 3,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '同我一齊之後，你覺得自己有冇邊方面變得比以前更自在、或者更鍾意自己？',
    en: 'Since we have been in each other’s lives, is there a way you feel freer or kinder toward yourself?',
    digDeeper: [
      { zh: '我哋之間有冇一種互相影響係你特別珍惜嘅？', en: 'What positive ripple between us do you treasure most?' },
      { zh: '你又覺得我喺你身邊最真實嘅樣係點？', en: 'When do you feel I look most relaxed and happy around you?' },
    ],
  },
  {
    id: 'cp-3-05',
    pack: 'couples',
    level: 3,
    minPlayers: 2,
    zh: '喺一段感情入面，你點樣平衡「兩個人黐埋一齊」同「保留各自獨立空間」？',
    en: 'How do you envision the sweet spot between deep closeness and healthy personal space in a relationship?',
    digDeeper: [
      { zh: '你需要自己空間嗰陣，最怕人點解讀？', en: 'When you need solo recharge time, what misunderstanding do you worry about?' },
      { zh: '有冇一種「各自做自己嘢但喺同一個空間」係你覺得超幸福？', en: 'Do you love "parallel play" — doing your own thing peacefully in the same room?' },
    ],
  },
  {
    id: 'cp-3-06',
    pack: 'couples',
    level: 3,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '老實講，有冇一樣你想我多啲為你做、但平時唔好意思主動開口要求嘅小事？',
    en: 'Be honest — what is one small thing you wish I did more often, even if you feel shy asking for it?',
    digDeeper: [
      { zh: '點解平時會唔好意思講出口？', en: 'What makes it tricky to ask for what we want?' },
      { zh: '講出嚟完全唔麻煩，反而令對方更識點樣錫你！', en: 'Asking clearly is a gift — it gives your partner a roadmap to love you.' },
    ],
  },

  // --- Couples Lv 4 ---
  {
    id: 'cp-4-01',
    pack: 'couples',
    level: 4,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '望住未來三至五年，你腦海入面關於「我哋兩個人」最期待嘅一個畫面係咩？',
    en: 'When you picture the two of us 3 to 5 years from now, what scene makes your heart feel warmest?',
    digDeeper: [
      { zh: '嗰個畫面裡面，我哋做緊啲咩、住喺點樣嘅環境？', en: 'Paint the little details — what season is it, and what are we doing?' },
      { zh: '為咗行向呢個畫面，我哋可以一齊點樣努力？', en: 'What small step could bring us closer to that dream?' },
    ],
  },
  {
    id: 'cp-4-02',
    pack: 'couples',
    level: 4,
    minPlayers: 2,
    zh: '你認為「真正愛一個人」同「單純鍾意一個人」，最深層嘅分別係咩？',
    en: 'To you, what is the deepest difference between simply liking someone and truly loving them?',
    digDeeper: [
      { zh: '你係由幾時開始明白呢個分別？', en: 'What experience taught you that difference?' },
      { zh: '你希望自己係一個點樣去愛人嘅伴侶？', en: 'What kind of loving partner do you aspire to be?' },
    ],
  },
  {
    id: 'cp-4-03',
    pack: 'couples',
    level: 4,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '如果有一天我哋遇到人生好大嘅低潮或考驗，你最希望我點樣企喺你身邊？',
    en: 'If life ever throws a heavy storm at us, how do you most hope I will stand beside you?',
    digDeeper: [
      { zh: '你會希望我點提醒你，唔好自己一個人死撐？', en: 'How should I gently remind you not to carry everything alone?' },
      { zh: '知道無論點都有人撐住你，感覺點樣？', en: 'How does it feel imagining walking through storms as a team?' },
    ],
  },
  {
    id: 'cp-4-04',
    pack: 'couples',
    level: 4,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '喺我面前，有冇一個你最脆弱、平時唔輕易俾其他人睇到嘅一面？你願意分享少少嗎？',
    en: 'Is there a tender, vulnerable side of you that you rarely show the outside world that you feel safe sharing tonight?',
    digDeeper: [
      { zh: '你需要我點樣接住你呢份脆弱？', en: 'How can I hold that part of you with care?' },
      { zh: '畀一個真實嘅擁抱或者拖一拖手先！', en: 'Pause for a warm hug or squeeze of the hand right now.' },
    ],
  },
  {
    id: 'cp-4-05',
    pack: 'couples',
    level: 4,
    minPlayers: 2,
    zh: '你覺得兩個人行一世，最需要一直用心保鮮嘅一樣嘢係咩？',
    en: 'For two people to walk a lifetime together, what is the one thing they must never stop nurturing?',
    digDeeper: [
      { zh: '係好奇心、感恩、幽默感、定係坦誠溝通？點解？', en: 'Curiosity, gratitude, humor, or radical honesty — why that one?' },
      { zh: '我哋今晚呢場深夜傾計，係咪已經喺度幫關係保鮮緊？', en: 'Does tonight’s slow conversation feel like tending that flame?' },
    ],
  },
  {
    id: 'cp-4-06',
    pack: 'couples',
    level: 4,
    minPlayers: 2,
    maxPlayers: 2,
    zh: '如果今晚係我哋故事入面嘅一頁，你想喺呢一頁寫低一句點樣嘅說話俾對方？',
    en: 'If tonight were a page in our story, what one sentence would you write at the bottom of the page for me?',
    digDeeper: [
      { zh: '講出嚟嘅時候記得望住對方對眼！', en: 'Say it while looking straight into their eyes!' },
      { zh: '對方又想喺隔離寫邊一句回應？', en: 'And what line would you write back right beside it?' },
    ],
  },

  // =========================================================================
  // PACK 4: ICEBREAKER & NEW FRIENDS (新相識破冰) — Lv 1 to Lv 4
  // =========================================================================
  // --- Icebreaker Lv 1 ---
  {
    id: 'ib-1-01',
    pack: 'icebreaker',
    level: 1,
    minPlayers: 2,
    zh: '用 3 個完全唔關工作事嘅詞語介紹你自己，等大家用全新角度認識你！',
    en: 'Introduce yourself in 3 words or phrases that have NOTHING to do with your job or school!',
    digDeeper: [
      { zh: '呢 3 個詞入面，邊個最容易展開一個長故事？', en: 'Which of those 3 clues hides the best story?' },
      { zh: '如果加多第 4 個「反差詞」，會係咩？', en: 'What would be a surprising 4th clue?' },
    ],
  },
  {
    id: 'ib-1-02',
    pack: 'icebreaker',
    level: 1,
    minPlayers: 2,
    zh: '如果你可以即刻瞬間學識一種外語或者聽得明一種動物講嘢，你揀邊樣？',
    en: 'Would you rather instantly become fluent in any human language or understand one animal species?',
    digDeeper: [
      { zh: '揀咗之後你第一個想搵邊個／邊隻動物傾計？', en: 'Who — or which animal — would you chat with first?' },
      { zh: '你覺得嗰種動物平時心入面會點評價人類？', en: 'What do you think that animal secretly thinks about humans?' },
    ],
  },
  {
    id: 'ib-1-03',
    pack: 'icebreaker',
    level: 1,
    minPlayers: 2,
    zh: '你人生中睇過最推薦、恨不得全世界都去睇嘅一套電影、劇集或者動漫係咩？',
    en: 'What is one movie, series, or anime you wish everyone on earth would watch at least once?',
    digDeeper: [
      { zh: '用一句唔劇透嘅話推坑大家！', en: 'Pitch it to the table in one spoiler-free sentence!' },
      { zh: '裡面有冇一個角色同你性格好似？', en: 'Is there a character in it who reminds you of yourself?' },
    ],
  },
  {
    id: 'ib-1-04',
    pack: 'icebreaker',
    level: 1,
    minPlayers: 2,
    zh: '咖啡派、茶派、定係珍珠奶茶／甜飲派？你去 Cafe 通常點邊杯？',
    en: 'Coffee, tea, boba, or something else? What is your go-to comfort drink order?',
    digDeeper: [
      { zh: '你鍾意凍飲定熱飲？少甜走冰定正常？', en: 'Iced or hot? Any super specific customization?' },
      { zh: '有冇一間私藏小店想推介俾大家？', en: 'Got a hidden-gem café or drink spot to recommend?' },
    ],
  },
  {
    id: 'ib-1-05',
    pack: 'icebreaker',
    level: 1,
    minPlayers: 2,
    zh: '如果你今日突然有半日多出嚟嘅「免費好天氣假期」，你會去海邊、行山、逛小店定喺屋企攤屍？',
    en: 'You unexpectedly get a sunny half-day off — beach, hike, cozy indie shops, or guilt-free couch hibernation?',
    digDeeper: [
      { zh: '講吓你去到之後會點享受嗰幾個鐘！', en: 'Walk us through how you’d spend those glorious hours!' },
      { zh: '你係「早睡早起陽光派」定「深夜先精神派」？', en: 'Are you powered by morning sunshine or midnight quiet?' },
    ],
  },
  {
    id: 'ib-1-06',
    pack: 'icebreaker',
    level: 1,
    minPlayers: 3,
    zh: '大家輪流講一個自己去過最難忘嘅地方，睇吓在場有冇人去過同一個地方！',
    en: 'Share one memorable place you have visited — let’s see if anyone else at the fire has been there too!',
    digDeeper: [
      { zh: '嗰度最令你念念不忘嘅係風景、食物定係人？', en: 'Was it the scenery, the food, or the people that stole your heart?' },
      { zh: '你會唔會想再去第二次？', en: 'Would you go back a second time?' },
    ],
  },

  // --- Icebreaker Lv 2 ---
  {
    id: 'ib-2-01',
    pack: 'icebreaker',
    level: 2,
    minPlayers: 2,
    zh: '你有冇一個「大多數人唔知，但熟咗先會發現」嘅隱藏興趣或者冷知識專長？',
    en: 'What is a niche hobby, random skill, or rabbit hole you love that most new people wouldn’t guess?',
    digDeeper: [
      { zh: '你當初係點樣跌入呢個坑嘅？', en: 'How did you first fall down that rabbit hole?' },
      { zh: '用 20 秒教大家一個入門小知識！', en: 'Teach the table one fun fact about it in 20 seconds!' },
    ],
  },
  {
    id: 'ib-2-02',
    pack: 'icebreaker',
    level: 2,
    minPlayers: 2,
    zh: '你覺得喺認識新朋友嗰陣，點樣嘅話題最容易令你打開話匣子？',
    en: 'When meeting someone new, what kind of topic instantly makes you light up and forget about small talk?',
    digDeeper: [
      { zh: '相反，有邊句寒暄係你最唔知點接落去？', en: 'On the flip side, which small-talk question makes your brain freeze?' },
      { zh: '你通常喺新環境係主動破冰定慢熱觀察型？', en: 'In a new room, are you the warm icebreaker or quiet observer?' },
    ],
  },
  {
    id: 'ib-2-03',
    pack: 'icebreaker',
    level: 2,
    minPlayers: 2,
    zh: '講一件你近年做過覺得「好彩當時有鼓起勇氣去試」嘅新體驗！',
    en: 'Tell us about something new you tried in recent years that made you think, "I’m so glad I said yes to that!"',
    digDeeper: [
      { zh: '試之前你有冇猶豫過？', en: 'Were you nervous right before taking the leap?' },
      { zh: '你今年嘅 Bucket List 仲有邊樣想剔走？', en: 'What is next on your personal curiosity list?' },
    ],
  },
  {
    id: 'ib-2-04',
    pack: 'icebreaker',
    level: 2,
    minPlayers: 2,
    zh: '你最鍾意一年入面邊個季節或者節日？點解？',
    en: 'Which season or time of year feels most like "you," and why?',
    digDeeper: [
      { zh: '嗰個季節有冇一種專屬氣味或者食物令你特別期待？', en: 'Is there a scent, drink, or ritual from that season you love?' },
      { zh: '如果可以永遠停喺 20°C 微涼秋天，你制唔制？', en: 'Would you live in crisp 20°C autumn weather forever if you could?' },
    ],
  },
  {
    id: 'ib-2-05',
    pack: 'icebreaker',
    level: 2,
    minPlayers: 2,
    zh: '你細個嘅夢想職業係咩？同你而家做緊嘅嘢有冇任何奇妙關聯？',
    en: 'What was your childhood dream job, and is there any funny connection to what you do today?',
    digDeeper: [
      { zh: '當時係受邊個人或者邊套戲啟發？', en: 'Who or what inspired that childhood dream?' },
      { zh: '如果轉行冇風險，你會想體驗做一日咩職業？', en: 'If you could job-shadow any profession for one day, which would you pick?' },
    ],
  },
  {
    id: 'ib-2-06',
    pack: 'icebreaker',
    level: 2,
    minPlayers: 2,
    zh: '你手機相簿入面，邊一類相佔咗最多位？（食物、天空、寵物、Meme 圖、定自拍？）',
    en: 'What takes up the most storage in your camera roll — food, skies, pets, memes, screenshots, or people?',
    digDeeper: [
      { zh: '你係「瘋狂影相派」定「用心感受唔點影相派」？', en: 'Do you document everything or stay in the moment and forget to take photos?' },
      { zh: '最近一次忍唔住舉機影低嘅畫面係咩？', en: 'What was the last sight that made you reach for your camera?' },
    ],
  },

  // --- Icebreaker Lv 3 ---
  {
    id: 'ib-3-01',
    pack: 'icebreaker',
    level: 3,
    minPlayers: 2,
    zh: '你最欣賞其他人身上邊一種特質？（例如：真誠、幽默、細心、敢言…）',
    en: 'What quality in another person instantly earns your respect and admiration?',
    digDeeper: [
      { zh: '你身邊有冇一個人正正擁有呢種特質？', en: 'Who in your life embodies that quality beautifully?' },
      { zh: '你自己覺得你亦都喺度努力培養呢樣特質嗎？', en: 'Is that a trait you also try to nurture in yourself?' },
    ],
  },
  {
    id: 'ib-3-02',
    pack: 'icebreaker',
    level: 3,
    minPlayers: 2,
    zh: '喺你成長過程入面，有冇邊句說話或者邊個陌生人嘅善意，你一直記到今日？',
    en: 'Is there a piece of kindness from a stranger or mentor that unexpectedly stayed with you for years?',
    digDeeper: [
      { zh: '嗰次嘅善意當時點樣影響咗你？', en: 'How did that small kindness shift your day or outlook?' },
      { zh: '你有冇試過將類似嘅溫柔傳俾下一個人？', en: 'Have you ever paid a similar small kindness forward?' },
    ],
  },
  {
    id: 'ib-3-03',
    pack: 'icebreaker',
    level: 3,
    minPlayers: 2,
    zh: '當生活節奏好快好忙嗰陣，你會用咩方法提醒自己「慢落嚟唞一唞」？',
    en: 'When life speeds up and feels overwhelming, what grounds you and brings you back to yourself?',
    digDeeper: [
      { zh: '你有冇發現自己開始 Burnout 嘅第一個小訊號？', en: 'What is the earliest warning sign that you need to slow down?' },
      { zh: '最近呢個星期，你覺得自己嘅內心狀態有幾多分（1–10）？', en: 'Honestly, from 1 to 10, how rested does your mind feel this week?' },
    ],
  },
  {
    id: 'ib-3-04',
    pack: 'icebreaker',
    level: 3,
    minPlayers: 2,
    zh: '你覺得一個環境或者一群人，具備咩元素會令你即刻覺得「好安心、好自在」？',
    en: 'What makes a room or a group of people immediately feel warm and safe to you?',
    digDeeper: [
      { zh: '今晚坐喺度傾咗咁耐，有冇令你覺得比開頭放鬆咗好多？', en: 'Do you feel more relaxed now than when we first sat down?' },
      { zh: '你平時係咪會默默照顧喺角落比較安靜嗰個人？', en: 'Do you tend to notice when someone quiet needs a warm invite in?' },
    ],
  },
  {
    id: 'ib-3-05',
    pack: 'icebreaker',
    level: 3,
    minPlayers: 2,
    zh: '有冇一個你以前好執著嘅睇法，但近幾年因為遇到唔同嘅人同事而徹底改變咗？',
    en: 'What is a belief or assumption you used to hold tightly that completely softened or changed over time?',
    digDeeper: [
      { zh: '係咩經歷打開咗你嘅新視角？', en: 'What experience or person opened that new window for you?' },
      { zh: '改變睇法之後，你覺得生活輕鬆咗定豐富咗？', en: 'Did letting go of the old view make life lighter or richer?' },
    ],
  },
  {
    id: 'ib-3-06',
    pack: 'icebreaker',
    level: 3,
    minPlayers: 2,
    zh: '如果可以同世界上任何一位在生或者歷史上嘅人坐喺營火旁傾一個鐘，你會揀邊個？',
    en: 'If you could share an hour by this campfire with anyone — living or from history — who would you invite?',
    digDeeper: [
      { zh: '你第一條想問佢嘅問題會係咩？', en: 'What is the very first question you would ask them?' },
      { zh: '你覺得佢會同你傾得最投契嘅係邊方面？', en: 'What do you think you two would bond over most?' },
    ],
  },

  // --- Icebreaker Lv 4 ---
  {
    id: 'ib-4-01',
    pack: 'icebreaker',
    level: 4,
    minPlayers: 2,
    zh: '你覺得人與人之間可以咁樣萍水相逢、坐埋一齊真誠傾計，係一種點樣嘅緣分？',
    en: 'What does it mean to you when people cross paths and actually skip the surface to have a real conversation?',
    digDeeper: [
      { zh: '你有冇試過同一個識咗唔係好耐嘅人，反而傾到好深嘅心事？', en: 'Have you ever had an unexpectedly deep talk with someone you hadn’t known long?' },
      { zh: '今晚有冇邊個答案令你覺得好有共鳴？', en: 'Which answer tonight unexpectedly resonated with you?' },
    ],
  },
  {
    id: 'ib-4-02',
    pack: 'icebreaker',
    level: 4,
    minPlayers: 2,
    zh: '而家呢個人生階段，你內心最渴望擁有或者守護嘅一樣嘢係咩？（例如：平靜、自由、連結、突破…）',
    en: 'In this exact chapter of your life, what does your heart crave or protect most — peace, freedom, connection, or courage?',
    digDeeper: [
      { zh: '點解偏偏係呢一樣嘢喺而家顯得特別重要？', en: 'Why does that need feel so vivid right now?' },
      { zh: '你覺得自己距離呢種狀態有幾近？', en: 'How close do you feel to living inside that feeling?' },
    ],
  },
  {
    id: 'ib-4-03',
    pack: 'icebreaker',
    level: 4,
    minPlayers: 2,
    zh: '如果有人可以完全明白你內心嘅世界，你最希望佢第一樣理解你嘅係咩？',
    en: 'If someone could effortlessly understand your inner world, what is the first thing you’d want them to know about you?',
    digDeeper: [
      { zh: '呢件事你平時多唔多機會講出嚟？', en: 'Do you get many chances to voice that out loud?' },
      { zh: '講完之後有冇覺得同大家距離近咗一步？', en: 'Does sharing it bring a little warmth to the circle?' },
    ],
  },
  {
    id: 'ib-4-04',
    pack: 'icebreaker',
    level: 4,
    minPlayers: 2,
    zh: '回望你嘅人生故事，邊一個章節雖然最辛苦，但同時令你最為自己感到驕傲？',
    en: 'Looking at your life story so far, which hard chapter quietly makes you proudest of yourself?',
    digDeeper: [
      { zh: '嗰段經歷留咗咩寶貴嘅禮物俾而家嘅你？', en: 'What quiet strength did that chapter leave behind in you?' },
      { zh: '你平時夠唔夠常讚賞自己其實已經做得好好？', en: 'Do you give yourself enough credit for getting through it?' },
    ],
  },
  {
    id: 'ib-4-05',
    pack: 'icebreaker',
    level: 4,
    minPlayers: 2,
    zh: '對你嚟講，「一個值得過嘅人生」唔需要轟轟烈烈，但一定要有咩喺入面？',
    en: 'To you, a life well lived doesn’t have to be loud — what quiet essentials MUST be in it?',
    digDeeper: [
      { zh: '今日或者呢個星期，你有冇感受到其中一樣？', en: 'Did you catch a glimpse of one of those essentials this week?' },
      { zh: '邊個人或者邊件事幫你意識到咩先至真正重要？', en: 'Who or what helped you realize what truly matters?' },
    ],
  },
  {
    id: 'ib-4-06',
    pack: 'icebreaker',
    level: 4,
    minPlayers: 2,
    zh: '經過今晚嘅傾計，你想用邊三個字形容你而家對呢度或者對大家嘅感覺？',
    en: 'After tonight’s conversations, what three words describe how you feel sitting around this fire right now?',
    digDeeper: [
      { zh: '有冇一題係你完場之後返到屋企仲會繼續諗？', en: 'Which question tonight will probably linger in your mind on the way home?' },
      { zh: '希望今晚成為大家記憶入面好溫暖嘅一晚！', en: 'Here’s to turning a casual night into a warm memory.' },
    ],
  },

  // =========================================================================
  // PACK 5: MIDNIGHT PHILOSOPHY (深夜人生) — Lv 1 to Lv 4
  // =========================================================================
  // --- Midnight Lv 1 ---
  {
    id: 'mn-1-01',
    pack: 'midnight',
    level: 1,
    minPlayers: 2,
    zh: '你通常喺夜晚邊個鐘數，個腦會突然變得特別清醒、開始諗人生或者突發奇想？',
    en: 'What late-night hour does your brain suddenly wake up with random philosophical thoughts or wild ideas?',
    digDeeper: [
      { zh: '你最近一次半夜突發奇想係諗緊咩？', en: 'What was your latest 1 AM shower-thought?' },
      { zh: '你會寫低佢，定係第二朝就完全唔記得？', en: 'Do you note it down or let morning erase it?' },
    ],
  },
  {
    id: 'mn-1-02',
    pack: 'midnight',
    level: 1,
    minPlayers: 2,
    zh: '如果世界突然停止時間 3 個鐘（只有你可以自由行），你會拎呢 3 個鐘嚟做咩？',
    en: 'If time froze for everyone except you for 3 peaceful hours, how would you spend them?',
    digDeeper: [
      { zh: '你係會去補眠、周圍探險、定做一件平時唔敢做嘅事？', en: 'Sleep, wander an empty city, or do something wildly playful?' },
      { zh: '時間解凍嗰一秒，你想企喺邊度？', en: 'Where would you be standing when time starts moving again?' },
    ],
  },
  {
    id: 'mn-1-03',
    pack: 'midnight',
    level: 1,
    minPlayers: 2,
    zh: '你相信「緣分同巧合」多啲，定係相信「每件事都係選擇累積出嚟」多啲？',
    en: 'Do you lean more toward fate and serendipity, or do you believe life is mostly the sum of tiny choices?',
    digDeeper: [
      { zh: '有冇一次奇妙巧合令你忍唔住覺得「咁都得？」', en: 'What is the wildest coincidence that ever happened to you?' },
      { zh: '呢個諗法有冇令你面對未知嗰陣安心啲？', en: 'Does that outlook bring you comfort when things feel uncertain?' },
    ],
  },
  {
    id: 'mn-1-04',
    pack: 'midnight',
    level: 1,
    minPlayers: 2,
    zh: '如果可以睇到一本寫住你「所有平行時空版本人生」嘅圖書館，你敢唔敢揭開嚟睇？',
    en: 'If you walked into a library holding books of every alternate version of your life, would you open one?',
    digDeeper: [
      { zh: '如果會揭，你最想睇邊一個「如果當初揀咗另一條路」嘅版本？', en: 'Which "what if I had chosen differently" branch would tempt you most?' },
      { zh: '你會唔會驚睇完反而影響咗當下嘅幸福？', en: 'Would you worry peeking might steal peace from your real life?' },
    ],
  },
  {
    id: 'mn-1-05',
    pack: 'midnight',
    level: 1,
    minPlayers: 2,
    zh: '如果可以永遠保留一種「五感記憶」（某陣氣味、某段聲音或者某道光線），你會揀邊個？',
    en: 'If you could bottle one sensory memory forever — a scent, a sound, or a quality of light — which would you keep?',
    digDeeper: [
      { zh: '嗰種氣味或者聲音帶你返去邊一個年代？', en: 'Where and when does that sensation transport you?' },
      { zh: '你覺得自己係視覺、聽覺定嗅覺記憶最強？', en: 'Which of your senses triggers nostalgia fastest?' },
    ],
  },
  {
    id: 'mn-1-06',
    pack: 'midnight',
    level: 1,
    minPlayers: 2,
    zh: '你覺得「快樂」比較似一場盛大嘅煙花，定係比較似一杯啱啱好溫度嘅熱茶？',
    en: 'Does happiness feel more like a dazzling firework to you, or a warm mug of tea at just the right temperature?',
    digDeeper: [
      { zh: '你細個同而家對「快樂」嘅定義有冇變過？', en: 'Has your definition of happiness shifted as you grew older?' },
      { zh: '最近邊一刻令你覺得「啊，呢個就係幸福」？', en: 'What recent moment felt like pure quiet happiness?' },
    ],
  },

  // --- Midnight Lv 2 ---
  {
    id: 'mn-2-01',
    pack: 'midnight',
    level: 2,
    minPlayers: 2,
    zh: '你人生之中有冇一個「好細微、但事後先發現改變咗成條軌跡」嘅轉捩點？',
    en: 'What seemingly tiny decision in your life ended up quietly changing your entire trajectory?',
    digDeeper: [
      { zh: '當時決定嗰刻你有冇預料到影響咁大？', en: 'Did you have any clue at the time how huge it would become?' },
      { zh: '而家諗返，你慶幸當時咁揀嗎？', en: 'Looking back now, are you grateful it unfolded that way?' },
    ],
  },
  {
    id: 'mn-2-02',
    pack: 'midnight',
    level: 2,
    minPlayers: 2,
    zh: '你覺得自己而家嘅生活，係「跟住自己真正想要嘅節奏行」定「有啲俾外界期望推住走」？',
    en: 'Does your life right now feel paced by your own compass, or partly pulled along by outside expectations?',
    digDeeper: [
      { zh: '有邊一樣外界嘅「應該」，你最想輕輕放低佢？', en: 'Which societal "should" would you love to gently set down?' },
      { zh: '當你完全跟自己心意過一日，會係咩樣？', en: 'What does a day lived 100% on your own rhythm look like?' },
    ],
  },
  {
    id: 'mn-2-03',
    pack: 'midnight',
    level: 2,
    minPlayers: 2,
    zh: '你比較容易因為「做咗但失敗」後悔，定係因為「從來冇試過」而後悔？',
    en: 'Do you ache more over mistakes you made, or chances you never took?',
    digDeeper: [
      { zh: '有冇一個你慶幸自己最後冇退縮嘅決定？', en: 'What is a bold choice you are proud you didn’t talk yourself out of?' },
      { zh: '下一次面對猶豫，你想點樣提醒自己？', en: 'How do you want to coach yourself next time you hesitate?' },
    ],
  },
  {
    id: 'mn-2-04',
    pack: 'midnight',
    level: 2,
    minPlayers: 2,
    zh: '喺「被好多人欣賞」同「被好少數人深深了解」之間，你會點揀？',
    en: 'Would you rather be widely admired by many, or deeply known and cherished by a handful?',
    digDeeper: [
      { zh: '你覺得社交媒體有冇令我哋唔自覺混淆咗呢兩樣嘢？', en: 'Do you think modern life blurs those two together?' },
      { zh: '而家你生命入面有幾多位可以深度傾計嘅人？', en: 'Who are the rare people you can speak without filters to?' },
    ],
  },
  {
    id: 'mn-2-05',
    pack: 'midnight',
    level: 2,
    minPlayers: 2,
    zh: '你覺得「成熟」係學識收起情緒，定係學識誠實面對同表達情緒？',
    en: 'Is true maturity learning to hide your emotions, or learning to feel and express them honestly?',
    digDeeper: [
      { zh: '你細個嘅成長環境係點樣對待情緒嘅？', en: 'How were big feelings handled in the home you grew up in?' },
      { zh: '而家嘅你，同自己嘅情緒相處得點樣？', en: 'How is your relationship with your own emotions these days?' },
    ],
  },
  {
    id: 'mn-2-06',
    pack: 'midnight',
    level: 2,
    minPlayers: 2,
    zh: '如果錢同時間都唔係問題，你會將一生最大嘅心力投入去創造或者探索啲咩？',
    en: 'If money and time vanished as constraints, what would you pour your heart into building, exploring, or caring for?',
    digDeeper: [
      { zh: '嗰樣嘢入面，係咩令你雙眼發光？', en: 'What about that vision makes your eyes light up?' },
      { zh: '其實有冇辦法而家先用 5% 嘅時間體驗吓？', en: 'Is there a tiny 5% version of it you could invite into your life now?' },
    ],
  },

  // --- Midnight Lv 3 ---
  {
    id: 'mn-3-01',
    pack: 'midnight',
    level: 3,
    minPlayers: 2,
    zh: '有冇一種「舊版本嘅自己」，你花咗好耐時間先學識同佢講再見、或者同佢和解？',
    en: 'Is there an older version of yourself that took you a long time to forgive, outgrow, or make peace with?',
    digDeeper: [
      { zh: '你而家會點溫柔咁形容當時嘅佢？', en: 'How would you describe that past self with compassion today?' },
      { zh: '如果可以攬一攬嗰陣嘅自己，你會同佢講咩？', en: 'If you could hug them for a moment, what would you whisper?' },
    ],
  },
  {
    id: 'mn-3-02',
    pack: 'midnight',
    level: 3,
    minPlayers: 2,
    zh: '你覺得自己對「自己」嚴格啲，定對「其他人」寬容啲？點解會咁？',
    en: 'Are you far harsher on yourself than you would ever be to a friend? Why do you think that is?',
    digDeeper: [
      { zh: '你心入面嗰個「批評者聲音」通常喺咩時候最大聲？', en: 'When does your inner critic get loudest?' },
      { zh: '今晚試吓講一樣你值得原諒或者肯定自己嘅事！', en: 'Try naming one thing tonight that you deserve grace or credit for.' },
    ],
  },
  {
    id: 'mn-3-03',
    pack: 'midnight',
    level: 3,
    minPlayers: 2,
    zh: '對你嚟講，「自由」係代表完全冇束縛，定係代表「有能力選擇自己想承擔嘅責任」？',
    en: 'To you, is freedom having zero ties, or having the power to choose what — and who — you devote yourself to?',
    digDeeper: [
      { zh: '你人生中感覺自己「最自由」嘅一刻係幾時？', en: 'When was the freest moment you have ever felt?' },
      { zh: '而家有咩係你甘心樂意背負嘅「甜蜜責任」？', en: 'What commitment in your life feels deeply worth carrying?' },
    ],
  },
  {
    id: 'mn-3-04',
    pack: 'midnight',
    level: 3,
    minPlayers: 2,
    zh: '面對「時間越過越快」同「人事變遷」，你係會覺得傷感多啲，定係反而更加懂得珍惜當下？',
    en: 'As years move faster and seasons shift, do you feel more ache for what passes or deeper gratitude for what is here?',
    digDeeper: [
      { zh: '有冇一個瞬間令你突然覺得「呢刻一定要記實佢」？', en: 'When did you last pause mid-moment and think, "I want to remember this"?' },
      { zh: '你會用咩方式留住重要嘅記憶？', en: 'How do you hold onto memories that matter?' },
    ],
  },
  {
    id: 'mn-3-05',
    pack: 'midnight',
    level: 3,
    minPlayers: 2,
    zh: '你覺得人一生之中，「搵到熱愛嘅事」同「搵到同行嘅人」，邊一樣難啲？',
    en: 'In life, which do you think is rarer — finding work you genuinely love, or finding people you can truly walk beside?',
    digDeeper: [
      { zh: '喺你而家嘅生命裡，你覺得自己喺邊一樣更幸運？', en: 'Which of the two do you feel luckier with right now?' },
      { zh: '兩者之間，邊一樣更能夠喺低谷托住你？', en: 'When life gets rocky, which one steadies your heart more?' },
    ],
  },
  {
    id: 'mn-3-06',
    pack: 'midnight',
    level: 3,
    minPlayers: 2,
    zh: '有冇一樣你曾經以為係「人生失敗」，過咗幾年回望卻發現佢其實係一份偽裝咗嘅禮物？',
    en: 'What setback once felt like a crushing failure, yet years later revealed itself as a disguised gift?',
    digDeeper: [
      { zh: '嗰次經歷幫你避開咗啲咩，或者帶你遇見咗邊個？', en: 'What did that detour protect you from or lead you toward?' },
      { zh: '呢個故事有冇令你對而家面對緊嘅難題多咗一份信心？', en: 'Does remembering that detour give you hope for a current puzzle?' },
    ],
  },

  // --- Midnight Lv 4 ---
  {
    id: 'mn-4-01',
    pack: 'midnight',
    level: 4,
    minPlayers: 2,
    zh: '當所有標籤（職位、身份、年齡、成就）都拎走哂之後，你覺得「最核心嘅自己」究竟係邊個？',
    en: 'When every title, job, age, and achievement is stripped away, who is the truest core of YOU underneath?',
    digDeeper: [
      { zh: '你有幾常停落嚟同呢個「最真實嘅自己」傾計？', en: 'How often do you slow down enough to check in with that core self?' },
      { zh: '嗰個最真實嘅你，而家開心嗎？', en: 'Is that truest version of you feeling heard lately?' },
    ],
  },
  {
    id: 'mn-4-02',
    pack: 'midnight',
    level: 4,
    minPlayers: 2,
    zh: '你有冇一個「一直未完全放低，但你知有一日要學識釋懷」嘅心結或者遺憾？',
    en: 'Is there an ache or regret you haven’t fully let go of yet, even though you know peace waits on the other side?',
    digDeeper: [
      { zh: '你覺得仲差啲咩，先可以溫柔地同佢講再見？', en: 'What would it take to finally set it down gently?' },
      { zh: '你唔需要即刻痊癒，願意承認佢已經係好大嘅勇氣。', en: 'You don’t have to fix it tonight — simply naming it takes real courage.' },
    ],
  },
  {
    id: 'mn-4-03',
    pack: 'midnight',
    level: 4,
    minPlayers: 2,
    zh: '如果聽日就係你人生嘅最後一年，你會最先停止做邊三樣嘢，又會即刻開始做邊一樣嘢？',
    en: 'If you knew you had just one vivid year left, what would you immediately stop worrying about, and what would you begin tomorrow?',
    digDeeper: [
      { zh: '點解我哋成日要等到「最後」先敢放手去做最重要嘅事？', en: 'Why do we wait for urgency to give ourselves permission to live fully?' },
      { zh: '裡面有邊一樣，你其實呢個禮拜就可以做到？', en: 'Which small piece of that could you actually live out this week?' },
    ],
  },
  {
    id: 'mn-4-04',
    pack: 'midnight',
    level: 4,
    minPlayers: 2,
    zh: '喺你心入面，咩先算係真正嘅「愛自己」？你覺得自己而家做到幾多成？',
    en: 'What does truly loving yourself look like in practice — and how gently are you practicing it right now?',
    digDeeper: [
      { zh: '如果用你對待最好朋友嘅方式對自己，今日你會為自己做啲咩？', en: 'If you treated yourself like your dearest friend today, what would you do?' },
      { zh: '邊一刻你會特別為自己嘅善良或者堅持感到驕傲？', en: 'What quiet quality in yourself are you genuinely proud of?' },
    ],
  },
  {
    id: 'mn-4-05',
    pack: 'midnight',
    level: 4,
    minPlayers: 2,
    zh: '你想留俾呢個世界、或者留俾愛你嘅人記憶入面，最深刻嘅一種「感覺」係咩？',
    en: 'What lasting feeling do you hope people carry in their hearts whenever they remember you?',
    digDeeper: [
      { zh: '你覺得身邊嘅人同你相處嗰陣，最常感受到係咩？', en: 'What warmth do you think people already feel around you?' },
      { zh: '你生命入面又有邊個人，曾經留低過呢種光俾你？', en: 'Who once left that exact kind of light inside your memory?' },
    ],
  },
  {
    id: 'mn-4-06',
    pack: 'midnight',
    level: 4,
    minPlayers: 2,
    zh: '喺今晚星空同營火之下，如果可以向宇宙許一個「唔係為錢、純粹為內心安穩」嘅願望，會係咩？',
    en: 'Under tonight’s campfire stars, if you could make one quiet wish purely for your heart’s peace, what would it be?',
    digDeeper: [
      { zh: '想像一下呢個願望實現嗰一日，你嘅神情會係點？', en: 'Picture the morning that wish comes true — how does your chest feel?' },
      { zh: '大家一齊為呢個願望默默祝福一下！', en: 'Let’s hold a quiet cheer for that wish around the fire.' },
    ],
  },
];

export const CARDS = [
  ...BASE_CARDS,
  ...EXTRA_CLASSIC_CARDS,
  ...EXTRA_FRIENDS_CARDS,
  ...EXTRA_COUPLES_CARDS,
  ...EXTRA_ICEBREAKER_CARDS,
  ...EXTRA_MIDNIGHT_CARDS,
];

