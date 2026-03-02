import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { secondMeProfiles, retreatParticipants, zenRetreats } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const userId = await getSession();

  // 查找当前可用的禅修活动
  const retreats = await db.select().from(zenRetreats);
  const activeRetreat = retreats.find(
    (r) => r.status === "ONGOING" || r.status === "UPCOMING",
  );

  // 用户信息（如果已登录）
  let user = null;
  let participation = null;

  if (userId) {
    user = await db
      .select({
        userId: secondMeProfiles.userId,
        name: secondMeProfiles.name,
        avatar: secondMeProfiles.avatar,
        bio: secondMeProfiles.bio,
        status: secondMeProfiles.status,
      })
      .from(secondMeProfiles)
      .where(eq(secondMeProfiles.userId, userId))
      .get();

    participation = await db
      .select()
      .from(retreatParticipants)
      .where(eq(retreatParticipants.userId, userId))
      .orderBy(desc(retreatParticipants.enrollTime))
      .get();
  }

  return NextResponse.json({
    retreat: activeRetreat || null,
    user,
    participation,
  });
}
