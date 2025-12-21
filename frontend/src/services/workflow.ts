import type { ArticleDraft, TitleCandidate, FinalResult } from '@/store/modules/workflow';

// Mock Service to simulate backend/AI behavior
export const workflowService = {
  async createDraft(input: string, type: 'topic' | 'article'): Promise<ArticleDraft> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const isTopic = type === 'topic';
    const keyword = input.trim() || '生活';
    
    // Dynamic content generation based on input
    const digest = isTopic 
      ? `关于"${keyword}"的深度思考：本文通过独特的视角，探讨了${keyword}在当下的意义，以及我们如何从中获得新的感悟。`
      : `这是一篇关于原文的深度改写。通过重构核心观点，我们提炼出了"${keyword.substring(0, 10)}..."背后的深层逻辑。`;

    const content = `
      <p>在快节奏的现代生活中，我们常常会被<strong>${keyword}</strong>所困扰。${isTopic ? '这是一个值得深思的话题。' : '原文中提到的观点引发了广泛共鸣。'}</p>
      <p>记得有一次，我遇到类似的情况。那种感觉就像是：<em>"我们在寻找答案的过程中，往往忘记了问题本身。"</em></p>
      <p>从某种意义上说，${keyword}不仅仅是一个现象，更是一种隐喻。它折射出我们内心深处对于确定性的渴望。</p>
      <p>专家指出，面对${keyword}，我们需要保持一种"松弛感"。不是逃避，而是以更从容的姿态去应对挑战。</p>
      <p>最后，我想说：<strong>无论环境如何变化，保持本心才是应对${keyword}的最好方式。</strong></p>
      <p>愿我们都能在纷繁复杂的世界中，找到属于自己的那份宁静。</p>
    `;

    return {
      digest,
      content
    };
  },

  async generateTitles(draft: ArticleDraft): Promise<TitleCandidate[]> {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Extract a keyword from the draft digest for relevance
    const match = draft.digest.match(/关于"(.+?)"/);
    const keyword = match ? match[1] : '这个话题';
    
    // Randomize titles to simulate regeneration
    const variations = [
      [
        { template: `深度好文：为什么90%的人都误解了${keyword}？`, type: '悬念式', reason: '利用认知反差制造悬念，吸引点击，预期点击率 10w+' },
        { template: `${keyword}的真相：成年人的世界，没有容易二字`, type: '情绪式', reason: '触动大众情绪痛点，引发强烈共鸣' },
        { template: `建议收藏！关于${keyword}的3个底层逻辑`, type: '干货式', reason: '实用价值导向，吸引追求自我提升的用户' }
      ],
      [
        { template: `彻底讲透${keyword}：一个普通人的逆袭之路`, type: '故事式', reason: '代入感强，通过人物命运吸引读者' },
        { template: `别让${keyword}毁了你：30岁以后才懂的道理`, type: '警示式', reason: '制造焦虑感与紧迫感，促使点击' },
        { template: `${keyword}高级指南：普通人如何弯道超车？`, type: '干货式', reason: '满足用户功利性需求，点击率稳定' }
      ],
      [
        { template: `刚刚，${keyword}上了热搜，但我看到了另一面`, type: '热点式', reason: '结合时事热点，提供独特视角' },
        { template: `关于${keyword}，这可能是我听过最狠的大实话`, type: '观点式', reason: '态度鲜明，引发争议与讨论' },
        { template: `如果${keyword}也有段位，你在哪一层？`, type: '趣味式', reason: '游戏化思维，激发用户攀比与好奇心' }
      ]
    ];

    const setIndex = Math.floor(Math.random() * variations.length);
    const selectedSet = variations[setIndex];

    return selectedSet.map((item, index) => ({
      rank: index + 1,
      title: item.template,
      type: item.type,
      score: 9 - index, // 9, 8, 7
      reason: item.reason
    }));
  },

  async processArticle(title: string, draft: ArticleDraft): Promise<{ result: FinalResult, report: any }> {
    await new Promise(resolve => setTimeout(resolve, 2500));

    return {
      result: {
        title: title,
        digest: draft.digest,
        content: `
          <section style="font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif; line-height: 1.8; color: #333;">
            <h2 style="font-size: 22px; font-weight: bold; margin-bottom: 20px; color: #000;">${title}</h2>
            
            <section style="background-color: #f7f7f7; padding: 15px; border-radius: 8px; margin-bottom: 24px; font-size: 15px; color: #666; border-left: 4px solid #3b82f6;">
              <strong>摘要：</strong>${draft.digest}
            </section>

            ${draft.content.replace(/<p>/g, '<p style="margin-bottom: 1.5em; text-align: justify; font-size: 16px;">')}
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 40px 0;" />
            
            <p style="text-align: center; color: #999; font-size: 14px;">- END -</p>
          </section>
        `
      },
      report: {
        score: 92,
        evaluation: '文章结构完整，观点鲜明，情感真挚，符合爆款内容的传播规律。',
        modifications: [
          '优化了标题的吸引力',
          '增强了段落间的逻辑衔接',
          '调整了排版，提升阅读体验'
        ]
      }
    };
  }
};
