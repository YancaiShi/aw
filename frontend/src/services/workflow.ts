import type { ArticleDraft, TitleCandidate, FinalResult } from '@/store/modules/workflow';

// Mock Service to simulate backend/AI behavior
export const workflowService = {
  async createDraft(input: string, type: 'topic' | 'article'): Promise<ArticleDraft> {
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    return {
      digest: '人到中年，最怕的不是忙碌，而是深夜的沉默。本文通过三个真实故事，探讨了中年人如何在责任与自我之间寻找平衡，以及如何通过微小的改变重获生活的掌控感。',
      content: `
        <p>老李今年35岁，在一家互联网公司做技术主管。每天早上8点出门，晚上10点回家，两点一线的生活已经持续了五年。</p>
        <p>那天体检报告出来，医生指着那个箭头说："要注意休息啊。"老李笑了笑，没说话。走出医院大门，他看着车水马龙的街道，突然觉得一阵眩晕。</p>
        <p><strong>"我们拼尽全力，不过是为了维持现状。"</strong>这句话不知是谁说的，却像一根刺，扎进了老李的心里。</p>
        <p>回到家，妻子和孩子已经睡了。餐桌上留着一盏灯，还有一碗温热的粥。老李坐下来，一口一口喝着粥，眼泪突然就掉下来了。</p>
        <p>其实，中年人的崩溃，往往都是悄无声息的。不是因为发生了什么惊天动地的大事，而是一次体检、一次加班、甚至是一次深夜的失眠。</p>
        <p>但生活还得继续。第二天早上，闹钟准时响起，老李洗了把脸，对着镜子里的自己说："加油。"</p>
        <p>也许，这就是中年人的英雄主义：<strong>看清了生活的真相，依然热爱生活。</strong></p>
      `
    };
  },

  async generateTitles(draft: ArticleDraft): Promise<TitleCandidate[]> {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return [
      { 
        rank: 1, 
        title: '35岁那年，体检报告让我失眠了一整夜', 
        type: '情绪式', 
        score: 9, 
        reason: '使用了具体年龄和场景，引发强烈共鸣，点击率预测 10w+' 
      },
      { 
        rank: 2, 
        title: '以为退休就轻松了，没想到这才是开始', 
        type: '转折式', 
        score: 8, 
        reason: '制造了强烈的反差和悬念，适合吸引好奇心强的读者' 
      },
      { 
        rank: 3, 
        title: '菜市场里，藏着中年人最真实的生活', 
        type: '场景式', 
        score: 8, 
        reason: '画面感强，接地气，容易引发对生活本质的思考' 
      },
    ];
  },

  async processArticle(title: string, draft: ArticleDraft): Promise<{ result: FinalResult, report: any }> {
    await new Promise(resolve => setTimeout(resolve, 3000));

    return {
      result: {
        title: title,
        digest: draft.digest,
        content: `
          <section style="font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif; line-height: 1.75; color: #333;">
            <h2 style="font-size: 22px; font-weight: bold; margin-bottom: 20px; color: #000;">${title}</h2>
            
            <section style="background-color: #f7f7f7; padding: 15px; border-radius: 8px; margin-bottom: 24px; font-size: 15px; color: #666;">
              <strong>摘要：</strong>${draft.digest}
            </section>

            ${draft.content.replace(/<p>/g, '<p style="margin-bottom: 1.5em; text-align: justify;">')}
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 40px 0;" />
            
            <p style="text-align: center; color: #999; font-size: 14px;">- END -</p>
          </section>
        `
      },
      report: {
        score: 92,
        evaluation: '文章情感真挚，细节描写到位，符合爆文标准。',
        modifications: [
          '优化了开篇的场景代入感',
          '调整了部分段落的节奏',
          '增强了金句的视觉呈现'
        ]
      }
    };
  }
};
