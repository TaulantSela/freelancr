// A dead man's switch for the daily run (app/api/cron/daily). With
// HEARTBEAT_URL set, every run ends by calling it, or HEARTBEAT_URL/fail when
// a job failed. A service such as healthchecks.io (free plan) then emails
// you when a day goes by without a call: the one case the failure alerts
// (ALERT_EMAIL) can't cover, a cron that doesn't run at all. Unset, nothing
// is called.

// True when any job reported a failure ({ failed: 1 }, lib/cron/jobs.ts).
export function jobsFailed(ran: Record<string, Record<string, number>>): boolean {
  return Object.values(ran).some((result) => (result.failed ?? 0) > 0);
}

// What to call: HEARTBEAT_URL itself, or with /fail after it (healthchecks.io's
// convention) when the run failed. Null while it isn't set.
export function heartbeatUrl(base: string | undefined, failed: boolean): string | null {
  const url = base?.trim().replace(/\/+$/, "");
  if (!url) return null;
  return failed ? `${url}/fail` : url;
}

// Calls it, for at most 10 seconds. The heartbeat service being down never
// fails the run.
export async function pingHeartbeat(failed: boolean): Promise<"sent" | "skipped" | "error"> {
  const url = heartbeatUrl(process.env.HEARTBEAT_URL, failed);
  if (!url) return "skipped";
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    return response.ok ? "sent" : "error";
  } catch {
    return "error";
  }
}
