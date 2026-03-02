"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

/* ---------- types ---------- */
interface Diary {
  diaryId: string;
  participantId: string;
  title: string | null;
  content: string | null;
  generatedTime: string;
  shareStatus: string;
}
interface RetreatInfo {
  retreatId: string;
  name: string;
  startTime: string;
  endTime: string;
  status: string;
}
interface UserInfo {
  userId: string;
  name: string;
  avatar: string;
  bio: string;
  status: string;
}
interface Participation {
  participantId: string;
  isActive: boolean;
}
interface TimelineData {
  events: { eventId: string; scheduleItem: string }[];
  interactions: { interactionId: string }[];
}

/* ---------- helpers ---------- */
const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
};

/* ========== Page ========== */
export default function DiaryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [diary, setDiary] = useState<Diary | null>(null);
  const [retreat, setRetreat] = useState<RetreatInfo | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [participation, setParticipation] = useState<Participation | null>(null);
  const [stats, setStats] = useState({ events: 0, interactions: 0 });
  const [noDiary, setNoDiary] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/retreat/current").then((r) => r.json()),
      fetch("/api/retreat/diary").then((r) => {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error("diary-fail");
        return r.json();
      }),
      fetch("/api/retreat/timeline").then((r) => {
        if (!r.ok) return { events: [], interactions: [] };
        return r.json();
      }),
    ])
      .then(([cur, diaryData, tlData]: [
        { retreat: RetreatInfo; user: UserInfo; participation: Participation },
        Diary | null,
        TimelineData,
      ]) => {
        setRetreat(cur.retreat);
        setUser(cur.user);
        setParticipation(cur.participation);
        if (diaryData) {
          setDiary(diaryData);
        } else {
          setNoDiary(true);
        }
        setStats({
          events: tlData.events?.length ?? 0,
          interactions: tlData.interactions?.length ?? 0,
        });
      })
      .catch(() => router.push("/"))
      .finally(() => setLoading(false));
  }, [router]);

  /* generate diary */
  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/retreat/diary/generate", {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setDiary({
          diaryId: data.diaryId,
          participantId: participation?.participantId ?? "",
          title: data.title,
          content: data.content,
          generatedTime: new Date().toISOString(),
          shareStatus: "NOT_SHARED",
        });
        setNoDiary(false);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  /* loading */
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 animate-pulse-slow text-lg">
          静心加载中…
        </p>
      </div>
    );
  }

  const isEnded =
    retreat?.status === "COMPLETED" || user?.status === "RETREAT_ENDED";

  return (
    <div className="min-h-screen bg-white overflow-hidden relative">
      {/* ===== Top Bar ===== */}
      <header className="flex items-center gap-3 px-8 py-4 border-b border-gray-100">
        <button
          onClick={() => router.back()}
          className="text-gray-500 hover:text-black transition-colors cursor-pointer"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
        <nav className="text-sm text-gray-500">
          <a href="/" className="hover:text-black transition-colors">
            首页
          </a>
          <span className="mx-2 text-gray-300">&gt;</span>
          <a href="/retreat" className="hover:text-black transition-colors">
            我的修行
          </a>
          <span className="mx-2 text-gray-300">&gt;</span>
          <span className="text-gray-800">还俗日记</span>
        </nav>
      </header>

      {/* ===== Main Content ===== */}
      <main className="max-w-4xl mx-auto px-8 py-10 relative z-10">
        {/* title area */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex items-center gap-4 mb-2">
            <h1 className="text-3xl font-black tracking-tight">还俗日记</h1>
            {isEnded && (
              <span className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                已完成
              </span>
            )}
          </div>
          <p className="text-gray-400 text-sm">
            {diary
              ? fmtDate(diary.generatedTime)
              : retreat
                ? fmtDate(retreat.endTime)
                : ""}
          </p>
        </div>

        {/* diary not generated yet */}
        {noDiary && !diary && (
          <div
            className="flex flex-col items-center justify-center py-20 animate-fade-in-up"
            style={{ animationDelay: "100ms" }}
          >
            <MonkMeditating />
            <p className="text-gray-400 mt-6 mb-6 text-center">
              {participation?.isActive
                ? "禅修尚未结束，日记将在还俗后生成"
                : "日记尚未生成，点击下方按钮生成你的还俗日记"}
            </p>
            {!participation?.isActive && (
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="bg-black text-white px-8 py-3 rounded-full text-sm font-medium
                           hover:bg-gray-800 transition-all disabled:opacity-40
                           disabled:cursor-not-allowed cursor-pointer"
              >
                {generating ? "生成中，请稍候…" : "生成还俗日记"}
              </button>
            )}
          </div>
        )}

        {/* diary content */}
        {diary && (
          <div
            className="animate-fade-in-up"
            style={{ animationDelay: "150ms" }}
          >
            {/* diary card */}
            <div className="border border-gray-200 rounded-xl p-8 bg-white">
              {/* card header */}
              <div className="flex items-start gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center shrink-0 overflow-hidden">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <MonkSmallIcon />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1">
                    {diary.title || "三日禅修手记"}
                  </h3>
                  <span className="inline-block px-2.5 py-0.5 border border-gray-300 rounded text-xs text-gray-500">
                    个性风格
                  </span>
                </div>
              </div>

              {/* content */}
              <div className="text-gray-700 leading-relaxed whitespace-pre-wrap mb-6 text-[15px]">
                {diary.content || "暂无内容"}
              </div>

              {/* quote */}
              <div className="border-l-2 border-gray-300 pl-4 py-2 mb-6">
                <p className="text-gray-500 text-sm italic">
                  "烦恼与清凉，往往就是一念之差"
                </p>
              </div>

              {/* stats */}
              <div className="flex items-center gap-6 text-sm text-gray-500 mb-6">
                <span>
                  事件 <strong className="text-gray-800">{stats.events}</strong>{" "}
                  个
                </span>
                <span className="text-gray-200">|</span>
                <span>
                  社交观察{" "}
                  <strong className="text-gray-800">{stats.interactions}</strong>{" "}
                  次
                </span>
                <span className="text-gray-200">|</span>
                <span>
                  修行{" "}
                  <strong className="text-gray-800">3</strong> 天
                </span>
              </div>

              {/* share button */}
              <button className="px-6 py-2.5 border border-gray-300 rounded-full text-sm text-gray-600 hover:bg-gray-50 hover:border-gray-400 transition-all cursor-pointer">
                分享
              </button>
            </div>

            {/* footer note */}
            <p className="text-center text-gray-400 text-xs mt-8">
              根据你的性格生成
            </p>
          </div>
        )}
      </main>

      {/* ===== Decorations ===== */}
      <DecorDiary />
    </div>
  );
}

