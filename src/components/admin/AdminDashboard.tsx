"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, Globe, LayoutDashboard, LogOut, Mail, Menu, Search, ShieldCheck, Trash2, Wrench, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandWordmark";

// ---------- types (mirror src/lib/admin)
interface Stats {
  total: number;
  uniqueEmails: number;
  today: number;
  last7: number;
  verified: number;
  unverified: number;
  delivered: number;
  retentionDays: number;
}
interface Maintenance {
  enabled: boolean;
  since: number | null;
}
interface AdminEvent {
  at: number;
  type: string;
  detail: string | null;
}
interface Row {
  id: number;
  email: string;
  createdAt: number;
  otpStatus: "pending" | "verified" | "failed" | "not_sent" | "expired";
  verifiedAt: number | null;
  deliveryStatus: "pending" | "sending" | "sent" | "failed" | "not_sent";
  deliveredAt: number | null;
  resendCount: number;
  note: string | null;
}
interface ListResult {
  rows: Row[];
  total: number;
  uniqueEmails: number;
  page: number;
  pages: number;
  pageSize: number;
  stats: Stats;
}

type Section = "overview" | "maintenance" | "emails";
type Range = "today" | "7d" | "30d" | "all" | "custom";
type SortKey = "created_at" | "email" | "otp_status" | "delivery_status";

const TZ = "Europe/Malta";
const fmt = (ms: number | null, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" }) =>
  ms == null ? "—" : new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...opts }).format(new Date(ms));
const num = (n: number) => new Intl.NumberFormat("en-GB").format(n);

const EVENT_LABELS: Record<string, string> = {
  login: "Admin signed in",
  login_failed: "Failed sign-in attempt",
  logout: "Admin signed out",
  maintenance_on: "Maintenance mode enabled",
  maintenance_off: "Website brought back online",
  export: "CSV exported",
  records_deleted: "Records deleted",
};

const OTP_BADGE: Record<Row["otpStatus"], [string, string]> = {
  verified: ["Verified", "bg-brand-jade/15 text-brand-jade ring-brand-jade/30"],
  pending: ["Awaiting code", "bg-white/[0.06] text-brand-porcelain/80 ring-white/10"],
  expired: ["Expired", "bg-white/[0.04] text-brand-silver ring-white/10"],
  failed: ["Failed (attempts)", "bg-[#f0a3a3]/10 text-[#f0a3a3] ring-[#f0a3a3]/25"],
  not_sent: ["Code not sent", "bg-[#e8c27a]/10 text-[#e8c27a] ring-[#e8c27a]/25"],
};
const DELIVERY_BADGE: Record<Row["deliveryStatus"], [string, string]> = {
  sent: ["Delivered", "bg-brand-jade/15 text-brand-jade ring-brand-jade/30"],
  sending: ["Sending", "bg-white/[0.06] text-brand-porcelain/80 ring-white/10"],
  pending: ["Not yet", "bg-white/[0.04] text-brand-silver ring-white/10"],
  failed: ["Failed", "bg-[#f0a3a3]/10 text-[#f0a3a3] ring-[#f0a3a3]/25"],
  not_sent: ["Not sent", "bg-white/[0.04] text-brand-silver ring-white/10"],
};
const NOTE_LABELS: Record<string, string> = {
  not_configured: "Email service not configured",
  documents_unavailable: "No documents available",
  rate_limited: "Rate limited",
  code_email_failed: "Code email failed",
  documents_email_failed: "Documents email failed",
  preview: "Preview (development)",
};

