import { NextResponse } from "next/server";
import { runScheduledEventGeneration } from "@/lib/retreat-engine";

/**
 * 手动触发事件生成（调试用）
 * 正常运行靠 instrumentation.ts 里的内置定时器自动调度
 */
export async function POST() {
  const result = await runScheduledEventGeneration();
  return NextResponse.json(result);
}

export async function GET() {
  const result = await runScheduledEventGeneration();
  return NextResponse.json(result);
}
