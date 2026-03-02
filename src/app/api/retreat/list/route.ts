import { NextResponse } from "next/server";
import { db } from "@/db";
import { zenRetreats, retreatParticipants } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * GET /api/retreat/list
 * 查询所有禅修活动（含参与人数）
 */
export async function GET() {
  const retreats = await db.select().from(zenRetreats);

  const result = await Promise.all(
    retreats.map(async (r) => {
      const participants = await db
        .select()
        .from(retreatParticipants)
        .where(eq(retreatParticipants.retreatId, r.retreatId));

      return {
        ...r,
        scheduleDetails: JSON.parse(r.scheduleDetails), // 解析成对象返回
        participantCount: participants.length,
        activeParticipantCount: participants.filter((p) => p.isActive).length,
      };
    }),
  );

  return NextResponse.json({ total: result.length, retreats: result });
}
