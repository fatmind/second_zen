import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { zenRetreats } from "@/db/schema";
import { RETREAT_SCHEDULE } from "@/lib/schedule";

/**
 * 初始化种子数据：创建径山大慧禅修第14期活动
 *
 * POST /api/seed          → 用真实日期 2024-09-18
 * POST /api/seed?today=1  → 用今天日期（方便 demo 测试）
 */
export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const useToday = searchParams.get("today") === "1";

  // 先检查是否已存在
  const existing = await db.select().from(zenRetreats).get();
  if (existing) {
    return NextResponse.json({
      message: "Retreat already exists, delete it first if you want to re-seed",
      retreat: existing,
    });
  }

  let startTime: Date;
  let endTime: Date;

  if (useToday) {
    // demo 模式：活动从今天 13:00 开始
    startTime = new Date();
    startTime.setHours(13, 0, 0, 0);
    endTime = new Date(startTime);
    endTime.setDate(endTime.getDate() + 2);
    endTime.setHours(16, 0, 0, 0);
  } else {
    // 真实日期：2024年9月18日 13:00 - 9月20日 16:00 (UTC+8)
    startTime = new Date("2024-09-18T05:00:00.000Z"); // 13:00 CST = 05:00 UTC
    endTime = new Date("2024-09-20T08:00:00.000Z");   // 16:00 CST = 08:00 UTC
  }

  const retreatId = "jingshan_2024014";

  await db.insert(zenRetreats).values({
    retreatId,
    name: "径山大慧禅修 第14期",
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    status: "UPCOMING",
    scheduleDetails: JSON.stringify(RETREAT_SCHEDULE),
    createdAt: new Date().toISOString(),
  });

  const retreat = await db.select().from(zenRetreats).get();

  return NextResponse.json({
    message: `Seed created (${useToday ? "today mode" : "real date 2024-09-18"})`,
    retreat: {
      ...retreat,
      scheduleDetails: `[${RETREAT_SCHEDULE.length} items]`, // 不输出完整 JSON，太长
    },
    schedulePreview: RETREAT_SCHEDULE.map((s) => ({
      day: s.dayOffset + 1,
      time: s.time + (s.endTime ? `-${s.endTime}` : ""),
      item: s.item,
      location: s.location,
    })),
  });
}
