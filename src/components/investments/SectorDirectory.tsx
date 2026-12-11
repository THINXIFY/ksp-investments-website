"use client";

import { Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { INVESTMENT_SECTORS, SECTOR_GROUPS, sectorHref, type InvestmentSector, type SectorGroupId } from "@/data/investment-sectors";
import { categoryTitle } from "@/data/investments";
import { SECTOR_FILTER_EVENT } from "@/components/investments/sector-filter";

type Filter = SectorGroupId | "all";

const INITIAL = 8;
const TOTAL = INVESTMENT_SECTORS.length;
/** Directory order: by category, then by the shared list's order within each category. */
const GROUP_ORDER = SECTOR_GROUPS.map((g) => g.id);
const ORDERED = [...INVESTMENT_SECTORS].sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));
const ENQUIRY = "/contact?type=investment#enquiry-form";

const FILTERS: readonly { id: Filter; label: string }[] = [{ id: "all", label: "All Sectors" }, ...SECTOR_GROUPS.map((g) => ({ id: g.id as Filter, label: g.filterLabel }))];

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const matches = (s: InvestmentSector, q: string) => !q || norm(`${s.title} ${s.description} ${categoryTitle(s.group)}`).includes(q);

/** Applies ?category=<group> or ?sector=<slug> (header mega menu, footer, homepage). Invalid values are ignored. */
function DeepLink({ onApply }: { onApply: (filter: Filter, slug: string | null) => void }) {
  const params = useSearchParams();
  const category = params.get("category");
  const sector = params.get("sector");
  useEffect(() => {
    const s = INVESTMENT_SECTORS.find((x) => x.slug === sector);
    const g = SECTOR_GROUPS.find((x) => x.id === category);
    if (s) onApply(s.group, s.slug);
    else if (g) onApply(g.id, null);
  }, [category, sector, onApply]);
  return null;
}

/**
 * 04 Investment Sectors: a light directory of all sectors. Pill filters (with counts that follow the search), a compact
 * search field, and rounded photographic cards in a 3 / 2 / 1 column grid. Eight sectors show at first; filtering or
 * searching always covers all sectors. Deep links (?category=, ?sector=) and the category showcase above set the filter.
 */
