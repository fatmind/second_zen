import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { retreatParticipants, timelineEvents, socialInteractions } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const userId = await getSession();
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const participantId = searchParams.get("participantId");

  // 如果没传 participantId，找用户最近的活跃参与记录
  let pid = participantId;
  if (!pid) {
    const participant = await db
      .select()
      .from(retreatParticipants)
      .where(eq(retreatParticipants.userId, userId))
      .orderBy(desc(retreatParticipants.enrollTime))
      .get();

    if (!participant) {
      return NextResponse.json({ error: "No participation found" }, { status: 404 });
    }
    pid = participant.participantId;
  }

  // 获取时间轴事件
  const events = await db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.participantId, pid))
    .orderBy(timelineEvents.timestamp);

  // 获取社交互动（作为 source）
  const interactions = await db
    .select()
    .from(socialInteractions)
    .where(eq(socialInteractions.sourceParticipantId, pid))
    .orderBy(socialInteractions.timestamp);

  return NextResponse.json({
    participantId: pid,
    events,
    interactions,
  });
}
