import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForToken, fetchFullUserProfile } from "@/lib/secondme";
import { setSession } from "@/lib/session";
import { db } from "@/db";
import { secondMeProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  if (!code || !state) {
    return NextResponse.json({ error: "Missing code or state" }, { status: 400 });
  }

  // 校验 state
  const savedState = request.cookies.get("oauth_state")?.value;
  if (state !== savedState) {
    return NextResponse.json({ error: "Invalid state" }, { status: 400 });
  }

  // 用授权码换 token
  const tokenData = await exchangeCodeForToken(code);

  // 拉取用户完整信息
  const { userInfo, shades, memories } = await fetchFullUserProfile(tokenData.accessToken);

  const now = new Date().toISOString();

  // upsert 用户档案
  const existing = await db
    .select()
    .from(secondMeProfiles)
    .where(eq(secondMeProfiles.userId, userInfo.userId))
    .get();

  if (existing) {
    await db
      .update(secondMeProfiles)
      .set({
        accessToken: tokenData.accessToken,
        refreshToken: tokenData.refreshToken,
        name: userInfo.name,
        avatar: userInfo.avatar,
        bio: userInfo.bio,
        selfIntroduction: userInfo.selfIntroduction,
        interestTags: JSON.stringify(shades),
        softMemories: JSON.stringify(memories),
        updatedAt: now,
      })
      .where(eq(secondMeProfiles.userId, userInfo.userId));
  } else {
    await db.insert(secondMeProfiles).values({
      userId: userInfo.userId,
      accessToken: tokenData.accessToken,
      refreshToken: tokenData.refreshToken,
      name: userInfo.name,
      avatar: userInfo.avatar,
      bio: userInfo.bio,
      selfIntroduction: userInfo.selfIntroduction,
      interestTags: JSON.stringify(shades),
      softMemories: JSON.stringify(memories),
      status: "NORMAL",
      createdAt: now,
      updatedAt: now,
    });
  }

  // 设置 session
  await setSession(userInfo.userId);

  // 清除 oauth_state cookie，重定向到首页
  // 反代场景下 request.url 是内部地址，需从 headers 取真实域名
  const proto = request.headers.get("x-forwarded-proto") || "https";
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "localhost:3000";
  const response = NextResponse.redirect(`${proto}://${host}/`);
  response.cookies.delete("oauth_state");

  return response;
}