export function SectorDirectory() {
  const root = useRef<HTMLElement>(null);
  const searchId = useId();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  // Changes on every filter / search change, so the card entrance replays for the new set.
  const [run, setRun] = useState(0);
  useSectionReveal(root, (el) => {
    // A band of sector names drifts sideways with the scroll.
    gsap.fromTo(el.querySelector("[data-band]"), { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.8 } });
    // First set of cards rises in batches as rows enter (later sets use the CSS entrance on mount).
    const items = el.querySelectorAll("[data-batch]");
    if (!items.length) return;
    gsap.set(items, { autoAlpha: 0, y: 56 });
    ScrollTrigger.batch(items, {
      start: "top 92%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.09, overwrite: true }),
    });
  });

  const choose = useCallback((f: Filter) => {
    setFilter(f);
    setRun((r) => r + 1);
  }, []);

  const applyDeepLink = useCallback(
    (f: Filter, slug: string | null) => {
      choose(f);
      setTarget(slug);
    },
    [choose],
  );

  // Same-page requests from the category showcase.
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<SectorGroupId>).detail;
      if (SECTOR_GROUPS.some((g) => g.id === id)) {
        setQuery("");
        choose(id);
      }
    };
    window.addEventListener(SECTOR_FILTER_EVENT, on);
    return () => window.removeEventListener(SECTOR_FILTER_EVENT, on);
  }, [choose]);

  // Bring a deep-linked sector into view once the filtered grid has rendered and the hash scroll has settled.
  useEffect(() => {
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => {
      document.getElementById(`sector-${target}`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      setHighlight(target);
    }, 700);
    const h = window.setTimeout(() => setHighlight(null), 3600);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(h);
    };
  }, [target]);

  const q = norm(query.trim());
  const searched = useMemo(() => ORDERED.filter((s) => matches(s, q)), [q]);
  const results = searched.filter((s) => filter === "all" || s.group === filter);
  const limited = filter === "all" && !q && !expanded;
  const shown = limited ? results.slice(0, INITIAL) : results;
  const count = (f: Filter) => (f === "all" ? searched.length : searched.filter((s) => s.group === f).length);

  return (
    <section id="sectors" ref={root} aria-labelledby="sectors-heading" className="relative overflow-hidden bg-brand-porcelain pb-24 pt-14 text-brand-obsidian sm:pb-28 lg:pb-32 lg:pt-24">
      <Suspense fallback={null}>
        <DeepLink onApply={applyDeepLink} />
      </Suspense>

      <div aria-hidden className="pointer-events-none mb-8 select-none overflow-hidden lg:mb-12">
        {/* Decorative: drawn by a pseudo-element so the faint text is not treated as page content. */}
        <p
          data-band
          data-text={[...ORDERED, ...ORDERED.slice(0, 6)].map((s) => s.title).join("  ·  ")}
          className="whitespace-pre pl-[6vw] font-brand-ui text-[clamp(3.5rem,8vw,8rem)] font-normal leading-none tracking-[-0.06em] text-brand-obsidian/[0.055] before:content-[attr(data-text)]"
        />
      </div>

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Explore Our Industries
            </BrandLabel>
            <h2 id="sectors-heading" data-anim data-reveal className="brand-h2 mt-5">
              Diverse Markets.
              <span className="block text-brand-emerald/60">Distinct Opportunities.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[28rem] text-[#4a4f4e] lg:col-span-5 lg:justify-self-end lg:pb-2">
            Explore {TOTAL} investment sectors representing a broad range of commercial activities, essential industries and emerging business opportunities.
          </p>
        </div>

        {/* Toolbar. */}
        <div data-anim data-reveal className="mt-10 flex flex-col gap-4 lg:mt-12 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter sectors by category" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {FILTERS.map((f) => {
              const on = f.id === filter;
              const n = count(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(f.id)}
                  className={`font-brand-ui inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full py-1 pl-4 pr-1.5 text-sm transition-[background-color,color,box-shadow] duration-300 ${
                    on ? "bg-brand-obsidian text-brand-white" : "bg-brand-white text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/10 hover:ring-brand-obsidian/30"
                  }`}
                >
                  {f.label}
                  <span className={`grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-xs tabular-nums transition-colors duration-300 ${on ? "bg-brand-jade/20 text-brand-jade" : "bg-brand-obsidian/[0.05] text-brand-obsidian/65"}`}>{n}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-[19rem]">
            <label htmlFor={searchId} className="sr-only">
              Search sectors
            </label>
            <Search aria-hidden strokeWidth={1.6} className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-brand-obsidian/65" />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setRun((r) => r + 1);
              }}
              placeholder="Search sectors"
              autoComplete="off"
              className="font-brand-ui h-11 w-full rounded-full bg-brand-white pl-11 pr-11 text-sm text-brand-obsidian outline-none ring-1 ring-inset ring-brand-obsidian/10 transition-shadow placeholder:text-brand-obsidian/40 focus:ring-2 focus:ring-brand-jade [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-brand-obsidian/65 transition-colors hover:bg-brand-obsidian/[0.05] hover:text-brand-obsidian">
                <X aria-hidden strokeWidth={1.6} className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <p className="font-brand-ui mt-6 text-sm text-brand-obsidian/65" aria-live="polite">
          Showing <span className="text-brand-obsidian">{shown.length}</span> of {results.length} {results.length === 1 ? "sector" : "sectors"}
          {filter !== "all" ? <> in {categoryTitle(filter)}</> : null}
          {q ? <> matching &ldquo;{query.trim()}&rdquo;</> : null}
        </p>

        {/* Grid. */}
        {shown.length ? (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {shown.map((s, i) => (
              <li
                key={`${s.slug}-${run}`}
                id={`sector-${s.slug}`}
                data-batch={run === 0 && i < INITIAL ? "" : undefined}
                className={`scroll-mt-28 ${run === 0 && i < INITIAL ? "" : "animate-[brand-rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none"}`}
                style={run === 0 && i < INITIAL ? undefined : { animationDelay: `${Math.min(i < INITIAL || !expanded ? i : i - INITIAL, 8) * 0.045}s` }}
              >
                <SectorCard sector={s} highlighted={highlight === s.slug} />
              </li>
            ))}
            {limited ? (
              // Desktop only: completes the third row of the three-column grid and opens the full directory.
              <li data-batch={run === 0 ? "" : undefined} className="hidden lg:block">
                <button
                  type="button"
                  aria-expanded={false}
                  onClick={() => setExpanded(true)}
                  className="group relative flex h-[24rem] w-full flex-col justify-between overflow-hidden rounded-[1.75rem] bg-brand-white p-7 text-left ring-1 ring-inset ring-brand-obsidian/[0.08] transition-[box-shadow,background-color] duration-500 hover:ring-brand-jade/60"
                >
                  <span aria-hidden className="absolute left-7 right-7 top-0 h-[2px] overflow-hidden">
                    <span className="block h-full w-10 bg-brand-jade transition-[width] duration-700 ease-out-expo group-hover:w-full" />
                  </span>
                  <span aria-hidden data-n={`+${TOTAL - INITIAL}`} className="font-brand-ui text-[4.5rem] font-light leading-none tracking-[-0.06em] text-brand-obsidian/15 tabular-nums transition-colors duration-500 before:content-[attr(data-n)] group-hover:text-brand-jade" />
                  <span>
                    <span className="block font-brand-ui text-[1.5rem] leading-tight tracking-[-0.03em] text-brand-obsidian">More sectors to explore</span>
                    <span className="brand-body mt-2 block text-[0.9375rem] text-[#4a4f4e]">
                      {ORDERED.slice(INITIAL)
                        .map((s) => s.title)
                        .slice(0, 4)
                        .join(", ")}{" "}
                      and more.
                    </span>
                    <span className="font-brand-ui mt-6 inline-flex min-h-11 items-center gap-3 rounded-full bg-brand-obsidian py-1 pl-5 pr-1 text-sm text-brand-white transition-colors group-hover:bg-brand-forest">
                      Show All {TOTAL} Sectors
                      <span className="grid size-9 place-items-center rounded-full bg-white/10 text-brand-jade">
                        <ChevronDown aria-hidden strokeWidth={1.6} className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            ) : null}
          </ul>
        ) : (
          <div className="mt-5 rounded-[1.75rem] bg-brand-white px-6 py-14 text-center ring-1 ring-brand-obsidian/[0.07]">
            <p className="font-brand-ui text-lg tracking-[-0.02em]">No sectors match your search.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                choose("all");
              }}
              className="font-brand-ui mt-4 text-sm text-brand-emerald underline decoration-brand-jade/50 underline-offset-4 hover:decoration-brand-emerald"
            >
              Clear search and filters
            </button>
          </div>
        )}

        {filter === "all" && !q ? (
          <div className={`mt-10 flex justify-center ${expanded ? "" : "lg:hidden"}`}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => {
                if (expanded) document.getElementById("sectors")?.scrollIntoView({ block: "start" });
                setExpanded((v) => !v);
              }}
              className="group font-brand-ui inline-flex min-h-12 items-center gap-3 rounded-full bg-brand-white py-1.5 pl-6 pr-1.5 text-[0.9375rem] text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/12 transition-[box-shadow,background-color] duration-300 hover:ring-brand-obsidian/35"
            >
              {expanded ? "Show Fewer Sectors" : `Show All ${TOTAL} Sectors`}
              <span className="grid size-9 place-items-center rounded-full bg-brand-obsidian text-brand-white">
                <ChevronDown aria-hidden strokeWidth={1.6} className={`size-4 transition-transform duration-500 ${expanded ? "rotate-180" : "group-hover:translate-y-0.5"}`} />
              </span>
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/**
 * Rounded photographic card: natural-colour photograph, category label, title and description, sliding arrow. Opens the
 * sector's own page once published; until then it leads to the investment enquiry form.
 */
function SectorCard({ sector: s, highlighted }: { sector: InvestmentSector; highlighted: boolean }) {
  const page = sectorHref(s.slug);
  return (
    <Link
      href={page ?? ENQUIRY}
      className={`group on-dark relative isolate flex h-[17rem] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-brand-carbon p-6 xs:h-[19rem] text-brand-white outline-none ring-offset-2 ring-offset-brand-porcelain focus-visible:ring-2 focus-visible:ring-brand-jade sm:h-[24rem] ${highlighted ? "ring-2 ring-brand-jade" : ""}`}
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image src={s.image.src} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw" quality={78} className="object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.06] motion-reduce:transition-none" style={{ objectPosition: s.image.position }} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,16,16,0)_30%,rgba(16,16,16,0.55)_62%,rgba(16,16,16,0.88)_100%)]" />
      </div>
      {/* Animated border: a jade hairline that traces in on hover / focus. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-white/10" />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.75rem] opacity-0 ring-1 ring-inset ring-brand-jade/70 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
      <span aria-hidden className="absolute left-6 right-6 top-0 h-[2px] overflow-hidden">
        <span className="block h-full w-0 bg-brand-jade transition-[width] duration-700 ease-out-expo group-hover:w-full group-focus-visible:w-full" />
      </span>

      <span className="font-brand-ui absolute left-5 top-5 rounded-full bg-[rgba(16,16,16,0.4)] px-3 py-1 text-xs text-brand-white ring-1 ring-inset ring-white/15 backdrop-blur-md">{categoryTitle(s.group)}</span>

      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-brand-ui text-[1.375rem] leading-tight tracking-[-0.03em]">{s.title}</h3>
          <p className="brand-body mt-2 text-[0.875rem] leading-[1.55] text-[#d5dcda]">{s.description}</p>
        </div>
        <span aria-hidden className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-white text-brand-obsidian transition-colors duration-300 group-hover:bg-brand-jade">
          <ArrowRight strokeWidth={1.6} className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-8" />
          <ArrowRight strokeWidth={1.6} className="absolute size-4 -translate-x-8 transition-transform duration-500 ease-out-expo group-hover:translate-x-0" />
        </span>
      </div>
    </Link>
  );
}
