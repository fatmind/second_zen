import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { retreatParticipants, retreatDiaries } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const userId = await getSession();
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // 找用户最近的参与记录
  const participant = await db
    .select()
    .from(retreatParticipants)
    .where(eq(retreatParticipants.userId, userId))
    .orderBy(desc(retreatParticipants.enrollTime))
    .get();

  if (!participant) {
    return NextResponse.json({ error: "No participation found" }, { status: 404 });
  }

  // 获取日记
  const diary = await db
    .select()
    .from(retreatDiaries)
    .where(eq(retreatDiaries.participantId, participant.participantId))
    .get();

  if (!diary) {
    return NextResponse.json({ error: "Diary not generated yet" }, { status: 404 });
  }

  return NextResponse.json(diary);
}
