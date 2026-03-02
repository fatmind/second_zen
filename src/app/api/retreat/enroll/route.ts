import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { enrollUserInRetreat } from "@/lib/retreat-engine";
import { db } from "@/db";
import { zenRetreats } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST() {
  const userId = await getSession();
  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // 找到当前可报名的禅修活动（UPCOMING 或 ONGOING）
  const retreats = await db
    .select()
    .from(zenRetreats)
    .where(eq(zenRetreats.status, "UPCOMING"));

  // 也找 ONGOING 的
  const ongoingRetreats = await db
    .select()
    .from(zenRetreats)
    .where(eq(zenRetreats.status, "ONGOING"));

  const retreat = retreats[0] || ongoingRetreats[0];
  if (!retreat) {
    return NextResponse.json({ error: "No available retreat" }, { status: 404 });
  }

  const result = await enrollUserInRetreat(userId, retreat.retreatId);

  return NextResponse.json({
    success: true,
    participantId: result.participantId,
    alreadyEnrolled: result.alreadyEnrolled,
    retreatName: retreat.name,
  });
}
