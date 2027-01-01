import { db } from "@/lib/db";
import { StatsView, type StatsData } from "@/components/admin/stats-view";
import { _ } from "@/site/text/staff";

export const metadata = { title: _("Statistiques") };
export const dynamic = "force-dynamic";

/** Midnight, n days before today (calendar days, so a clock change never skips or repeats one). */
function dayStart(n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}
const CONTACT = "kind IN ('form_submit','call','whatsapp')";
const REAL = "COALESCE(source,'') NOT IN ('demo','test-realtime')";

export default async function StatsPage({ searchParams }: PageProps<"/admin/stats">) {
  const asked = Number((await searchParams).days);
  const period = [7, 30, 90].includes(asked) ? asked : 30;
  const d = db();
  const since = dayStart(period - 1).getTime();          // today included
  const before = dayStart(2 * period - 1).getTime();     // the same number of days just before
  const count = (sql: string, ...p: number[]) => (d.prepare(sql).get(...p) as { n: number }).n;

  // Nothing was measured before the first visit: do not present that time as "zero visits".
  const first = (d.prepare("SELECT MIN(ts) AS t FROM events_log").get() as { t: number | null }).t;
  const firstLead = (d.prepare(`SELECT MIN(created_at) AS t FROM leads WHERE ${REAL}`).get() as { t: number | null }).t;
  const comparable = first != null && first < since;

  const daily = d.prepare(`SELECT date(ts/1000,'unixepoch','localtime') AS day, COUNT(*) AS n FROM events_log
    WHERE kind='pageview' AND ts >= ? GROUP BY day`).all(since) as { day: string; n: number }[];
  const map = new Map(daily.map((r) => [r.day, r.n]));
  const days = Array.from({ length: period }, (_, i) => {
    const day = dayStart(period - 1 - i).toLocaleDateString("sv-SE"); // YYYY-MM-DD, local time
    return { day, n: map.get(day) ?? 0 };
  });

  const data: StatsData = JSON.parse(JSON.stringify({
    period, days, measuredSince: first != null && first > since ? first : null,
    prevViews: !comparable ? null : count("SELECT COUNT(*) AS n FROM events_log WHERE kind='pageview' AND ts >= ? AND ts < ?", before, since),
    prevContacts: !comparable ? null : count(`SELECT COUNT(*) AS n FROM events_log WHERE ${CONTACT} AND ts >= ? AND ts < ?`, before, since),
    prevLeads: firstLead == null || firstLead >= since ? null : count(`SELECT COUNT(*) AS n FROM leads WHERE ${REAL} AND created_at >= ? AND created_at < ?`, before, since),
    conv: d.prepare("SELECT kind, COALESCE(detail,'') AS detail, COUNT(*) AS n FROM events_log WHERE kind <> 'pageview' AND ts >= ? GROUP BY kind, COALESCE(detail,'')").all(since),
    leads: d.prepare(`SELECT kind, COUNT(*) AS n FROM leads WHERE ${REAL} AND created_at >= ? GROUP BY kind ORDER BY n DESC`).all(since),
    statuses: d.prepare(`SELECT status, COUNT(*) AS n FROM leads WHERE ${REAL} AND created_at >= ? GROUP BY status`).all(since),
    pages: d.prepare("SELECT path, COUNT(*) AS n FROM events_log WHERE kind='pageview' AND ts >= ? GROUP BY path ORDER BY n DESC LIMIT 8").all(since),
  }));
  return <StatsView data={data} />;
}
