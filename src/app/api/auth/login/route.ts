import { NextResponse } from "next/server";
import { buildAuthorizationUrl } from "@/lib/secondme";

export async function GET() {
  const state = crypto.randomUUID();
  const authUrl = buildAuthorizationUrl(state);

  // 重定向到 SecondMe 授权页面
  const response = NextResponse.redirect(authUrl);
  // 存 state 用于 callback 校验
  response.cookies.set("oauth_state", state, {
    httpOnly: true,
    maxAge: 300, // 5 分钟
    path: "/",
  });

  return response;
}
