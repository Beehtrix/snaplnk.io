"use client";

import { useLinks } from "@/components/dashboard/links/useLinks";
import { useStats, type DayCount } from "@/hooks/useDashboardData";
import StatCard from "./StatCard";

// Builds a 10-point sparkline from daily counts, oldest -> newest.
// Missing days are filled with 0 so the line stays continuous.
function buildSparkline(rows: DayCount[], days = 10) {
  const map = new Map(rows.map((r) => [r.day, r.count]));
  const out: number[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push(map.get(key) ?? 0);
  }
  return out;
}

function pctChange(series: number[]) {
  const last = series[series.length - 1] ?? 0;
  const prev = series[series.length - 2] ?? 0;
  if (prev === 0) return last > 0 ? 100 : 0;
  return Math.round(((last - prev) / prev) * 1000) / 10;
}

const EMPTY_LINE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 1];

export default function StatsOverview() {
  const { links, loading, error } = useLinks();
  const { data: stats, isLoading: statsLoading, error: statsError } = useStats();

  if ((loading && !error) || (!stats && !statsError) || (statsLoading && !stats)) return <StatsSkeleton />;

  const totalClicks = links.reduce((sum, l) => sum + (l.clicks_count || 0), 0);
  const totalQr = links.filter((l) => l.qr_code_url).length;
  const totalBio = 0; // wire up once bio_pages table/query is available

  const [
    { data: links },
    { count: bioCount },
    { data: dailyLinks },
    { data: dailyClicks },
    { data: dailyQr },
    { data: dailyBio },
  ] = await Promise.all([
    supabase
      .from("links")
      .select("clicks_count, qr_code_url")
      .eq("owner", user!.id)
      .eq("is_deleted", false),
    supabase
      .from("bio_pages")
      .select("id", { count: "exact", head: true })
      .eq("owner", user!.id),
    // Daily created-link counts, last 10 days — swap table/column names for your schema
    supabase.rpc("daily_link_counts", { p_owner: user!.id, p_days: 10 }),
    supabase.rpc("daily_click_counts", { p_owner: user!.id, p_days: 10 }),
    supabase.rpc("daily_qr_counts", { p_owner: user!.id, p_days: 10 }),
    supabase.rpc("daily_bio_page_counts", { p_owner: user!.id, p_days: 10 }),
  ]);

  const totalLinks = links?.length ?? 0;
  const totalClicks = links?.reduce((sum, l) => sum + (l.clicks_count || 0), 0) ?? 0;
  const totalQr = links?.filter((l) => l.qr_code_url).length ?? 0;
  const totalBio = bioCount ?? 0;


  const cards = [
    { label: "Total Links Create", value: links.length, rows: stats?.links, rangeMax: 100 },
    { label: "Total Clicks", value: totalClicks, rows: stats?.clicks, rangeMax: 1000 },
    { label: "Total QR Codes", value: totalQr, rows: stats?.qr, rangeMax: 100 },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card) => {
        const spark = buildSparkline(card.rows ?? []);
        return (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value.toLocaleString()}
            change={pctChange(spark)}
            sparkline={spark.some((v) => v > 0) ? spark : EMPTY_LINE}
            rangeMin={0}
            rangeMax={Math.max(...spark, card.rangeMax)}
          />
        );
      })}
      <StatCard
        label="Total Links Created"
        value={totalLinks.toLocaleString()}
        change={pctChange(linksSpark)}
        sparkline={linksSpark.some((v) => v > 0) ? linksSpark : [0, 0, 0, 0, 0, 0, 0, 0, 0, 1]}
        rangeMin={0}
        rangeMax={Math.max(...linksSpark, 100)}
      />
      <StatCard
        label="Total Clicks"
        value={totalClicks.toLocaleString()}
        change={pctChange(clicksSpark)}
        sparkline={clicksSpark.some((v) => v > 0) ? clicksSpark : [0, 0, 0, 0, 0, 0, 0, 0, 0, 1]}
        rangeMin={0}
        rangeMax={Math.max(...clicksSpark, 1000)}
      />
      <StatCard
        label="Total QR Codes"
        value={totalQr.toLocaleString()}
        change={pctChange(qrSpark)}
        sparkline={qrSpark.some((v) => v > 0) ? qrSpark : [0, 0, 0, 0, 0, 0, 0, 0, 0, 1]}
        rangeMin={0}
        rangeMax={Math.max(...qrSpark, 100)}
      />
      <StatCard
        label="Total Bio Pages"
        value={totalBio.toLocaleString()}
        change={pctChange(bioSpark)}
        sparkline={bioSpark.some((v) => v > 0) ? bioSpark : [0, 0, 0, 0, 0, 0, 0, 0, 0, 1]}
        rangeMin={0}
        rangeMax={Math.max(...bioSpark, 100)}
      />
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div aria-hidden className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-40 animate-pulse rounded-xl border border-neutral-200/80 bg-neutral-100" />
      ))}
    </div>
  );
}
