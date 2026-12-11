"use client";

import { Suspense, useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { SERVICE_AREAS } from "@/data/services";
import { SERVICE_CATEGORIES, enquiryHref } from "@/data/services-page";

const pad = (n: number) => String(n).padStart(2, "0");
const area = (slug: string) => SERVICE_AREAS.find((s) => s.slug === slug)!;
/** All nine services in directory order, numbered 01–09 across the three categories. */
const FLAT = SERVICE_CATEGORIES.flatMap((c, ci) => c.services.map((s) => ({ ...s, cat: ci, area: area(s.slug) })));
const numberOf = (slug: string) => FLAT.findIndex((s) => s.slug === slug) + 1;

/** Applies ?service=<slug> (header, footer, homepage, Service Navigator). Unknown values are ignored. */
function DeepLink({ onApply }: { onApply: (slug: string) => void }) {
  const service = useSearchParams().get("service");
  useEffect(() => {
    if (service && FLAT.some((s) => s.slug === service)) onApply(service);
  }, [service, onApply]);
  return null;
}

/**
 * 03 Integrated Business Expertise: an interactive directory of the nine services in three categories. Desktop:
 * category selectors, numbered rows and a large photographic preview that follows the hovered or focused row. Mobile:
 * an expandable list per category with every description visible once opened. Rows lead to the relevant enquiry
 * (service pages follow in IP-05).
 */
export function SvDirectory() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [cat, setCat] = useState(0);
  const [active, setActive] = useState(SERVICE_CATEGORIES[0].services[0].slug);
  const [open, setOpen] = useState<number | null>(0);
  const [highlight, setHighlight] = useState<string | null>(null);
  useSectionReveal(root);

  const chooseCat = (i: number) => {
    setCat(i);
    setActive(SERVICE_CATEGORIES[i].services[0].slug);
  };
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = SERVICE_CATEGORIES.length;
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const k = (map[e.key] + n) % n;
    chooseCat(k);
    tabs.current[k]?.focus();
  };

  const applyDeepLink = useCallback((slug: string) => {
    const s = FLAT.find((x) => x.slug === slug);
    if (!s) return;
    setCat(s.cat);
    setOpen(s.cat);
    setActive(slug);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      const row = [...document.querySelectorAll<HTMLElement>(`[data-service="${slug}"]`)].find((n) => n.offsetParent !== null);
      row?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      setHighlight(slug);
    }, 650);
    window.setTimeout(() => setHighlight(null), 3600);
  }, []);

  const current = FLAT.find((s) => s.slug === active)!;
  const rowsOf = (ci: number) => FLAT.filter((s) => s.cat === ci);

  return (
    <section id="services-list" ref={root} aria-labelledby="sv-directory-heading" className="relative bg-brand-porcelain pb-24 pt-20 text-brand-obsidian sm:pb-28 lg:pb-28 lg:pt-24">
      <Suspense fallback={null}>
        <DeepLink onApply={applyDeepLink} />
      </Suspense>
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Integrated Business Expertise
            </BrandLabel>
            <h2 id="sv-directory-heading" data-anim data-reveal className="brand-h2 mt-5">
              Connected Expertise.
              <span className="block text-brand-emerald/60">Distinct Business Solutions.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[26rem] text-[#4a4f4e] lg:col-span-5 lg:justify-self-end lg:pb-2">
            Nine areas of expertise in three disciplines, each focused on a different stage of commercial decision-making.
          </p>
        </div>

        {/* Desktop directory. */}
        <div className="mt-12 hidden lg:block">
          <div data-anim data-reveal role="group" aria-label="Service categories" className="flex gap-2 border-b border-brand-obsidian/10">
            {SERVICE_CATEGORIES.map((c, i) => {
              const on = i === cat;
              return (
                <button
                  key={c.id}
                  ref={(n) => {
                    tabs.current[i] = n;
                  }}
                  type="button"
                  aria-pressed={on}
                  onClick={() => chooseCat(i)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className="group relative flex items-baseline gap-3 px-1 pb-4 pr-8 text-left"
                >
                  <span className={`font-brand-ui text-xs tabular-nums transition-colors ${on ? "text-brand-emerald" : "text-brand-obsidian/65"}`}>{pad(i + 1)}</span>
                  <span className={`font-brand-ui text-[1.25rem] tracking-[-0.025em] transition-colors duration-300 ${on ? "text-brand-obsidian" : "text-brand-obsidian/65 group-hover:text-brand-obsidian/80"}`}>{c.title}</span>
                  <span className={`font-brand-ui rounded-full px-2 py-0.5 text-[0.6875rem] tabular-nums transition-colors ${on ? "bg-brand-obsidian text-brand-white" : "bg-brand-obsidian/[0.06] text-brand-obsidian/65"}`}>{c.services.length}</span>
                  <span aria-hidden className={`absolute -bottom-px left-0 h-[2px] bg-brand-jade transition-[width] duration-500 ease-out-expo ${on ? "w-[calc(100%-2rem)]" : "w-0"}`} />
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-12 gap-10">
            <ul key={cat} className="col-span-7 space-y-2" aria-label={SERVICE_CATEGORIES[cat].title}>
              {rowsOf(cat).map((s, i) => {
                const on = s.slug === active;
                return (
                  <li key={s.slug} data-service={s.slug} className="animate-[brand-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none" style={{ animationDelay: `${i * 0.06}s` }}>
                    <Link
                      href={enquiryHref(s.enquiry)}
                      onPointerEnter={() => setActive(s.slug)}
                      onFocus={() => setActive(s.slug)}
                      className={`group relative grid grid-cols-[3.5rem_1fr_auto] items-center gap-5 rounded-[1.375rem] px-6 py-5 outline-none transition-[background-color,box-shadow] duration-500 focus-visible:ring-2 focus-visible:ring-brand-jade ${
                        on ? "bg-brand-white shadow-[0_24px_50px_-34px_rgba(16,16,16,0.45)]" : "hover:bg-brand-white/60"
                      } ${highlight === s.slug ? "ring-2 ring-brand-jade" : ""}`}
                    >
                      <span aria-hidden className={`absolute left-0 top-1/2 h-8 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-jade transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`} />
                      <span aria-hidden data-n={pad(numberOf(s.slug))} className={`font-brand-ui text-[2rem] font-light leading-none tracking-[-0.05em] tabular-nums transition-colors duration-500 before:content-[attr(data-n)] ${on ? "text-brand-jade" : "text-brand-obsidian/20"}`} />
                      <span className="min-w-0">
                        <span className="block font-brand-ui text-[1.25rem] leading-tight tracking-[-0.025em]">{s.area.title}</span>
                        <span className={`brand-body mt-1.5 block text-[0.9375rem] transition-colors duration-500 ${on ? "text-[#4a4f4e]" : "text-[#5f6564]"}`}>{s.text}</span>
                      </span>
                      <span aria-hidden className={`relative grid size-11 place-items-center overflow-hidden rounded-full transition-colors duration-500 ${on ? "bg-brand-obsidian text-brand-white" : "text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/15"}`}>
                        <ArrowRight strokeWidth={1.6} className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-8" />
                        <ArrowRight strokeWidth={1.6} className="absolute size-4 -translate-x-8 transition-transform duration-500 ease-out-expo group-hover:translate-x-0" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Preview. */}
            <div className="col-span-5">
              <div className="sticky top-28">
                <div data-fx="clip" className="relative h-[30rem] overflow-hidden rounded-[2rem] bg-brand-obsidian">
                  {FLAT.map((s) => (
                    <div key={s.slug} aria-hidden={s.slug !== active} className={`absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-out-expo motion-reduce:transition-none ${s.slug === active ? "scale-100 opacity-100" : "scale-[1.05] opacity-0"}`}>
                      <Image src={s.area.image.src} alt={s.slug === active ? s.area.image.alt : ""} fill sizes="36vw" quality={78} className="object-cover" style={{ objectPosition: s.area.image.position }} />
                    </div>
                  ))}
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,59,55,0.05)_30%,rgba(16,16,16,0.78))]" />
                  <div key={active} className="on-dark absolute inset-x-0 bottom-0 p-7 text-brand-white">
                    <p className="font-brand-ui animate-[brand-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] text-xs text-brand-jade motion-reduce:animate-none">
                      {pad(numberOf(active))} &middot; {SERVICE_CATEGORIES[current.cat].title}
                    </p>
                    <p className="mt-2 animate-[brand-rise_0.6s_0.05s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[1.625rem] leading-tight tracking-[-0.03em] motion-reduce:animate-none">{current.area.title}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile and tablet: expandable categories. */}
        <div className="mt-10 space-y-3 lg:hidden">
          {SERVICE_CATEGORIES.map((c, ci) => {
            const expanded = open === ci;
            return (
              <div key={c.id} className="overflow-hidden rounded-[1.5rem] bg-brand-white ring-1 ring-brand-obsidian/[0.07]">
                <h3>
                  <button type="button" aria-expanded={expanded} aria-controls={`sv-cat-${c.id}`} onClick={() => setOpen(expanded ? null : ci)} className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6">
                    <span className="font-brand-ui text-xs tabular-nums text-brand-emerald">{pad(ci + 1)}</span>
                    <span className="flex-1 font-brand-ui text-[1.1875rem] tracking-[-0.02em]">{c.title}</span>
                    <span className="font-brand-ui rounded-full bg-brand-obsidian/[0.06] px-2 py-0.5 text-[0.6875rem] tabular-nums text-brand-obsidian/65">{c.services.length}</span>
                    <ChevronDown aria-hidden strokeWidth={1.6} className={`size-5 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
                  </button>
                </h3>
                <div id={`sv-cat-${c.id}`} className={`grid transition-[grid-template-rows] duration-500 ease-out-expo ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <ul className="overflow-hidden" inert={!expanded}>
                    {rowsOf(ci).map((s) => (
                      <li key={s.slug} data-service={s.slug} className="border-t border-brand-obsidian/[0.07]">
                        <Link href={enquiryHref(s.enquiry)} className={`flex items-start gap-4 px-5 py-5 sm:px-6 ${highlight === s.slug ? "bg-brand-jade/10" : ""}`}>
                          <span className="font-brand-ui w-7 shrink-0 pt-0.5 text-sm tabular-nums text-brand-obsidian/65">{pad(numberOf(s.slug))}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-brand-ui text-[1.0625rem] leading-tight tracking-[-0.02em]">{s.area.title}</span>
                            <span className="brand-body mt-1.5 block text-[0.875rem] text-[#4a4f4e]">{s.text}</span>
                          </span>
                          <ArrowRight aria-hidden strokeWidth={1.6} className="mt-1 size-4 shrink-0 text-brand-emerald" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
