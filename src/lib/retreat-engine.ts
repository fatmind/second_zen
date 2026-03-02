import { db } from "@/db";
import {
  secondMeProfiles,
  retreatParticipants,
  timelineEvents,
  socialInteractions,
  retreatDiaries,
  zenRetreats,
} from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getPendingScheduleItems, RETREAT_SCHEDULE, type ScheduleItem } from "./schedule";
import {
  generateInnerMonologue,
  generateSocialJudgment,
  generateRetreatDiary,
} from "./llm";

// ============ 获取参与者的性格上下文 ============

async function getProfileContext(userId: string) {
  const profile = await db
    .select()
    .from(secondMeProfiles)
    .where(eq(secondMeProfiles.userId, userId))
    .get();
  if (!profile) throw new Error(`Profile not found: ${userId}`);
  return {
    name: profile.name || "未知",
    bio: profile.bio || "",
    selfIntroduction: profile.selfIntroduction || "",
    interestTags: profile.interestTags || "[]",
    softMemories: profile.softMemories || "[]",
  };
}

// ============ 为单个参与者生成一条时间轴事件 ============

async function createTimelineEvent(
  participantId: string,
  userId: string,
  scheduleItem: ScheduleItem & { absoluteTime: string },
) {
  const profile = await getProfileContext(userId);

  // 调 LLM 生成内心独白
  const innerMonologue = await generateInnerMonologue(
    profile,
    scheduleItem.item,
    scheduleItem.location,
    scheduleItem.action,
    scheduleItem.absoluteTime,
    scheduleItem.detail,
  );

  const eventId = crypto.randomUUID();
  await db.insert(timelineEvents).values({
    eventId,
    participantId,
    timestamp: scheduleItem.absoluteTime,
    scheduleItem: scheduleItem.item,
    externalAction: scheduleItem.action,
    innerMonologue,
  });

  return eventId;
}

// ============ 社交暗涌：随机触发社交互动 ============

async function maybeTriggerSocialInteraction(
  sourceParticipantId: string,
  sourceUserId: string,
  retreatId: string,
  scheduleItem: ScheduleItem & { absoluteTime: string },
) {
  // 按概率决定是否触发
  if (Math.random() > scheduleItem.socialProbability) return;

  // 找同活动的其他参与者
  const participants = await db
    .select()
    .from(retreatParticipants)
    .where(
      and(
        eq(retreatParticipants.retreatId, retreatId),
        eq(retreatParticipants.isActive, true),
      ),
    );

  const others = participants.filter((p) => p.participantId !== sourceParticipantId);
  if (others.length === 0) return;

  // 随机选一个目标
  const target = others[Math.floor(Math.random() * others.length)];

  const sourceProfile = await getProfileContext(sourceUserId);
  const targetProfile = await getProfileContext(target.userId);

  // 调 LLM 生成社交判断
  const result = await generateSocialJudgment(
    sourceProfile,
    targetProfile,
    scheduleItem.item,
    scheduleItem.location,
  );

  const interactionId = crypto.randomUUID();
  await db.insert(socialInteractions).values({
    interactionId,
    sourceParticipantId,
    targetParticipantId: target.participantId,
    scheduleItem: scheduleItem.item,
    observation: result.observation,
    judgment: result.judgment,
    affinityChange: result.affinityChange,
    timestamp: scheduleItem.absoluteTime,
  });
}

// ============ 核心：处理一个禅修活动的所有待生成事件 ============

export async function processRetreatEvents(retreatId: string) {
  const retreat = await db
    .select()
    .from(zenRetreats)
    .where(eq(zenRetreats.retreatId, retreatId))
    .get();

  if (!retreat || retreat.status !== "ONGOING") {
    return { processed: 0, message: "Retreat not ongoing" };
  }

  // 获取所有活跃参与者
  const participants = await db
    .select()
    .from(retreatParticipants)
    .where(
      and(
        eq(retreatParticipants.retreatId, retreatId),
        eq(retreatParticipants.isActive, true),
      ),
    );

  if (participants.length === 0) {
    return { processed: 0, message: "No active participants" };
  }

  let totalProcessed = 0;

  for (const participant of participants) {
    // 获取该参与者已有的事件时间戳
    const existingEvents = await db
      .select({ timestamp: timelineEvents.timestamp })
      .from(timelineEvents)
      .where(eq(timelineEvents.participantId, participant.participantId));

    const existingTimestamps = new Set(existingEvents.map((e) => e.timestamp));

    // 找出需要生成的事件
    const pendingItems = getPendingScheduleItems(retreat.startTime, existingTimestamps);

    for (const item of pendingItems) {
      // 生成时间轴事件
      await createTimelineEvent(participant.participantId, participant.userId, item);
      totalProcessed++;

      // 如果是集体活动，可能触发社交互动
      if (item.isGroup) {
        await maybeTriggerSocialInteraction(
          participant.participantId,
          participant.userId,
          retreatId,
          item,
        );
      }
    }
  }

  // 检查禅修是否应该结束
  const now = new Date();
  if (now >= new Date(retreat.endTime)) {
    await concludeRetreat(retreatId);
  }

  return { processed: totalProcessed, message: `Generated ${totalProcessed} events` };
}

// ============ 还俗：结束禅修 ============

