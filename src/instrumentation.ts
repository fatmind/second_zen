/**
 * Next.js Instrumentation — 服务启动时自动执行
 *
 * 内置定时任务：服务启动后自动按 CRON_INTERVAL 间隔执行事件生成。
 * 默认 600 秒（10 分钟），开发时可设为 120（2 分钟）加速验证。
 * 不依赖任何外部 cron 服务。
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const intervalSec = parseInt(process.env.CRON_INTERVAL || "600", 10);

    console.log(
      `[scheduler] ✅ 内置定时任务已启动，每 ${intervalSec} 秒执行一次`,
    );

    // 延迟 3 秒等 server 完全就绪
    setTimeout(() => {
      setInterval(async () => {
        try {
          const { runScheduledEventGeneration } = await import(
            "./lib/retreat-engine"
          );
          const result = await runScheduledEventGeneration();
          console.log(`[scheduler] 完成:`, JSON.stringify(result));
        } catch (err) {
          console.error("[scheduler] 执行出错:", err);
        }
      }, intervalSec * 1000);
    }, 3000);
  }
}
