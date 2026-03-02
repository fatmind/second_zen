import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { secondMeProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getUserInfo, getUserShades, getUserSoftMemories } from "@/lib/secondme";

/**
 * GET /api/test/secondme-info?userId=xxx
 * 根据 userId 从数据库取 accessToken，再实时调 SecondMe 三个 API
 */
export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId");
  if (!userId) {
    return NextResponse.json({ error: "Missing ?userId=xxx" }, { status: 400 });
  }

  const profile = await db
    .select()
    .from(secondMeProfiles)
    .where(eq(secondMeProfiles.userId, userId))
    .get();

  if (!profile) {
    return NextResponse.json({ error: `userId=${userId} not found in DB` }, { status: 404 });
  }

  const token = profile.accessToken;
  const results: Record<string, unknown> = {};
  const errors: Record<string, string> = {};

  try {
    results.userInfo = await getUserInfo(token);
  } catch (e) {
    errors.userInfo = String(e);
  }

  try {
    results.shades = await getUserShades(token);
  } catch (e) {
    errors.shades = String(e);
  }

  try {
    results.softMemories = await getUserSoftMemories(token);
  } catch (e) {
    errors.softMemories = String(e);
  }

  return NextResponse.json({
    userId,
    accessToken: token,
    results,
    errors: Object.keys(errors).length > 0 ? errors : undefined,
  });
}
