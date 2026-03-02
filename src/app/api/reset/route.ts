import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  retreatDiaries,
  socialInteractions,
  timelineEvents,
  retreatParticipants,
  zenRetreats,
  secondMeProfiles,
} from "@/db/schema";
import { clearSession } from "@/lib/session";

/**
 * POST /api/reset
 *
 * 一键清空所有数据（含用户账号），回到全新状态。
 * 清空后需要重新登录、重新 seed。
 */
export async function POST() {
  // 按外键依赖顺序删除
  const deleted = {
    diaries: (await db.delete(retreatDiaries).returning()).length,
    interactions: (await db.delete(socialInteractions).returning()).length,
    events: (await db.delete(timelineEvents).returning()).length,
    participants: (await db.delete(retreatParticipants).returning()).length,
    retreats: (await db.delete(zenRetreats).returning()).length,
    users: (await db.delete(secondMeProfiles).returning()).length,
  };

  // 清除登录态
  await clearSession();

  return NextResponse.json({
    message: "已清空所有数据",
    deleted,
  });
}
