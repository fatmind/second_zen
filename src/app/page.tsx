"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

/* ---------- types ---------- */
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

/* ========== Page ========== */
export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [retreat, setRetreat] = useState<RetreatInfo | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [participation, setParticipation] = useState<Participation | null>(null);

  useEffect(() => {
    fetch("/api/retreat/current")
      .then((r) => r.json())
      .then((d) => {
        setRetreat(d.retreat ?? null);
        setUser(d.user ?? null);
        setParticipation(d.participation ?? null);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  /* ---- actions ---- */
  const handleAction = async () => {
    if (!user) {
      window.location.href = "/api/auth/login";
      return;
    }
    if (participation?.isActive) {
      router.push("/retreat");
      return;
    }
    if (user.status === "RETREAT_ENDED") {
      router.push("/retreat/diary");
      return;
    }
    setEnrolling(true);
    try {
      const res = await fetch("/api/retreat/enroll", { method: "POST" });
      if (res.ok) router.push("/retreat");
    } catch (e) {
      console.error(e);
    } finally {
      setEnrolling(false);
    }
  };

  /* ---- derived ---- */
  const btnText = loading
    ? "..."
    : !user
      ? "确认入寺"
      : participation?.isActive
        ? "查看我的修行"
        : user.status === "RETREAT_ENDED"
          ? "查看还俗日记"
          : "确认入寺";

  const subText = !user
    ? "需要授权访问你的 SecondMe 账号"
    : participation?.isActive
      ? `${user.name} 的 AI 分身正在修行中`
      : user.status === "RETREAT_ENDED"
        ? "三日禅修已圆满结束"
        : `欢迎，${user.name}`;

  const fmtDate = () => {
    if (!retreat) return "";
    const s = new Date(retreat.startTime);
    const e = new Date(retreat.endTime);
    return `${s.getMonth() + 1}月${s.getDate()}-${e.getDate()}日`;
  };

  /* ---- render ---- */
  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* ===== Nav ===== */}
      <nav className="flex items-center justify-between px-10 py-5">
        <span className="text-xl font-bold tracking-widest">AI径山三日禅</span>
        <div className="flex items-center gap-8 text-[15px] text-gray-500">
          <a href="/" className="hover:text-black transition-colors">
            首页
          </a>
          <a href="#" className="hover:text-black transition-colors">
            关于
          </a>
          {user ? (
            <span className="text-gray-800 font-medium">{user.name}</span>
          ) : (
            <a
              href="/api/auth/login"
              className="hover:text-black transition-colors"
            >
              登录
            </a>
          )}
        </div>
      </nav>

      {/* ===== Hero ===== */}
      <main className="max-w-[1200px] mx-auto px-10 flex items-center min-h-[calc(100vh-76px)]">
        {/* left */}
        <div className="flex-1 max-w-xl animate-fade-in-up">
          <h1 className="text-[3.4rem] font-black leading-[1.18] mb-6 tracking-tight">
            让你的 AI 分身
            <br />
            代替你修行三日
          </h1>
          <p className="text-lg text-gray-400 mb-10 leading-relaxed">
            在止语中观察自己，在明了中窥见内心
          </p>

          {retreat && (
            <div className="flex flex-wrap gap-3 mb-10">
              {[
                `时间：${fmtDate()}`,
                "地点：径山万寿禅寺",
                "名额：32人",
              ].map((t) => (
                <span
                  key={t}
                  className="px-4 py-2 border border-gray-200 rounded-md text-sm text-gray-600"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          <button
            onClick={handleAction}
            disabled={loading || enrolling}
            className="bg-black text-white px-10 py-4 rounded-full text-lg font-medium
                       hover:bg-gray-800 active:bg-gray-900 transition-all
                       disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer
                       shadow-lg hover:shadow-xl"
          >
            {enrolling ? "入寺中..." : btnText}
          </button>
          <p className="text-sm text-gray-400 mt-4">{subText}</p>
        </div>

        {/* right — illustration */}
        <div className="flex-1 flex justify-center animate-fade-in">
          <MonkIllustration />
        </div>
      </main>
    </div>
  );
}

/* ========== SVG: Meditating Monk with Mountains ========== */
function MonkIllustration() {
  return (
    <svg
      viewBox="0 0 480 520"
      className="w-full max-w-[420px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* mountains */}
      <path
        d="M300 220 L380 100 L460 200"
        stroke="#e0e0e0"
        strokeWidth="1.5"
      />
      <path d="M330 230 L420 130 L480 210" stroke="#eee" strokeWidth="1.2" />
      <path d="M280 240 L340 160 L390 220" stroke="#f0f0f0" strokeWidth="1" />

      {/* sun */}
      <circle cx="390" cy="110" r="22" stroke="#e5e5e5" strokeWidth="1.2" />

      {/* monk — head */}
      <circle cx="220" cy="200" r="30" stroke="#2d2d2d" strokeWidth="2.2" />
      {/* ears */}
      <path d="M190 195 Q184 205 190 215" stroke="#2d2d2d" strokeWidth="1.8" />
      <path d="M250 195 Q256 205 250 215" stroke="#2d2d2d" strokeWidth="1.8" />
      {/* closed eyes */}
      <path d="M205 200 Q210 196 215 200" stroke="#2d2d2d" strokeWidth="1.5" />
      <path d="M225 200 Q230 196 235 200" stroke="#2d2d2d" strokeWidth="1.5" />
      {/* nose */}
      <line
        x1="220"
        y1="205"
        x2="220"
        y2="213"
        stroke="#2d2d2d"
        strokeWidth="1.2"
      />
      {/* smile */}
      <path d="M212 220 Q220 225 228 220" stroke="#2d2d2d" strokeWidth="1.2" />

      {/* robe */}
      <path
        d="M175 240 Q170 300 165 370 Q220 395 275 370 Q270 300 265 240"
        stroke="#2d2d2d"
        strokeWidth="2.2"
      />
      {/* collar */}
      <path d="M195 238 L220 275 L245 238" stroke="#2d2d2d" strokeWidth="1.8" />
      {/* folds */}
      <path
        d="M188 280 Q210 310 195 360"
        stroke="#2d2d2d"
        strokeWidth="1"
        opacity="0.5"
      />
      <path
        d="M252 280 Q230 310 245 360"
        stroke="#2d2d2d"
        strokeWidth="1"
        opacity="0.5"
      />

      {/* hands (mudra) */}
      <ellipse
        cx="220"
        cy="325"
        rx="24"
        ry="10"
        stroke="#2d2d2d"
        strokeWidth="1.8"
      />

      {/* legs / base */}
      <path
        d="M170 375 Q220 395 270 375"
        stroke="#2d2d2d"
        strokeWidth="2.2"
      />
      {/* cushion */}
      <ellipse
        cx="220"
        cy="390"
        rx="55"
        ry="10"
        stroke="#2d2d2d"
        strokeWidth="1.5"
      />

      {/* ripples */}
      <ellipse
        cx="220"
        cy="420"
        rx="90"
        ry="16"
        stroke="#d4d4d4"
        strokeWidth="0.8"
      />
      <ellipse
        cx="220"
        cy="425"
        rx="130"
        ry="24"
        stroke="#e5e5e5"
        strokeWidth="0.6"
      />
      <ellipse
        cx="220"
        cy="430"
        rx="170"
        ry="32"
        stroke="#f0f0f0"
        strokeWidth="0.5"
      />
      <ellipse
        cx="220"
        cy="435"
        rx="210"
        ry="40"
        stroke="#f5f5f5"
        strokeWidth="0.4"
      />
    </svg>
  );
}