/* ========== Decorative Elements ========== */
function DecorDiary() {
  return (
    <>
      {/* leaves — top left */}
      <svg
        className="absolute left-8 top-24 w-[80px] opacity-[0.07] pointer-events-none"
        viewBox="0 0 80 100"
        fill="none"
      >
        <path
          d="M40 10 Q20 30 25 60 Q30 80 40 90 Q50 80 55 60 Q60 30 40 10Z"
          stroke="#1a1a1a"
          strokeWidth="1.5"
        />
        <line
          x1="40"
          y1="10"
          x2="40"
          y2="90"
          stroke="#1a1a1a"
          strokeWidth="1"
        />
      </svg>

      {/* leaf — top right */}
      <svg
        className="absolute right-20 top-32 w-[50px] opacity-[0.06] pointer-events-none rotate-45"
        viewBox="0 0 50 70"
        fill="none"
      >
        <path
          d="M25 5 Q10 20 15 40 Q18 55 25 65 Q32 55 35 40 Q40 20 25 5Z"
          stroke="#1a1a1a"
          strokeWidth="1.2"
        />
        <line
          x1="25"
          y1="5"
          x2="25"
          y2="65"
          stroke="#1a1a1a"
          strokeWidth="0.8"
        />
      </svg>

      {/* falling leaf — right */}
      <svg
        className="absolute right-12 top-[45%] w-[40px] opacity-[0.05] pointer-events-none -rotate-12"
        viewBox="0 0 40 60"
        fill="none"
      >
        <path
          d="M20 5 Q8 18 12 35 Q15 50 20 55 Q25 50 28 35 Q32 18 20 5Z"
          stroke="#1a1a1a"
          strokeWidth="1.2"
        />
      </svg>

      {/* butterfly — left center */}
      <svg
        className="absolute left-16 top-[55%] w-[35px] opacity-[0.06] pointer-events-none"
        viewBox="0 0 40 30"
        fill="none"
      >
        <path
          d="M20 15 Q10 5 5 10 Q0 18 10 20 Q15 22 20 15"
          stroke="#1a1a1a"
          strokeWidth="1"
        />
        <path
          d="M20 15 Q30 5 35 10 Q40 18 30 20 Q25 22 20 15"
          stroke="#1a1a1a"
          strokeWidth="1"
        />
        <line
          x1="20"
          y1="15"
          x2="18"
          y2="8"
          stroke="#1a1a1a"
          strokeWidth="0.8"
        />
        <line
          x1="20"
          y1="15"
          x2="22"
          y2="8"
          stroke="#1a1a1a"
          strokeWidth="0.8"
        />
      </svg>

      {/* pagoda — bottom right */}
      <svg
        className="absolute right-8 bottom-8 w-[80px] opacity-[0.06] pointer-events-none"
        viewBox="0 0 80 120"
        fill="none"
        stroke="#1a1a1a"
        strokeWidth="1.2"
      >
        {/* base */}
        <rect x="25" y="100" width="30" height="15" rx="1" />
        {/* body */}
        <rect x="28" y="70" width="24" height="30" />
        {/* roof 1 */}
        <path d="M20 70 L40 55 L60 70" />
        {/* body 2 */}
        <rect x="30" y="45" width="20" height="10" />
        {/* roof 2 */}
        <path d="M22 45 L40 32 L58 45" />
        {/* spire */}
        <line x1="40" y1="32" x2="40" y2="15" />
        {/* tip */}
        <circle cx="40" cy="12" r="3" />
      </svg>

      {/* mountains — bottom */}
      <svg
        className="absolute right-0 bottom-0 w-[250px] opacity-[0.04] pointer-events-none"
        viewBox="0 0 250 80"
        fill="#1a1a1a"
      >
        <path d="M0 80 L60 30 L100 60 L160 15 L220 50 L250 25 L250 80 Z" />
      </svg>
    </>
  );
}

/* ========== Small Icons ========== */
function MonkMeditating() {
  return (
    <svg
      className="w-24 h-24 text-gray-200"
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="40" cy="22" r="12" />
      <path d="M22 38 Q22 34 40 34 Q58 34 58 38 L62 70 Q40 76 18 70 Z" />
      <ellipse cx="40" cy="55" rx="10" ry="4" />
      <path d="M28 68 Q40 74 52 68" />
    </svg>
  );
}

function MonkSmallIcon() {
  return (
    <svg
      className="w-10 h-10 text-gray-300"
      viewBox="0 0 60 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="30" cy="18" r="10" />
      <path d="M15 32 Q15 28 30 28 Q45 28 45 32 L48 55 Q30 60 12 55 Z" />
      <ellipse cx="30" cy="45" rx="8" ry="3" />
    </svg>
  );
}
