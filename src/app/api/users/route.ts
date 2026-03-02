import { NextResponse } from "next/server";
import { db } from "@/db";
import { secondMeProfiles } from "@/db/schema";

/**
 * GET /api/users - 查询所有用户，返回表中原始数据
 */
export async function GET() {
  const users = await db.select().from(secondMeProfiles);
  return NextResponse.json({ total: users.length, users });
}
