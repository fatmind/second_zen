import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { retreatParticipants } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { generateDiary } from "@/lib/retreat-engine";

export async function POST() {
  const userId = await getSession();
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const participant = await db
    .select()
    .from(retreatParticipants)
    .where(eq(retreatParticipants.userId, userId))
    .orderBy(desc(retreatParticipants.enrollTime))
    .get();

  if (!participant) {
    return NextResponse.json({ error: "No participation found" }, { status: 404 });
  }

  const diary = await generateDiary(participant.participantId);
  return NextResponse.json(diary);
}
