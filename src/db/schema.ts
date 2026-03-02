import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// SecondMe 用户档案
export const secondMeProfiles = sqliteTable("second_me_profiles", {
  userId: text("user_id").primaryKey(),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token"),
  name: text("name"),
  avatar: text("avatar"),
  bio: text("bio"),
  selfIntroduction: text("self_introduction"),
  interestTags: text("interest_tags"), // JSON string
  softMemories: text("soft_memories"), // JSON string
  status: text("status").default("NORMAL").notNull(), // NORMAL | IN_RETREAT | RETREAT_ENDED
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// 禅修活动
export const zenRetreats = sqliteTable("zen_retreats", {
  retreatId: text("retreat_id").primaryKey(),
  name: text("name").notNull(),
  startTime: text("start_time").notNull(), // ISO datetime
  endTime: text("end_time").notNull(),
  status: text("status").default("UPCOMING").notNull(), // UPCOMING | ONGOING | COMPLETED
  scheduleDetails: text("schedule_details").notNull(), // JSON string
  createdAt: text("created_at").notNull(),
});

// 禅修参与者
export const retreatParticipants = sqliteTable("retreat_participants", {
  participantId: text("participant_id").primaryKey(),
  retreatId: text("retreat_id")
    .notNull()
    .references(() => zenRetreats.retreatId),
  userId: text("user_id")
    .notNull()
    .references(() => secondMeProfiles.userId),
  enrollTime: text("enroll_time").notNull(),
  leaveTime: text("leave_time"),
  isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
});

// 时间轴事件
export const timelineEvents = sqliteTable("timeline_events", {
  eventId: text("event_id").primaryKey(),
  participantId: text("participant_id")
    .notNull()
    .references(() => retreatParticipants.participantId),
  timestamp: text("timestamp").notNull(), // ISO datetime
  scheduleItem: text("schedule_item").notNull(),
  externalAction: text("external_action").notNull(),
  innerMonologue: text("inner_monologue"),
});

// 社交互动记录
export const socialInteractions = sqliteTable("social_interactions", {
  interactionId: text("interaction_id").primaryKey(),
  sourceParticipantId: text("source_participant_id")
    .notNull()
    .references(() => retreatParticipants.participantId),
  targetParticipantId: text("target_participant_id")
    .notNull()
    .references(() => retreatParticipants.participantId),
  scheduleItem: text("schedule_item"),
  observation: text("observation"),
  judgment: text("judgment"),
  affinityChange: integer("affinity_change").default(0),
  timestamp: text("timestamp").notNull(),
});

// 还俗日记
export const retreatDiaries = sqliteTable("retreat_diaries", {
  diaryId: text("diary_id").primaryKey(),
  participantId: text("participant_id")
    .notNull()
    .references(() => retreatParticipants.participantId),
  title: text("title"),
  content: text("content"),
  generatedTime: text("generated_time").notNull(),
  shareStatus: text("share_status").default("NOT_SHARED").notNull(), // NOT_SHARED | SHARED_TO_TIMELINE
});
