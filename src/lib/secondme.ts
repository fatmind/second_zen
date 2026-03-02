/**
 * SecondMe OAuth2 + API 客户端
 * Base URL: https://app.mindos.com/gate/lab
 * OAuth URL: https://go.second.me/oauth/
 */

const SECONDME_BASE_URL = "https://app.mindos.com/gate/lab";
const SECONDME_OAUTH_URL = "https://go.second.me/oauth/";

// ============ OAuth2 ============

/** 构建 OAuth2 授权 URL */
export function buildAuthorizationUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.SECONDME_CLIENT_ID!,
    redirect_uri: process.env.SECONDME_REDIRECT_URI!,
    response_type: "code",
    state,
  });
  return `${SECONDME_OAUTH_URL}?${params.toString()}`;
}

/** 用授权码换取 token（必须用 form-urlencoded） */
export async function exchangeCodeForToken(code: string) {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: process.env.SECONDME_REDIRECT_URI!,
    client_id: process.env.SECONDME_CLIENT_ID!,
    client_secret: process.env.SECONDME_CLIENT_SECRET!,
  });

  const res = await fetch(`${SECONDME_BASE_URL}/api/oauth/token/code`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  const json = await res.json();
  if (json.code !== 0) throw new Error(`Token exchange failed: ${JSON.stringify(json)}`);

  return json.data as {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresIn: number;
    scope: string[];
  };
}

/** 刷新 token */
export async function refreshAccessToken(refreshToken: string) {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: process.env.SECONDME_CLIENT_ID!,
    client_secret: process.env.SECONDME_CLIENT_SECRET!,
  });

  const res = await fetch(`${SECONDME_BASE_URL}/api/oauth/token/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  const json = await res.json();
  if (json.code !== 0) throw new Error(`Token refresh failed: ${JSON.stringify(json)}`);

  return json.data as {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresIn: number;
    scope: string[];
  };
}

// ============ User APIs ============

async function apiGet(path: string, accessToken: string) {
  const res = await fetch(`${SECONDME_BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const json = await res.json();
  if (json.code !== 0) throw new Error(`API call failed [${path}]: ${JSON.stringify(json)}`);
  return json.data;
}

/** 获取用户基本信息 */
export async function getUserInfo(accessToken: string) {
  return apiGet("/api/secondme/user/info", accessToken) as Promise<{
    userId: string;
    name: string;
    email: string;
    avatar: string;
    bio: string;
    selfIntroduction: string;
    profileCompleteness: number;
    route: string;
  }>;
}

/** 获取用户兴趣标签 */
export async function getUserShades(accessToken: string) {
  const data = await apiGet("/api/secondme/user/shades", accessToken);
  return data.shades as Array<{
    id: number;
    shadeName: string;
    shadeDescription: string;
    shadeContent: string;
    shadeContentThirdView: string;
    sourceTopics: string[];
    hasPublicContent: boolean;
  }>;
}

/** 获取用户软记忆（全量拉取，分页） */
export async function getUserSoftMemories(accessToken: string) {
  const allMemories: Array<{ id: number; factObject: string; factContent: string }> = [];
  let pageNo = 1;
  const pageSize = 100;

  while (true) {
    const params = new URLSearchParams({
      pageNo: String(pageNo),
      pageSize: String(pageSize),
    });
    const data = await apiGet(`/api/secondme/user/softmemory?${params}`, accessToken);
    allMemories.push(...data.list);
    if (allMemories.length >= data.total) break;
    pageNo++;
  }

  return allMemories;
}

/** 一次性获取用户的全部信息 */
export async function fetchFullUserProfile(accessToken: string) {
  const [userInfo, shades, memories] = await Promise.all([
    getUserInfo(accessToken),
    getUserShades(accessToken),
    getUserSoftMemories(accessToken),
  ]);
  return { userInfo, shades, memories };
}
