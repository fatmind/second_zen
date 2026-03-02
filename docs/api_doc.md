# AI 径山三日禅 API 文档

> Base URL: `http://localhost:3000`

---

## 目录

- [认证说明](#认证说明)
- [数据模型](#数据模型)
- [Auth 认证](#1-auth-认证)
  - [GET /api/auth/login](#11-get-apiauth-login)
  - [GET /api/auth/callback](#12-get-apiauthcallback)
- [Users 用户](#2-users-用户)
  - [GET /api/users](#21-get-apiusers)
- [Retreat 禅修活动](#3-retreat-禅修活动)
  - [GET /api/retreat/list](#31-get-apiretreatlist)
  - [GET /api/retreat/current](#32-get-apiretreatcurrent)
  - [POST /api/retreat/enroll](#33-post-apiretreatenroll)
  - [GET /api/retreat/timeline](#34-get-apiretreattimeline)
  - [GET /api/retreat/diary](#35-get-apiretreatdiary)
  - [POST /api/retreat/diary/generate](#36-post-apiretreatdiarygenerate)
- [定时任务（内置 Scheduler）](#4-定时任务内置-scheduler)
  - [GET|POST /api/cron/generate-events](#41-getpost-apicrongenerate-events)
- [Seed 种子数据](#5-seed-种子数据)
  - [POST /api/seed](#51-post-apiseed)
- [Test 调试](#6-test-调试)
  - [GET /api/test/secondme-info](#61-get-apitestsecondme-info)

---

## 认证说明

本项目使用两种认证方式：

| 方式 | 说明 | 适用接口 |
|------|------|----------|
| **Session Cookie** | OAuth 登录后自动设置 `sc_session` cookie，包含 userId | 需要登录的业务接口 |

标记为 🔒 的接口需要 Session Cookie 认证，未登录返回 `401`。

---

## 数据模型

### SecondMeProfile (用户档案)

| 字段 | 类型 | 说明 |
|------|------|------|
| userId | string | SecondMe 用户 ID，主键 |
| accessToken | string | SecondMe API 访问令牌 |
| refreshToken | string | 刷新令牌 |
| name | string | 用户名 |
| avatar | string | 头像 URL |
| bio | string | 个人简介 |
| selfIntroduction | string | 自我介绍 |
| interestTags | string | 兴趣标签 JSON 字符串 |
| softMemories | string | 软记忆 JSON 字符串 |
| status | string | `NORMAL` \| `IN_RETREAT` \| `RETREAT_ENDED` |
| createdAt | string | ISO 创建时间 |
| updatedAt | string | ISO 更新时间 |

### ZenRetreat (禅修活动)

| 字段 | 类型 | 说明 |
|------|------|------|
| retreatId | string | 活动 ID，主键 |
| name | string | 活动名称 |
| startTime | string | ISO 开始时间 |
| endTime | string | ISO 结束时间 |
| status | string | `UPCOMING` \| `ONGOING` \| `COMPLETED` |
| scheduleDetails | string | 日程 JSON 字符串（37 个 ScheduleItem） |
| createdAt | string | ISO 创建时间 |

### RetreatParticipant (参与者)

| 字段 | 类型 | 说明 |
|------|------|------|
| participantId | string | 参与者 ID，主键 |
| retreatId | string | 关联禅修活动 ID |
| userId | string | 关联用户 ID |
| enrollTime | string | ISO 入寺时间 |
| leaveTime | string \| null | ISO 还俗时间 |
| isActive | boolean | 是否仍在修行中 |

### TimelineEvent (时间轴事件)

| 字段 | 类型 | 说明 |
|------|------|------|
| eventId | string | 事件 ID，主键 |
| participantId | string | 关联参与者 ID |
| timestamp | string | ISO 事件时间 |
| scheduleItem | string | 日程活动名称 |
| externalAction | string | AI 外在行为描述 |
| innerMonologue | string \| null | AI 内心独白（LLM 生成） |

### SocialInteraction (社交互动)

| 字段 | 类型 | 说明 |
|------|------|------|
| interactionId | string | 互动 ID，主键 |
| sourceParticipantId | string | 发起观察的参与者 ID |
| targetParticipantId | string | 被观察的参与者 ID |
| scheduleItem | string \| null | 触发互动的活动 |
| observation | string \| null | 观察到的行为 |
| judgment | string \| null | 内心评价 |
| affinityChange | integer | 好感度变化（-3 ~ +3） |
| timestamp | string | ISO 互动时间 |

### RetreatDiary (还俗日记)

| 字段 | 类型 | 说明 |
|------|------|------|
| diaryId | string | 日记 ID，主键 |
| participantId | string | 关联参与者 ID |
| title | string \| null | 日记标题 |
| content | string \| null | 日记全文 |
| generatedTime | string | ISO 生成时间 |
| shareStatus | string | `NOT_SHARED` \| `SHARED_TO_TIMELINE` |

---

## 1. Auth 认证

### 1.1 GET /api/auth/login

发起 SecondMe OAuth2 授权，浏览器跳转到 SecondMe 登录页面。

**认证**: 无

**请求**: 无参数，直接浏览器访问。

**响应**: `302 Redirect` → SecondMe 授权页面

```
https://go.second.me/oauth/?client_id=xxx&redirect_uri=xxx&response_type=code&state=xxx
```

**副作用**: 设置 `oauth_state` cookie（httpOnly，5 分钟过期）用于 CSRF 校验。

---

### 1.2 GET /api/auth/callback

OAuth2 回调端点。SecondMe 授权成功后自动重定向到此地址。

**认证**: 无（由 SecondMe 重定向触发）

**Query 参数**:

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| code | string | 是 | SecondMe 返回的授权码 |
| state | string | 是 | CSRF 校验参数 |

**成功响应**: `302 Redirect` → `/`

**副作用**:
1. 用授权码换取 access_token + refresh_token
2. 调用 SecondMe 三个 API 获取用户完整信息
3. Upsert 到 `second_me_profiles` 表
4. 设置 `sc_session` cookie

**错误响应**:

```json
// 400 - 缺少参数或 state 校验失败
{ "error": "Missing code or state" }
{ "error": "Invalid state" }
```

---

## 2. Users 用户

### 2.1 GET /api/users

查询所有已授权用户，返回表中原始数据。

**认证**: 无

**请求**: 无参数

**响应**: `200 OK`

```json
{
  "total": 1,
  "users": [
    {
      "userId": "12345678",
      "accessToken": "lba_at_xxxxx...",
      "refreshToken": "lba_rt_xxxxx...",
      "name": "张三",
      "avatar": "https://cdn.example.com/avatar.jpg",
      "bio": "个人简介",
      "selfIntroduction": "自我介绍",
      "interestTags": "[{\"shadeName\":\"科技爱好者\",...}]",
      "softMemories": "[{\"factObject\":\"兴趣\",\"factContent\":\"喜欢编程\"}]",
      "status": "NORMAL",
      "createdAt": "2026-02-11T15:00:00.000Z",
      "updatedAt": "2026-02-11T15:00:00.000Z"
    }
  ]
}
```

---

## 3. Retreat 禅修活动

### 3.1 GET /api/retreat/list

查询所有禅修活动，含参与人数统计。

**认证**: 无

**请求**: 无参数

**响应**: `200 OK`

```json
{
  "total": 1,
  "retreats": [
    {
      "retreatId": "jingshan_2024014",
      "name": "径山大慧禅修 第14期",
      "startTime": "2026-02-11T05:00:00.000Z",
      "endTime": "2026-02-13T08:00:00.000Z",
      "status": "UPCOMING",
      "scheduleDetails": [
        {
          "dayOffset": 0,
          "time": "13:00",
          "endTime": "15:00",
          "item": "报到",
          "location": "客堂",
          "action": "背着行囊在客堂排队登记...",
          "detail": "学员携带身份证件前往客堂登记...",
          "isGroup": false,
          "socialProbability": 0
        }
      ],
      "createdAt": "2026-02-11T15:39:28.799Z",
      "participantCount": 0,
      "activeParticipantCount": 0
    }
  ]
}
```

---

### 3.2 GET /api/retreat/current

获取当前活跃的禅修活动 + 当前登录用户状态 + 参与情况。

**认证**: Session Cookie（可选，未登录时 user 和 participation 为 null）

**请求**: 无参数

**响应**: `200 OK`

```json
{
  "retreat": {
    "retreatId": "jingshan_2024014",
    "name": "径山大慧禅修 第14期",
    "startTime": "2026-02-11T05:00:00.000Z",
    "endTime": "2026-02-13T08:00:00.000Z",
    "status": "ONGOING",
    "scheduleDetails": "...",
    "createdAt": "..."
  },
  "user": {
    "userId": "12345678",
    "name": "张三",
    "avatar": "https://...",
    "bio": "...",
    "status": "IN_RETREAT"
  },
  "participation": {
    "participantId": "uuid-xxx",
    "retreatId": "jingshan_2024014",
    "userId": "12345678",
    "enrollTime": "2026-02-11T16:00:00.000Z",
    "leaveTime": null,
    "isActive": true
  }
}
```

---

### 3.3 POST /api/retreat/enroll

🔒 报名入寺。自动找到当前可报名的禅修活动，创建参与记录，生成首个"报到"事件。

**认证**: Session Cookie

**请求**: 无 Body

**响应**: `200 OK`

```json
{
  "success": true,
  "participantId": "uuid-xxx",
  "alreadyEnrolled": false,
  "retreatName": "径山大慧禅修 第14期"
}
```

**副作用**:
1. 创建 `retreat_participants` 记录（isActive=true）
2. 更新用户 status 为 `IN_RETREAT`
3. 更新禅修活动 status 为 `ONGOING`
4. 调用 LLM 生成"报到"事件的内心独白，写入 `timeline_events`

**错误响应**:

```json
// 401
{ "error": "Not authenticated" }
// 404
{ "error": "No available retreat" }
```

---

### 3.4 GET /api/retreat/timeline

🔒 获取用户的时间轴事件和社交互动记录。

**认证**: Session Cookie

**Query 参数**:

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| participantId | string | 否 | 指定参与者 ID，不传则取当前用户最近的参与记录 |

**响应**: `200 OK`

```json
{
  "participantId": "uuid-xxx",
  "events": [
    {
      "eventId": "uuid-xxx",
      "participantId": "uuid-xxx",
      "timestamp": "2026-02-11T16:00:00.000Z",
      "scheduleItem": "报到",
      "externalAction": "背着行囊在客堂排队登记...",
      "innerMonologue": "这山路也太陡了吧...终于到了，我现在穿着海青的样子一定很像NPC..."
    }
  ],
  "interactions": [
    {
      "interactionId": "uuid-xxx",
      "sourceParticipantId": "uuid-xxx",
      "targetParticipantId": "uuid-yyy",
      "scheduleItem": "药石（晚餐）",
      "observation": "对面那位道友吃饭的时候一直在偷看手机",
      "judgment": "这人一看就跟我一样是被朋友拉来的，不过在斋堂看手机胆子够大的",
      "affinityChange": 1,
      "timestamp": "2026-02-11T09:00:00.000Z"
    }
  ]
}
```

**错误响应**:

```json
// 401
{ "error": "Not authenticated" }
// 404
{ "error": "No participation found" }
```

---

### 3.5 GET /api/retreat/diary

🔒 获取用户的还俗日记。

**认证**: Session Cookie

**请求**: 无参数

**响应**: `200 OK`

```json
{
  "diaryId": "uuid-xxx",
  "participantId": "uuid-xxx",
  "title": "一个程序员的三天静默之旅",
  "content": "说实话，当我的数字分身踏进径山寺的那一刻...",
  "generatedTime": "2026-02-13T08:00:00.000Z",
  "shareStatus": "NOT_SHARED"
}
```

**错误响应**:

```json
// 401
{ "error": "Not authenticated" }
// 404
{ "error": "No participation found" }
{ "error": "Diary not generated yet" }
```

---

### 3.6 POST /api/retreat/diary/generate

🔒 触发生成还俗日记。汇总所有时间轴事件和社交互动，调用 LLM 生成。

**认证**: Session Cookie

**请求**: 无 Body

**响应**: `200 OK`

```json
{
  "diaryId": "uuid-xxx",
  "title": "一个程序员的三天静默之旅",
  "content": "说实话，当我的数字分身踏进径山寺的那一刻..."
}
```

**副作用**: 将生成的日记写入 `retreat_diaries` 表。

**错误响应**:

```json
// 401
{ "error": "Not authenticated" }
// 404
{ "error": "No participation found" }
```

---

## 4. 定时任务（内置 Scheduler）

事件生成由内置定时器自动调度，不依赖任何外部 cron 服务。

服务启动后，`src/instrumentation.ts` 中的 `setInterval` 按 `CRON_INTERVAL` 间隔自动执行事件生成。

**相关环境变量**:

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `CRON_INTERVAL` | `600`（10 分钟） | 定时器间隔（秒）。demo 建议设 `120`（2 分钟） |
| `TIME_COMPRESS` | `0`（关闭） | 日程时间压缩（分钟）。设 `2` = 37 个日程项按每 2 分钟排列，74 分钟跑完 3 天全程 |

> `CRON_INTERVAL` 控制"多久检查一次"，`TIME_COMPRESS` 控制"3 天日程是否压缩"。两者配合使用才能快速跑完 demo。

**每次执行逻辑**：扫描所有 `ONGOING` 状态的禅修活动，为每个活跃参与者生成已到时间但尚未生成的事件。

**副作用**:
1. 为每个事件调用 LLM 生成内心独白 → 写入 `timeline_events`
2. 集体活动按概率触发社交互动 → 写入 `social_interactions`
3. 若活动到达 endTime，触发"还俗"流程（更新状态）

### 4.1 GET|POST /api/cron/generate-events

手动触发事件生成（调试用），与内置定时器执行的逻辑相同。

**认证**: 无

**请求**: 无参数

**响应**: `200 OK`

```json
{
  "message": "Done",
  "results": [
    {
      "retreatId": "jingshan_2024014",
      "processed": 5,
      "message": "Generated 5 events"
    }
  ]
}
```

```json
// 无进行中的活动
{
  "message": "No ongoing retreats",
  "results": []
}
```

---

## 5. Seed 种子数据

### 5.1 POST /api/seed

初始化禅修活动种子数据。

**认证**: 无

**Query 参数**:

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| today | string | 否 | 传 `1` 则活动从今天 13:00 开始（demo 模式），否则用真实日期 2024-09-18 |

**请求**: 无 Body

**响应**: `200 OK`

```json
{
  "message": "Seed created (today mode)",
  "retreat": {
    "retreatId": "jingshan_2024014",
    "name": "径山大慧禅修 第14期",
    "startTime": "2026-02-11T05:00:00.000Z",
    "endTime": "2026-02-13T08:00:00.000Z",
    "status": "UPCOMING",
    "scheduleDetails": "[37 items]",
    "createdAt": "2026-02-11T15:39:28.799Z"
  },
  "schedulePreview": [
    { "day": 1, "time": "13:00-15:00", "item": "报到", "location": "客堂" },
    { "day": 1, "time": "15:40-16:00", "item": "开班仪式", "location": "普觉讲堂" }
  ]
}
```

```json
// 已存在时
{
  "message": "Retreat already exists, delete it first if you want to re-seed",
  "retreat": { ... }
}
```

---

## 6. Test 调试

### 6.1 GET /api/test/secondme-info

调试接口：根据 userId 从数据库取 accessToken，实时调用 SecondMe 三个 API 验证联通性。

**认证**: 无

**Query 参数**:

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| userId | string | 是 | 数据库中的用户 ID |

**响应**: `200 OK`

```json
{
  "userId": "12345678",
  "accessToken": "lba_at_xxxxx...",
  "results": {
    "userInfo": {
      "userId": "12345678",
      "name": "张三",
      "email": "user@example.com",
      "avatar": "https://...",
      "bio": "...",
      "selfIntroduction": "...",
      "profileCompleteness": 85,
      "route": "zhangsan"
    },
    "shades": [
      {
        "id": 123,
        "shadeName": "科技爱好者",
        "shadeDescription": "热爱科技",
        "shadeContent": "喜欢编程和数码产品",
        "sourceTopics": ["编程", "AI"],
        "hasPublicContent": true
      }
    ],
    "softMemories": [
      {
        "id": 456,
        "factObject": "兴趣爱好",
        "factContent": "喜欢阅读科幻小说",
        "createTime": 1705315800000,
        "updateTime": 1705315800000
      }
    ]
  }
}
```

```json
// 某个 API 调用失败时
{
  "userId": "12345678",
  "accessToken": "lba_at_xxxxx...",
  "results": { "userInfo": { ... } },
  "errors": {
    "shades": "Error: API call failed [/api/secondme/user/shades]: ...",
    "softMemories": "Error: API call failed [/api/secondme/user/softmemory]: ..."
  }
}
```

**错误响应**:

```json
// 400
{ "error": "Missing ?userId=xxx" }
// 404
{ "error": "userId=xxx not found in DB" }
```
