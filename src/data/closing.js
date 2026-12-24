/** "熄火收場": one last question each. Short, warm, answerable by anyone. */
export const CLOSING_CARDS = [
  { id: 'end-1', zh: '今晚邊個講過嘅一句嘢，你會記住返屋企？', en: 'Which line from tonight will you carry home?' },
  { id: 'end-2', zh: '今晚你發現咗邊個有一面係你以前唔知嘅？', en: 'Who showed you a side of them you had never seen?' },
  { id: 'end-3', zh: '同你右手邊嗰位講一句多謝，多謝佢乜嘢？', en: 'Say thank you to the person on your right. What for?' },
  { id: 'end-4', zh: '今晚邊一刻你笑得最開心？', en: 'When did you laugh hardest tonight?' },
  { id: 'end-5', zh: '下次再圍埋，你想一齊做啲乜？', en: 'What should we all do together next time?' },
  { id: 'end-6', zh: '有冇一條題目，你想再答多次？今次點答？', en: 'Which question would you like to answer again, and how?' },
  { id: 'end-7', zh: '用三個字形容今晚。', en: 'Describe tonight in three words.' },
  { id: 'end-8', zh: '今晚有邊句說話，你想講但未講？', en: 'What did you want to say tonight but have not yet?' },
  { id: 'end-9', zh: '聽日起身，你想帶住今晚邊種感覺？', en: 'Which feeling from tonight do you want to wake up with?' },
  { id: 'end-10', zh: '祝在座其中一位一件好事，你會祝邊個、祝乜？', en: 'Wish one person here something good. Who, and what?' },
  { id: 'end-11', zh: '如果今晚有個名，你會叫佢做乜？', en: 'If tonight had a title, what would it be?' },
  { id: 'end-12', zh: '今晚傾過嘅嘢，邊樣令你諗多咗？', en: 'What from tonight made you think twice?' },
].map((c) => ({ ...c, level: 4, closing: true }));
