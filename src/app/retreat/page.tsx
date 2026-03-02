"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

/* ---------- types ---------- */
interface ScheduleItem {
  dayOffset: number;
  time: string;
  endTime?: string;
  item: string;
  location: string;
  action: string;
  detail: string;
  isGroup: boolean;
  socialProbability: number;
}
interface RetreatInfo {
  retreatId: string;
  name: string;
  startTime: string;
  endTime: string;
  status: string;
  scheduleDetails: string;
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
  retreatId: string;
  enrollTime: string;
  isActive: boolean;
}
interface TimelineEvent {
  eventId: string;
  participantId: string;
  timestamp: string;
  scheduleItem: string;
  externalAction: string;
  innerMonologue: string | null;
}
interface SocialInteraction {
  interactionId: string;
  sourceParticipantId: string;
  targetParticipantId: string;
  scheduleItem: string | null;
  observation: string | null;
  judgment: string | null;
  affinityChange: number;
  timestamp: string;
}

/* ---------- helpers ---------- */
const fmtTime = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

const fmtDateRange = (start: string, end: string) => {
  const s = new Date(start);
  const e = new Date(end);
  return `${s.getMonth() + 1}月${s.getDate()}-${e.getDate()}日`;
};

const calcDay = (start: string) => {
  const diff = Date.now() - new Date(start).getTime();
  return Math.max(1, Math.min(3, Math.ceil(diff / 86400000)));
};

