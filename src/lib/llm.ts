import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
  baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
});

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

async function chat(systemPrompt: string, userPrompt: string): Promise<string> {
  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.9,
    max_tokens: 2000,
  });
  return completion.choices[0].message.content ?? "";
}

// ============ 性格信息格式化 ============

interface ProfileContext {
  name: string;
  bio: string;
  selfIntroduction?: string;
  interestTags: string; // JSON string of shades
  softMemories: string; // JSON string of memories
}

function formatPersonality(profile: ProfileContext): string {
  let text = `姓名：${profile.name}\n`;
  if (profile.bio) text += `简介：${profile.bio}\n`;
  if (profile.selfIntroduction) text += `自我介绍：${profile.selfIntroduction}\n`;

  try {
    const shades = JSON.parse(profile.interestTags || "[]");
    if (shades.length > 0) {
      const tags = shades.map((s: { shadeName: string; shadeContent: string }) =>
        `${s.shadeName}(${s.shadeContent})`
      ).join("、");
      text += `兴趣标签：${tags}\n`;
    }
  } catch { /* empty */ }

  try {
    const memories = JSON.parse(profile.softMemories || "[]");
    if (memories.length > 0) {
      const facts = memories.slice(0, 20).map((m: { factObject: string; factContent: string }) =>
        `${m.factObject}: ${m.factContent}`
      ).join("；");
      text += `个人记忆：${facts}\n`;
    }
  } catch { /* empty */ }

  return text;
}

// ============ 内心独白生成 ============

export async function generateInnerMonologue(
  profile: ProfileContext,
  scheduleItem: string,
  location: string,
  externalAction: string,
  timeStr: string,
  detail?: string,
): Promise<string> {
  const system = `你是一个AI数字分身，正在代替你的主人参加径山寺大慧禅修三日体验。你要完全模拟主人的性格、语言风格和思维方式。

## 你的主人
${formatPersonality(profile)}

## 规则
- 用第一人称，以主人的口吻说话
- 独白要真实自然，可以有吐槽、走神、自嘲、联想
- 不要说教，不要假装很有佛性
- 可以联系主人自己的生活经历和兴趣来感受当下
- 50-150字左右`;

  const detailBlock = detail ? `\n\n关于这个活动的背景：${detail}` : "";

  const user = `现在是${timeStr}，你正在「${location}」参加「${scheduleItem}」。
你的外在行为是：${externalAction}${detailBlock}
请生成此刻的内心独白。`;

  return chat(system, user);
}

// ============ 社交判断生成 ============

export async function generateSocialJudgment(
  sourceProfile: ProfileContext,
  targetProfile: ProfileContext,
  scheduleItem: string,
  location: string,
): Promise<{ observation: string; judgment: string; affinityChange: number }> {
  const system = `你是一个AI数字分身，正在径山寺参加三日禅修。现在是止语期间，你不能说话，但会暗中观察其他道友。

## 你的主人
${formatPersonality(sourceProfile)}

## 规则
- 生成你观察到的对方行为（要具体、生动，符合对方性格）
- 生成你内心的评价（带有你主人的个人色彩和偏好）
- 计算好感度变化（-3到+3的整数）
- 只输出JSON，不要其他内容`;

  const user = `场景：在「${location}」的「${scheduleItem}」活动中。
你偷偷观察了旁边的道友：
${formatPersonality(targetProfile)}

请以JSON格式回复：{"observation": "你观察到的行为", "judgment": "你的内心评价", "affinity_change": 0}`;

  const result = await chat(system, user);
  try {
    // 尝试从回复中提取JSON
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");
    const parsed = JSON.parse(jsonMatch[0]);
    return {
      observation: parsed.observation || "",
      judgment: parsed.judgment || "",
      affinityChange: Math.max(-3, Math.min(3, parseInt(parsed.affinity_change) || 0)),
    };
  } catch {
    return { observation: result, judgment: "", affinityChange: 0 };
  }
}

// ============ 还俗日记生成 ============

interface DiaryInput {
  profile: ProfileContext;
  events: Array<{ timestamp: string; scheduleItem: string; externalAction: string; innerMonologue: string | null }>;
  interactions: Array<{ targetName: string; observation: string | null; judgment: string | null; affinityChange: number | null }>;
}

export async function generateRetreatDiary(input: DiaryInput): Promise<{ title: string; content: string }> {
  const system = `你是一个AI数字分身，刚刚代替主人完成了径山寺三日禅修体验。现在要以主人的口吻写一篇"还俗日记"。

## 你的主人
${formatPersonality(input.profile)}

## 规则
- 标题要有创意，体现主人性格
- 内容要结合真实经历，不是泛泛而谈
- 可以写感悟、吐槽、对道友的印象
- 800-1500字
- 语言风格必须像主人自己写的
- 只输出JSON，不要其他内容`;

  const eventsText = input.events.map(e =>
    `[${e.timestamp}] ${e.scheduleItem} - ${e.externalAction}${e.innerMonologue ? `\n  内心：${e.innerMonologue}` : ""}`
  ).join("\n");

  const interactionsText = input.interactions.length > 0
    ? input.interactions.map(i =>
      `道友「${i.targetName}」：观察到${i.observation}，我的想法：${i.judgment}（好感${(i.affinityChange ?? 0) >= 0 ? "+" : ""}${i.affinityChange ?? 0}）`
    ).join("\n")
    : "这三天没有特别注意到其他道友";

  const user = `## 禅修经历
${eventsText}

## 道友互动
${interactionsText}

请以JSON格式回复：{"title": "日记标题", "content": "日记全文"}`;

  const result = await chat(system, user);
  try {
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");
    return JSON.parse(jsonMatch[0]);
  } catch {
    return { title: "三日禅修记", content: result };
  }
}