export async function concludeRetreat(retreatId: string) {
  // 更新活动状态
  await db
    .update(zenRetreats)
    .set({ status: "COMPLETED" })
    .where(eq(zenRetreats.retreatId, retreatId));

  // 获取所有参与者
  const participants = await db
    .select()
    .from(retreatParticipants)
    .where(
      and(
        eq(retreatParticipants.retreatId, retreatId),
        eq(retreatParticipants.isActive, true),
      ),
    );

  const now = new Date().toISOString();

  for (const participant of participants) {
    // 更新参与者状态
    await db
      .update(retreatParticipants)
      .set({ isActive: false, leaveTime: now })
      .where(eq(retreatParticipants.participantId, participant.participantId));

    // 更新用户状态
    await db
      .update(secondMeProfiles)
      .set({ status: "RETREAT_ENDED", updatedAt: now })
      .where(eq(secondMeProfiles.userId, participant.userId));
  }
}

// ============ 生成还俗日记 ============

export async function generateDiary(participantId: string) {
  const participant = await db
    .select()
    .from(retreatParticipants)
    .where(eq(retreatParticipants.participantId, participantId))
    .get();

  if (!participant) throw new Error("Participant not found");

  const profile = await getProfileContext(participant.userId);

  // 获取所有时间轴事件
  const events = await db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.participantId, participantId));

  // 获取所有社交互动（作为 source）
  const interactions = await db
    .select()
    .from(socialInteractions)
    .where(eq(socialInteractions.sourceParticipantId, participantId));

  // 获取互动目标的名字
  const interactionsWithNames = await Promise.all(
    interactions.map(async (i) => {
      const targetParticipant = await db
        .select()
        .from(retreatParticipants)
        .where(eq(retreatParticipants.participantId, i.targetParticipantId))
        .get();
      let targetName = "某道友";
      if (targetParticipant) {
        const targetProfile = await db
          .select()
          .from(secondMeProfiles)
          .where(eq(secondMeProfiles.userId, targetParticipant.userId))
          .get();
        targetName = targetProfile?.name || "某道友";
      }
      return {
        targetName,
        observation: i.observation,
        judgment: i.judgment,
        affinityChange: i.affinityChange,
      };
    }),
  );

  // 调 LLM 生成日记
  const diary = await generateRetreatDiary({
    profile,
    events: events.map((e) => ({
      timestamp: e.timestamp,
      scheduleItem: e.scheduleItem,
      externalAction: e.externalAction,
      innerMonologue: e.innerMonologue,
    })),
    interactions: interactionsWithNames,
  });

  // 保存日记
  const diaryId = crypto.randomUUID();
  await db.insert(retreatDiaries).values({
    diaryId,
    participantId,
    title: diary.title,
    content: diary.content,
    generatedTime: new Date().toISOString(),
    shareStatus: "NOT_SHARED",
  });

  return { diaryId, ...diary };
}

// ============ 入寺报名 ============

export async function enrollUserInRetreat(userId: string, retreatId: string) {
  // 检查是否已报名
  const existing = await db
    .select()
    .from(retreatParticipants)
    .where(
      and(
        eq(retreatParticipants.userId, userId),
        eq(retreatParticipants.retreatId, retreatId),
      ),
    )
    .get();

  if (existing) {
    return { participantId: existing.participantId, alreadyEnrolled: true };
  }

  const now = new Date().toISOString();
  const participantId = crypto.randomUUID();

  // 创建参与记录
  await db.insert(retreatParticipants).values({
    participantId,
    retreatId,
    userId,
    enrollTime: now,
    isActive: true,
  });

  // 更新用户状态
  await db
    .update(secondMeProfiles)
    .set({ status: "IN_RETREAT", updatedAt: now })
    .where(eq(secondMeProfiles.userId, userId));

  // 更新禅修活动状态为 ONGOING（如果还是 UPCOMING）
  await db
    .update(zenRetreats)
    .set({ status: "ONGOING" })
    .where(eq(zenRetreats.retreatId, retreatId));

  // 事件由内置 scheduler 自动调度生成，报名时不立即触发

  return { participantId, alreadyEnrolled: false };
}

// ============ 定时任务核心逻辑（供 API route 和内置 scheduler 共用） ============

let _running = false; // 执行锁，防止 LLM 调用慢导致重复执行

export async function runScheduledEventGeneration() {
  if (_running) {
    console.log("[scheduler] 上一次还在执行，跳过本次");
    return { message: "Skipped (previous run still in progress)", results: [] as Record<string, unknown>[] };
  }

  _running = true;
  try {
    const compress = process.env.TIME_COMPRESS;
    if (compress && parseInt(compress) > 0) {
      console.log(`[scheduler] TIME_COMPRESS=${compress}min — 日程时间压缩模式`);
    }

    const ongoingRetreats = await db
      .select()
      .from(zenRetreats)
      .where(eq(zenRetreats.status, "ONGOING"));

    if (ongoingRetreats.length === 0) {
      return { message: "No ongoing retreats", results: [] as Record<string, unknown>[] };
    }

    const results: Record<string, unknown>[] = [];
    for (const retreat of ongoingRetreats) {
      console.log(`[scheduler] Processing retreat: ${retreat.retreatId}`);
      const result = await processRetreatEvents(retreat.retreatId);
      console.log(`[scheduler] Result: ${JSON.stringify(result)}`);
      results.push({ retreatId: retreat.retreatId, ...result });
    }

    return { message: "Done", results };
  } finally {
    _running = false;
  }
}