/* ========== Page ========== */
export default function TimelinePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [retreat, setRetreat] = useState<RetreatInfo | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [participation, setParticipation] = useState<Participation | null>(
    null,
  );
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [interactions, setInteractions] = useState<SocialInteraction[]>([]);
  const [activeNav, setActiveNav] = useState("timeline");

  useEffect(() => {
    Promise.all([
      fetch("/api/retreat/current").then((r) => r.json()),
      fetch("/api/retreat/timeline").then((r) => {
        if (!r.ok) throw new Error("timeline-fail");
        return r.json();
      }),
    ])
      .then(([cur, tl]) => {
        setRetreat(cur.retreat);
        setUser(cur.user);
        setParticipation(cur.participation);
        setEvents(tl.events ?? []);
        setInteractions(tl.interactions ?? []);
      })
      .catch(() => router.push("/"))
      .finally(() => setLoading(false));
  }, [router]);

  /* group interactions by scheduleItem */
  const interMap = new Map<string, SocialInteraction[]>();
  interactions.forEach((i) => {
    const key = i.scheduleItem ?? "";
    if (!interMap.has(key)) interMap.set(key, []);
    interMap.get(key)!.push(i);
  });

  /* ---- loading screen ---- */
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 animate-pulse-slow text-lg">
          静心加载中…
        </p>
      </div>
    );
  }

  const day = retreat ? calcDay(retreat.startTime) : 1;
  const isEnded = retreat?.status === "COMPLETED" || user?.status === "RETREAT_ENDED";

  return (
    <div className="min-h-screen bg-white flex flex-col overflow-hidden">
      {/* ===== Top Bar ===== */}
      <header className="flex items-center gap-4 px-6 py-4 border-b border-gray-100 shrink-0">
        <a href="/" className="flex items-center gap-2 text-gray-800">
          <EnsoSmall />
          <span className="font-bold text-sm tracking-widest">LOGO</span>
        </a>
        <span className="text-gray-300">|</span>
        <nav className="text-sm text-gray-500">
          <a href="/" className="hover:text-black transition-colors">
            首页
          </a>
          <span className="mx-2 text-gray-300">&gt;</span>
          <span className="text-gray-800">我的修行</span>
        </nav>
      </header>

      <div className="flex flex-1 relative">
        {/* ===== Left Sidebar ===== */}
        <aside className="w-[200px] shrink-0 border-r border-gray-100 py-8 px-5 flex flex-col items-center">
          {/* avatar area */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center mb-3 overflow-hidden">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <MonkIcon />
              )}
            </div>
            <p className="text-sm font-bold text-gray-800">
              {isEnded ? "已还俗" : `修行中 Day ${day}/3`}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {retreat ? fmtDateRange(retreat.startTime, retreat.endTime) : ""}
            </p>
          </div>

          {/* vertical dots */}
          <div className="flex flex-col items-center gap-1.5 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
            <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
            <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
          </div>

          {/* nav */}
          <nav className="flex flex-col gap-5 text-sm w-full">
            <SideNavItem
              label="明了明了"
              active={activeNav === "timeline"}
              onClick={() => setActiveNav("timeline")}
            />
            <SideNavItem
              label="道友"
              active={activeNav === "fellows"}
              onClick={() => setActiveNav("fellows")}
            />
            <SideNavItem
              label="禅修行程"
              active={activeNav === "schedule"}
              onClick={() => setActiveNav("schedule")}
            />
          </nav>

          {/* diary link if ended */}
          {isEnded && (
            <button
              onClick={() => router.push("/retreat/diary")}
              className="mt-auto mb-4 text-sm text-gray-500 border border-gray-200 rounded-full px-5 py-2 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              查看还俗日记
            </button>
          )}
        </aside>

        {/* ===== Main Content ===== */}
        <main className="flex-1 px-10 py-8 overflow-y-auto relative">
          {activeNav === "timeline" && (
            <>
              <h2 className="text-3xl font-black mb-10 tracking-tight">
                明了明了
              </h2>
              {events.length === 0 ? (
                <p className="text-gray-400 mt-20 text-center">
                  暂无事件，AI 正在准备修行…
                </p>
              ) : (
                <div className="relative pl-8">
                  <div className="absolute left-[11px] top-2 bottom-0 w-px bg-gray-200" />
                  {events.map((ev, idx) => {
                    const relatedInteractions =
                      interMap.get(ev.scheduleItem) ?? [];
                    return (
                      <EventCard
                        key={ev.eventId}
                        event={ev}
                        interactions={relatedInteractions}
                        delay={idx * 80}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}

          {activeNav === "fellows" && (
            <>
              <h2 className="text-3xl font-black mb-10 tracking-tight">
                道友
              </h2>
              <p className="text-gray-400 mt-20 text-center">
                止语期间，道友信息暂不可见…
              </p>
            </>
          )}

          {activeNav === "schedule" && (
            <SchedulePanel retreat={retreat} />
          )}

          {/* ===== Decorative elements ===== */}
          <DecorTimeline />
        </main>
      </div>
    </div>
  );
}

/* ========== Schedule Panel ========== */
function SchedulePanel({ retreat }: { retreat: RetreatInfo | null }) {
  if (!retreat) {
    return <p className="text-gray-400 mt-20 text-center">暂无行程信息</p>;
  }

  let schedule: ScheduleItem[] = [];
  try {
    const parsed = JSON.parse(retreat.scheduleDetails);
    schedule = Array.isArray(parsed) ? parsed : [];
  } catch {
    return <p className="text-gray-400 mt-20 text-center">行程数据解析失败</p>;
  }

  const dayLabels = ["第一天", "第二天", "第三天"];
  const startDate = new Date(retreat.startTime);
  const grouped = new Map<number, ScheduleItem[]>();
  schedule.forEach((item) => {
    if (!grouped.has(item.dayOffset)) grouped.set(item.dayOffset, []);
    grouped.get(item.dayOffset)!.push(item);
  });

  const fmtDayDate = (offset: number) => {
    const d = new Date(startDate);
    d.setDate(d.getDate() + offset);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  };

  return (
    <>
      <h2 className="text-3xl font-black mb-2 tracking-tight">禅修行程</h2>
      <p className="text-gray-400 text-sm mb-8">{retreat.name}</p>

      <div className="space-y-10 max-w-2xl">
        {Array.from(grouped.entries())
          .sort(([a], [b]) => a - b)
          .map(([dayOffset, items]) => (
            <div key={dayOffset} className="animate-fade-in-up" style={{ animationDelay: `${dayOffset * 100}ms` }}>
              {/* day header */}
              <div className="flex items-center gap-3 mb-5">
                <span className="text-lg font-bold text-gray-800">
                  {dayLabels[dayOffset] ?? `第${dayOffset + 1}天`}
                </span>
                <span className="text-sm text-gray-400">
                  {fmtDayDate(dayOffset)}
                </span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              {/* items */}
              <div className="space-y-4 pl-2">
                {items.map((item, idx) => (
                  <ScheduleRow key={idx} item={item} />
                ))}
              </div>
            </div>
          ))}
      </div>
    </>
  );
}

/* ---- single schedule row ---- */
function ScheduleRow({ item }: { item: ScheduleItem }) {
  const [open, setOpen] = useState(false);
  const timeRange = item.endTime
    ? `${item.time} - ${item.endTime}`
    : item.time;

  return (
    <div className="group">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start gap-4 text-left cursor-pointer py-2 px-3 -mx-3 rounded-lg hover:bg-gray-50/80 transition-colors"
      >
        {/* time */}
        <span className="text-sm font-mono text-gray-400 w-[100px] shrink-0 pt-0.5">
          {timeRange}
        </span>
        {/* content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-medium text-gray-800">{item.item}</span>
            <span className="text-xs text-gray-400">{item.location}</span>
            {item.isGroup && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                集体
              </span>
            )}
          </div>
          <p className="text-sm text-gray-400 leading-relaxed truncate">
            {item.action}
          </p>
        </div>
        {/* chevron */}
        <svg
          className={`w-4 h-4 text-gray-300 shrink-0 mt-1 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* detail */}
      {open && (
        <div className="ml-[116px] mr-8 mt-1 mb-3 animate-fade-in">
          <p className="text-sm text-gray-500 leading-relaxed whitespace-pre-wrap">
            {item.detail}
          </p>
        </div>
      )}
    </div>
  );
}

/* ========== Event Card ========== */
function EventCard({
  event,
  interactions,
  delay,
}: {
  event: TimelineEvent;
  interactions: SocialInteraction[];
  delay: number;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div
      className="relative mb-12 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* dot */}
      <div className="absolute -left-[21px] top-[10px] w-[10px] h-[10px] rounded-full bg-gray-800 border-2 border-white z-10" />

      {/* time */}
      <div className="text-[2rem] font-black leading-none mb-3 tracking-tight">
        {fmtTime(event.timestamp)}
      </div>

      {/* tags */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="px-3 py-1 border border-gray-300 rounded text-sm font-medium">
          {event.scheduleItem}
        </span>
      </div>

      {/* external action */}
      <p className="text-gray-500 text-[15px] mb-3 leading-relaxed max-w-xl">
        {event.externalAction}
      </p>

      {/* inner monologue bubble */}
      {event.innerMonologue && (
        <div className="flex items-start gap-3 mb-3 max-w-xl">
          <div className="bg-gray-800 text-white px-4 py-2.5 rounded-2xl rounded-bl-sm text-sm leading-relaxed">
            {event.innerMonologue}
          </div>
        </div>
      )}

      {/* social indicator & cards */}
      {interactions.length > 0 && (
        <div className="mt-2 space-y-2 max-w-md">
          {interactions.map((inter) => (
            <div key={inter.interactionId}>
              {/* indicator */}
              <button
                onClick={() =>
                  setExpandedId(
                    expandedId === inter.interactionId
                      ? null
                      : inter.interactionId,
                  )
                }
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
              >
                <EyeIcon />
                <span>对道友的观察</span>
                <svg
                  className={`w-4 h-4 transition-transform ${expandedId === inter.interactionId ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* expanded card */}
              {expandedId === inter.interactionId && (
                <div className="mt-2 border border-gray-200 rounded-lg p-4 bg-gray-50/60 animate-fade-in">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                      <EyeIcon size={12} />
                    </span>
                    <span className="text-sm font-medium text-gray-700">
                      对道友的观察
                    </span>
                  </div>
                  {inter.observation && (
                    <p className="text-sm text-gray-600 mb-1">
                      {inter.observation}
                    </p>
                  )}
                  {inter.judgment && (
                    <p className="text-sm text-gray-500">{inter.judgment}</p>
                  )}
                  <span
                    className={`text-xs font-medium mt-2 inline-block ${inter.affinityChange >= 0 ? "text-emerald-600" : "text-red-500"}`}
                  >
                    {inter.affinityChange >= 0 ? "+" : ""}
                    {inter.affinityChange}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ========== Sidebar Nav Item ========== */
function SideNavItem({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-2 py-1 cursor-pointer transition-colors ${
        active ? "text-gray-900 font-medium" : "text-gray-400 hover:text-gray-600"
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full ${active ? "bg-gray-800" : "bg-gray-300"}`}
      />
      {label}
    </button>
  );
}

/* ========== Decorative SVGs for Timeline ========== */
function DecorTimeline() {
  return (
    <>
      {/* enso circle — right */}
      <svg
        className="absolute right-8 top-1/3 w-[180px] h-[180px] opacity-[0.07] pointer-events-none"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M100 10 A90 90 0 1 1 40 170"
          stroke="#1a1a1a"
          strokeWidth="12"
          strokeLinecap="round"
        />
      </svg>

      {/* clouds — top right */}
      <svg
        className="absolute right-0 top-0 w-[300px] opacity-[0.06] pointer-events-none"
        viewBox="0 0 300 100"
        fill="none"
      >
        <path
          d="M180 60 Q200 30 230 50 Q250 20 280 45 Q300 30 300 50"
          stroke="#1a1a1a"
          strokeWidth="1.5"
        />
        <path
          d="M100 80 Q130 55 160 70 Q180 50 210 65"
          stroke="#1a1a1a"
          strokeWidth="1.2"
        />
      </svg>

      {/* bamboo — top right */}
      <svg
        className="absolute right-16 top-16 w-[60px] opacity-[0.06] pointer-events-none"
        viewBox="0 0 60 160"
        fill="none"
      >
        <line
          x1="30"
          y1="0"
          x2="30"
          y2="160"
          stroke="#1a1a1a"
          strokeWidth="2"
        />
        <line
          x1="28"
          y1="40"
          x2="32"
          y2="40"
          stroke="#1a1a1a"
          strokeWidth="3"
        />
        <line
          x1="28"
          y1="80"
          x2="32"
          y2="80"
          stroke="#1a1a1a"
          strokeWidth="3"
        />
        <path d="M30 35 Q10 20 5 10" stroke="#1a1a1a" strokeWidth="1.2" />
        <path d="M30 35 Q15 30 8 22" stroke="#1a1a1a" strokeWidth="1.2" />
        <path d="M30 75 Q50 60 55 50" stroke="#1a1a1a" strokeWidth="1.2" />
        <path d="M30 75 Q45 68 52 60" stroke="#1a1a1a" strokeWidth="1.2" />
      </svg>

      {/* mountains — bottom right */}
      <svg
        className="absolute right-0 bottom-0 w-[350px] opacity-[0.06] pointer-events-none"
        viewBox="0 0 350 120"
        fill="none"
      >
        <path
          d="M0 120 L80 40 L140 90 L200 20 L280 80 L350 30 L350 120 Z"
          fill="#1a1a1a"
        />
      </svg>

      {/* cloud — bottom left */}
      <svg
        className="absolute left-[220px] bottom-8 w-[200px] opacity-[0.04] pointer-events-none"
        viewBox="0 0 200 60"
        fill="none"
      >
        <path
          d="M10 40 Q30 15 60 35 Q80 10 110 30 Q130 10 160 35 Q180 20 195 35"
          stroke="#1a1a1a"
          strokeWidth="1.5"
        />
      </svg>
    </>
  );
}

/* ========== Small Icons ========== */
function EnsoSmall() {
  return (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M12 2 A10 10 0 1 1 5 20" />
    </svg>
  );
}

function MonkIcon() {
  return (
    <svg
      className="w-12 h-12 text-gray-300"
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

function EyeIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