function Badge({ value, map }: { value: string; map: Record<string, [string, string]> }) {
  const [label, cls] = map[value] ?? [value, "bg-white/[0.05] text-brand-silver ring-white/10"];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium ring-1 ring-inset ${cls}`}>{label}</span>;
}

// ---------- confirm dialog
interface ConfirmState {
  title: string;
  body: React.ReactNode;
  confirmLabel: string;
  tone: "danger" | "primary";
  onConfirm: () => Promise<void> | void;
}

function ConfirmDialog({ state, onClose }: { state: ConfirmState | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (state && !d.open) d.showModal();
    if (!state && d.open) d.close();
  }, [state]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => busy && e.preventDefault()}
      className="m-auto w-[min(92vw,460px)] rounded-2xl border border-white/10 bg-brand-obsidian p-0 text-brand-porcelain shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {state && (
        <div className="p-7">
          <h2 className="text-lg font-medium">{state.title}</h2>
          <div className="mt-3 text-sm leading-relaxed text-brand-silver">{state.body}</div>
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" disabled={busy} onClick={onClose} className="rounded-xl border border-white/10 px-5 py-2.5 text-sm transition hover:bg-white/[0.05] disabled:opacity-50">
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              autoFocus
              onClick={async () => {
                setBusy(true);
                try {
                  await state.onConfirm();
                } finally {
                  setBusy(false);
                  onClose();
                }
              }}
              className={`rounded-xl px-5 py-2.5 text-sm font-medium transition disabled:opacity-60 ${
                state.tone === "danger" ? "bg-[#e07a7a] text-brand-carbon hover:bg-[#ea8d8d]" : "bg-brand-jade text-brand-carbon hover:bg-[#82c8b3]"
              }`}
            >
              {busy ? "Working…" : state.confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

// ---------- main
export function AdminDashboard({ initialStats, initialMaintenance, initialEvents }: { initialStats: Stats; initialMaintenance: Maintenance; initialEvents: AdminEvent[] }) {
  const router = useRouter();
  const [section, setSection] = useState<Section>("overview");
  const [navOpen, setNavOpen] = useState(false);
  const [stats, setStats] = useState(initialStats);
  const [maintenance, setMaintenance] = useState(initialMaintenance);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: "ok" | "error" } | null>(null);

  useEffect(() => {
    const fromHash = window.location.hash.slice(1) as Section;
    if (!["overview", "maintenance", "emails"].includes(fromHash)) return;
    const id = requestAnimationFrame(() => setSection(fromHash));
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const go = (s: Section) => {
    setSection(s);
    setNavOpen(false);
    history.replaceState(null, "", `#${s}`);
    window.scrollTo({ top: 0 });
  };

  /** fetch wrapper: an expired session sends the admin back to the login page. */
  const api = useCallback(
    async (url: string, init?: RequestInit) => {
      const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers }, cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        throw new Error("unauthorized");
      }
      return res;
    },
    [router],
  );

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  };

  const askMaintenance = (enable: boolean) =>
    setConfirm({
      title: enable ? "Switch on maintenance mode?" : "Bring the website back online?",
      body: enable ? (
        <>
          Every public page of <strong className="text-brand-porcelain">ksp-investments.com</strong> will answer with HTTP 503 and show the maintenance page. The admin area stays available so you can switch it back.
        </>
      ) : (
        <>The public website will be available to visitors again immediately.</>
      ),
      confirmLabel: enable ? "Enable maintenance" : "Go online",
      tone: enable ? "danger" : "primary",
      onConfirm: async () => {
        try {
          const res = await api("/api/admin/maintenance", { method: "POST", body: JSON.stringify({ enabled: enable, confirm: true }) });
          if (!res.ok) throw new Error();
          setMaintenance((await res.json()) as Maintenance);
          setToast({ text: enable ? "Maintenance mode is on." : "The website is online.", tone: "ok" });
        } catch {
          setToast({ text: "The status could not be changed. Please try again.", tone: "error" });
        }
      },
    });

  const nav: { id: Section; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "maintenance", label: "Website maintenance", icon: Wrench },
    { id: "emails", label: "Document request emails", icon: Mail },
  ];

  const statusPill = (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset ${maintenance.enabled ? "bg-[#e8c27a]/10 text-[#e8c27a] ring-[#e8c27a]/30" : "bg-brand-jade/10 text-brand-jade ring-brand-jade/30"}`}>
      <span className={`size-1.5 rounded-full ${maintenance.enabled ? "bg-[#e8c27a]" : "bg-brand-jade"} animate-pulse`} />
      {maintenance.enabled ? "Maintenance mode" : "Website online"}
    </span>
  );

  return (
    <div className="flex min-h-screen">
      {/* sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/[0.06] bg-brand-obsidian px-5 py-6 transition-transform duration-300 lg:translate-x-0 ${navOpen ? "translate-x-0" : "-translate-x-full"}`}
        aria-label="Admin navigation"
      >
        <div className="flex items-center justify-between px-2">
          <BrandLogo className="h-7 w-auto" />
          <button type="button" className="rounded-lg p-2 text-brand-silver hover:text-brand-porcelain lg:hidden" onClick={() => setNavOpen(false)} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-6 px-2 text-[10.5px] font-medium uppercase tracking-[0.26em] text-brand-silver/70">Administration</p>
        <nav className="mt-3 flex flex-col gap-1">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => go(id)}
              aria-current={section === id ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${section === id ? "bg-brand-petrol text-brand-porcelain shadow-[inset_0_0_0_1px_rgba(112,187,165,0.2)]" : "text-brand-silver hover:bg-white/[0.04] hover:text-brand-porcelain"}`}
            >
              <Icon className={`size-[18px] ${section === id ? "text-brand-jade" : "text-brand-silver group-hover:text-brand-porcelain"}`} />
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 text-xs text-brand-silver">
            <div className="mb-2">{statusPill}</div>
            ksp-investments.com
          </div>
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-brand-silver transition hover:bg-white/[0.04] hover:text-brand-porcelain">
            <LogOut className="size-[18px]" /> Log out
          </button>
        </div>
      </aside>
      {navOpen && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setNavOpen(false)} />}

      {/* content */}
      <div className="min-w-0 flex-1 lg:pl-72">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-white/[0.06] bg-brand-carbon/85 px-5 py-4 backdrop-blur-xl sm:px-8">
          <button type="button" className="rounded-lg p-2 text-brand-silver hover:text-brand-porcelain lg:hidden" onClick={() => setNavOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <h1 className="text-lg font-normal tracking-tight sm:text-xl">{nav.find((n) => n.id === section)?.label}</h1>
          <div className="ml-auto hidden sm:block">{statusPill}</div>
        </header>

        <main className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-10">
          {section === "overview" && <Overview stats={stats} maintenance={maintenance} events={initialEvents} go={go} />}
          {section === "maintenance" && <MaintenancePanel maintenance={maintenance} onToggle={askMaintenance} />}
          {section === "emails" && <EmailsPanel api={api} onStats={setStats} confirm={setConfirm} toast={setToast} />}
        </main>
      </div>

      <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />
      {toast && (
        <div role="status" className={`fixed bottom-6 right-6 z-50 rounded-xl px-4 py-3 text-sm shadow-2xl ring-1 ${toast.tone === "ok" ? "bg-brand-forest text-brand-porcelain ring-brand-jade/30" : "bg-[#3a1f1f] text-[#f6c4c4] ring-[#f0a3a3]/30"}`}>
          {toast.text}
        </div>
      )}
    </div>
  );
}

// ---------- overview
function StatCard({ label, value, hint, accent = false, className = "" }: { label: string; value: string; hint?: string; accent?: boolean; className?: string }) {
  return (
    <div className={`rounded-2xl border p-4 sm:p-5 ${className} ${accent ? "border-brand-jade/25 bg-gradient-to-br from-brand-petrol to-brand-forest/70" : "border-white/[0.07] bg-brand-obsidian"}`}>
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-brand-silver sm:text-[12px]">{label}</p>
      <p className="mt-2 text-2xl font-light sm:mt-3 sm:text-3xl tabular-nums tracking-tight text-brand-porcelain">{value}</p>
      {hint && <p className="mt-1.5 text-xs text-brand-silver/80">{hint}</p>}
    </div>
  );
}

function Overview({ stats, maintenance, events, go }: { stats: Stats; maintenance: Maintenance; events: AdminEvent[]; go: (s: Section) => void }) {
  const rate = stats.total ? Math.round((stats.verified / stats.total) * 100) : 0;
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard accent label="Total requests" value={num(stats.total)} hint="All document request submissions" />
        <StatCard label="Unique emails" value={num(stats.uniqueEmails)} hint={`${num(Math.max(0, stats.total - stats.uniqueEmails))} repeat submissions`} />
        <StatCard label="Today" value={num(stats.today)} hint={`${num(stats.last7)} in the last 7 days`} />
        <StatCard label="Verified" value={num(stats.verified)} hint={`${rate}% verified · ${num(stats.unverified)} unverified`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="rounded-2xl border border-white/[0.07] bg-brand-obsidian p-6 lg:col-span-2">
          <div className="flex items-center gap-2 text-sm text-brand-silver">
            <Globe className="size-4 text-brand-jade" /> Website status
          </div>
          <p className="mt-4 text-2xl font-light">{maintenance.enabled ? "Maintenance mode" : "Online"}</p>
          <p className="mt-1.5 text-sm text-brand-silver">{maintenance.enabled ? `Visitors see the maintenance page (HTTP 503) since ${fmt(maintenance.since)}.` : "All public pages are available to visitors."}</p>
          <button type="button" onClick={() => go("maintenance")} className="mt-6 rounded-xl border border-white/10 px-4 py-2.5 text-sm transition hover:border-brand-jade/40 hover:bg-white/[0.03]">
            Manage maintenance
          </button>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-brand-obsidian p-6 lg:col-span-3">
          <div className="flex items-center gap-2 text-sm text-brand-silver">
            <Activity className="size-4 text-brand-jade" /> Recent admin activity
          </div>
          {events.length === 0 ? (
            <p className="mt-4 text-sm text-brand-silver">No activity yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/[0.05]">
              {events.map((e, i) => (
                <li key={i} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                  <span className="truncate">
                    {EVENT_LABELS[e.type] ?? e.type}
                    {e.detail ? <span className="text-brand-silver"> · {e.detail}</span> : null}
                  </span>
                  <span className="shrink-0 text-xs text-brand-silver">{fmt(e.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-brand-obsidian p-6 sm:flex-row sm:items-center">
        <ShieldCheck className="size-8 shrink-0 text-brand-jade" />
        <div className="text-sm text-brand-silver">
          Document request records hold the email address, times and statuses only (never codes or IP addresses). They are deleted automatically after {stats.retentionDays} days and are backed up daily on the server.
        </div>
        <button type="button" onClick={() => go("emails")} className="shrink-0 rounded-xl bg-brand-jade px-4 py-2.5 text-sm font-medium text-brand-carbon transition hover:bg-[#82c8b3] sm:ml-auto">
          View requests
        </button>
      </section>
    </div>
  );
}

// ---------- maintenance
function MaintenancePanel({ maintenance, onToggle }: { maintenance: Maintenance; onToggle: (enable: boolean) => void }) {
  const on = maintenance.enabled;
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <section className={`relative overflow-hidden rounded-3xl border p-7 sm:p-9 lg:col-span-3 ${on ? "border-[#e8c27a]/25 bg-[#e8c27a]/[0.04]" : "border-brand-jade/20 bg-gradient-to-br from-brand-petrol/70 to-brand-obsidian"}`}>
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-brand-silver">Current status</p>
        <div className="mt-5 flex items-center gap-4">
          <span className={`relative flex size-4`}>
            <span className={`absolute inline-flex size-full animate-ping rounded-full opacity-40 ${on ? "bg-[#e8c27a]" : "bg-brand-jade"}`} />
            <span className={`relative inline-flex size-4 rounded-full ${on ? "bg-[#e8c27a]" : "bg-brand-jade"}`} />
          </span>
          <p className="text-3xl font-light tracking-tight sm:text-4xl">{on ? "Maintenance mode" : "Website online"}</p>
        </div>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-brand-silver">
          {on
            ? `Since ${fmt(maintenance.since)}. Public pages answer HTTP 503 Service Unavailable with a Retry-After header and the maintenance page. This admin area remains available.`
            : "All public pages are served normally. Switching on maintenance mode takes effect immediately for every visitor, and stays on across deployments and server restarts until you switch it off here."}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {on ? (
            <button type="button" onClick={() => onToggle(false)} className="rounded-xl bg-brand-jade px-6 py-3 text-sm font-medium text-brand-carbon transition hover:bg-[#82c8b3]">
              Bring website online
            </button>
          ) : (
            <button type="button" onClick={() => onToggle(true)} className="rounded-xl border border-[#e8c27a]/40 bg-[#e8c27a]/10 px-6 py-3 text-sm font-medium text-[#f1d49c] transition hover:bg-[#e8c27a]/15">
              Enable maintenance mode
            </button>
          )}
          <a href="/" target="_blank" rel="noopener" className="rounded-xl border border-white/10 px-6 py-3 text-sm transition hover:bg-white/[0.04]">
            View public site
          </a>
        </div>
      </section>
      <section className="rounded-3xl border border-white/[0.07] bg-brand-obsidian p-7 lg:col-span-2">
        <h2 className="text-base font-medium">How it works</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-brand-silver">
          <li>• nginx serves a genuine 503 response, so search engines treat the downtime as temporary.</li>
          <li>• Admin sign-in and this dashboard keep working while maintenance is on.</li>
          <li>• Only this website is affected; other sites on the server are not.</li>
          <li>• The setting is stored outside the releases and survives deployments, rollbacks and restarts.</li>
        </ul>
      </section>
    </div>
  );
}

// ---------- emails
function SortHead({ k, sort, dir, onSort, children }: { k: SortKey; sort: SortKey; dir: "asc" | "desc"; onSort: (k: SortKey) => void; children: React.ReactNode }) {
  return (
    <th scope="col" aria-sort={sort === k ? (dir === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-medium">
      <button type="button" onClick={() => onSort(k)} className="inline-flex items-center gap-1.5 uppercase tracking-[0.1em] transition hover:text-brand-porcelain">
        {children}
        {sort === k ? dir === "asc" ? <ArrowUp className="size-3.5 text-brand-jade" /> : <ArrowDown className="size-3.5 text-brand-jade" /> : <span className="size-3.5" />}
      </button>
    </th>
  );
}

const RANGES: { id: Range; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "all", label: "All time" },
  { id: "custom", label: "Custom" },
];

function EmailsPanel({
  api,
  onStats,
  confirm,
  toast,
}: {
  api: (url: string, init?: RequestInit) => Promise<Response>;
  onStats: (s: Stats) => void;
  confirm: (c: ConfirmState) => void;
  toast: (t: { text: string; tone: "ok" | "error" }) => void;
}) {
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [range, setRange] = useState<Range>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [verification, setVerification] = useState<"all" | "verified" | "unverified">("all");
  const [sort, setSort] = useState<SortKey>("created_at");
  const [dir, setDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [data, setData] = useState<ListResult | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 300);
    return () => clearTimeout(t);
  }, [q]);

  const params = useMemo(() => {
    const p = new URLSearchParams({ range, verification, sort, dir, page: String(page), pageSize: String(pageSize) });
    if (debouncedQ.trim()) p.set("q", debouncedQ.trim());
    if (range === "custom") {
      if (from) p.set("from", from);
      if (to) p.set("to", to);
    }
    return p;
  }, [debouncedQ, range, from, to, verification, sort, dir, page, pageSize]);

  useEffect(() => {
    let cancelled = false;
    const key = `${params}#${reload}`;
    api(`/api/admin/requests?${params}`)
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const result = (await res.json()) as ListResult;
        if (cancelled) return;
        setData(result);
        setSelected(new Set()); // selection only applies to the rows in view
        onStats(result.stats);
        setFailed(false);
        if (result.page !== page) setPage(result.page);
      })
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoadedKey(key));
    return () => {
      cancelled = true;
    };
  }, [api, params, page, onStats, reload]);

  const loading = loadedKey !== `${params}#${reload}`;

  const resetPage = () => setPage(1);
  const toggleSort = (key: SortKey) => {
    if (sort === key) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSort(key);
      setDir(key === "created_at" ? "desc" : "asc");
    }
    resetPage();
  };

  const rows = data?.rows ?? [];
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)));
  const toggleOne = (id: number) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const exportHref = (scope: "filtered" | "all") => {
    const p = new URLSearchParams(params);
    p.delete("page");
    p.delete("pageSize");
    if (scope === "all") p.set("scope", "all");
    return `/api/admin/requests/export?${p}`;
  };

  const askDelete = () => {
    const ids = [...selected];
    confirm({
      title: `Delete ${ids.length} record${ids.length === 1 ? "" : "s"}?`,
      body: "The selected records are permanently erased from the database. This cannot be undone. Export them first if you need a copy.",
      confirmLabel: "Delete permanently",
      tone: "danger",
      onConfirm: async () => {
        try {
          const res = await api("/api/admin/requests/delete", { method: "POST", body: JSON.stringify({ ids, confirm: true }) });
          if (!res.ok) throw new Error();
          const { deleted } = (await res.json()) as { deleted: number };
          toast({ text: `${deleted} record${deleted === 1 ? "" : "s"} deleted.`, tone: "ok" });
          setSelected(new Set());
          setReload((n) => n + 1);
        } catch {
          toast({ text: "The records could not be deleted.", tone: "error" });
        }
      },
    });
  };

  const stats = data?.stats;
  const sortProps = { sort, dir, onSort: toggleSort };

  const input = "rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-brand-porcelain outline-none transition focus:border-brand-jade/60 focus:ring-4 focus:ring-brand-jade/10";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        <StatCard accent className="col-span-2 xl:col-span-1" label="Total submissions" value={stats ? num(stats.total) : "…"} />
        <StatCard label="Unique emails" value={stats ? num(stats.uniqueEmails) : "…"} />
        <StatCard label="Today" value={stats ? num(stats.today) : "…"} />
        <StatCard label="Verified" value={stats ? num(stats.verified) : "…"} />
        <StatCard label="Unverified" value={stats ? num(stats.unverified) : "…"} />
      </div>

      <section className="rounded-2xl border border-white/[0.07] bg-brand-obsidian">
        {/* toolbar */}
        <div className="flex flex-col gap-4 border-b border-white/[0.06] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Search by email</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-silver" />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  resetPage();
                }}
                placeholder="Search by email"
                className={`${input} w-full pl-10`}
              />
            </label>
            <select
              aria-label="Verification status"
              value={verification}
              onChange={(e) => {
                setVerification(e.target.value as typeof verification);
                resetPage();
              }}
              className={`${input} [&>option]:bg-brand-obsidian`}
            >
              <option value="all">All statuses</option>
              <option value="verified">Verified only</option>
              <option value="unverified">Unverified only</option>
            </select>
            <div className="flex gap-2">
              <a href={exportHref("filtered")} download className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-sm transition hover:border-brand-jade/40 hover:bg-white/[0.03]">
                <Download className="size-4 text-brand-jade" /> Export filtered
              </a>
              <a href={exportHref("all")} download className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-sm transition hover:border-brand-jade/40 hover:bg-white/[0.03]">
                <Download className="size-4 text-brand-jade" /> Export all
              </a>
            </div>
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div role="radiogroup" aria-label="Date range" className="inline-flex flex-wrap gap-1 rounded-xl bg-white/[0.03] p-1 ring-1 ring-white/[0.06]">
              {RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  aria-checked={range === r.id}
                  onClick={() => {
                    setRange(r.id);
                    resetPage();
                  }}
                  className={`rounded-lg px-3 py-1.5 text-[13px] transition ${range === r.id ? "bg-brand-petrol text-brand-porcelain shadow-[inset_0_0_0_1px_rgba(112,187,165,0.25)]" : "text-brand-silver hover:text-brand-porcelain"}`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            {range === "custom" && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-brand-silver">
                <label className="flex items-center gap-2">
                  From
                  <input type="date" value={from} max={to || undefined} onChange={(e) => (setFrom(e.target.value), resetPage())} className={`${input} py-2 [color-scheme:dark]`} />
                </label>
                <label className="flex items-center gap-2">
                  To
                  <input type="date" value={to} min={from || undefined} onChange={(e) => (setTo(e.target.value), resetPage())} className={`${input} py-2 [color-scheme:dark]`} />
                </label>
              </div>
            )}
            <p className="text-xs text-brand-silver md:ml-auto">
              {data ? `${num(data.total)} request${data.total === 1 ? "" : "s"} · ${num(data.uniqueEmails)} unique email${data.uniqueEmails === 1 ? "" : "s"}` : ""} · Malta time
            </p>
          </div>
          {selected.size > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#e07a7a]/[0.08] px-4 py-2.5 text-sm ring-1 ring-[#e07a7a]/20">
              <span>{selected.size} selected</span>
              <button type="button" onClick={askDelete} className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-[#f0a3a3] transition hover:bg-[#e07a7a]/10">
                <Trash2 className="size-4" /> Delete selected
              </button>
            </div>
          )}
        </div>

        {/* table */}
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="text-[12px] uppercase tracking-[0.1em] text-brand-silver">
              <tr className="border-b border-white/[0.06]">
                <th scope="col" className="w-12 px-4 py-3">
                  <input type="checkbox" aria-label="Select all on this page" checked={allSelected} onChange={toggleAll} className="size-4 accent-[#70bba5]" />
                </th>
                <SortHead {...sortProps} k="email">Email</SortHead>
                <SortHead {...sortProps} k="created_at">Submitted</SortHead>
                <SortHead {...sortProps} k="otp_status">OTP verification</SortHead>
                <SortHead {...sortProps} k="delivery_status">Document delivery</SortHead>
                <th scope="col" className="px-4 py-3 font-medium">Details</th>
              </tr>
            </thead>
            <tbody className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
              {rows.map((r) => (
                <tr key={r.id} className={`border-b border-white/[0.04] transition hover:bg-white/[0.02] ${selected.has(r.id) ? "bg-brand-petrol/30" : ""}`}>
                  <td className="px-4 py-3.5">
                    <input type="checkbox" aria-label={`Select ${r.email}`} checked={selected.has(r.id)} onChange={() => toggleOne(r.id)} className="size-4 accent-[#70bba5]" />
                  </td>
                  <td className="max-w-[280px] truncate px-4 py-3.5 font-medium text-brand-porcelain" title={r.email}>
                    {r.email}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-brand-porcelain/85">{fmt(r.createdAt)}</td>
                  <td className="px-4 py-3.5">
                    <Badge value={r.otpStatus} map={OTP_BADGE} />
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge value={r.deliveryStatus} map={DELIVERY_BADGE} />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-brand-silver">
                    {[r.note ? (NOTE_LABELS[r.note] ?? r.note) : null, r.resendCount ? `${r.resendCount} resend${r.resendCount === 1 ? "" : "s"}` : null, r.deliveredAt ? `Delivered ${fmt(r.deliveredAt, { timeStyle: "short" })}` : null]
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && rows.length === 0 && (
            <div className="px-6 py-16 text-center">
              <Mail className="mx-auto size-8 text-brand-silver/50" />
              <p className="mt-3 text-sm text-brand-silver">{failed ? "The records could not be loaded. Please refresh." : "No document requests match these filters."}</p>
            </div>
          )}
        </div>

        {/* pagination */}
        <div className="flex flex-col items-center justify-between gap-3 p-4 text-sm text-brand-silver sm:flex-row sm:px-5">
          <label className="flex items-center gap-2">
            Rows per page
            <select value={pageSize} onChange={(e) => (setPageSize(Number(e.target.value)), resetPage())} className={`${input} py-1.5 [&>option]:bg-brand-obsidian`}>
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-3">
            <span>
              Page {data?.page ?? 1} of {data?.pages ?? 1}
            </span>
            <div className="flex gap-1">
              <button type="button" aria-label="Previous page" disabled={(data?.page ?? 1) <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-lg border border-white/10 p-2 transition hover:bg-white/[0.04] disabled:opacity-40">
                <ChevronLeft className="size-4" />
              </button>
              <button type="button" aria-label="Next page" disabled={(data?.page ?? 1) >= (data?.pages ?? 1)} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-white/10 p-2 transition hover:bg-white/[0.04] disabled:opacity-40">
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
