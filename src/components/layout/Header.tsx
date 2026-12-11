"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { NAV_CTA, NAV_ITEMS, NAV_LINKS, categoryHref, sectorLink, serviceDeepLink, type MegaId, type NavItem } from "@/data/navigation";
import { SECTOR_GROUPS } from "@/data/investment-sectors";
import { BRAND } from "@/config/brand";
import { BrandWordmark } from "@/components/brand/BrandWordmark";
import { PillButton } from "@/components/brand/PillButton";
import { MegaPanel, SERVICE_GROUPS, sectorsOf } from "@/components/layout/MegaMenus";
import { PrivateDocumentsButton } from "@/components/documents/PrivateDocumentsButton";
import Image from "next/image";
import { Mail } from "lucide-react";

const DESKTOP_NAV_QUERY = "(min-width: 1024px)";
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const CLOSE_DELAY = 220;
/** Hover intent: a menu opens only once the pointer settles on its trigger. */
const OPEN_DELAY = 90;
/** Label of the header CTA (the drawer keeps the plain "Contact" item). */
const CTA_LABEL = "Contact Us";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const isActive = (item: NavItem, pathname: string) =>
  item.href === "/"
    ? pathname === "/"
    : [item.href, ...(item.match ?? [])].some((p) => !!p && (pathname === p || pathname.startsWith(p + "/")));

/** Visible, non-inert focusable elements inside `root`. */
const focusables = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => !n.closest("[inert]") && n.getClientRects().length > 0);

/**
 * Adaptive header (NAV-03): is the page behind the header light? Samples three points along the header's centre line
 * and takes the first opaque background under each (photos, video and canvas count as dark). null = undecided.
 */
function backdropIsLight(header: HTMLElement): boolean | null {
  let votes = 0;
  let light = 0;
  for (const fx of [0.2, 0.5, 0.8]) {
    for (const el of document.elementsFromPoint(window.innerWidth * fx, 40)) {
      if (header.contains(el) || el.closest("#mobile-menu")) continue;
      if (/^(img|video|canvas|picture|svg)$/i.test(el.tagName)) {
        votes++;
        break;
      }
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (!m || m.length < 3) continue;
      const [r, g, b, a = 1] = m.map(Number);
      if (a < 0.5) continue;
      votes++;
      if (0.2126 * r + 0.7152 * g + 0.0722 * b > 160) light++;
      break;
    }
  }
  return votes ? light * 2 > votes : null;
}

interface Box {
  left: number;
  width: number;
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // Smart header: tucks away while reading down the page, returns on any upward scroll.
  const [tucked, setTucked] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  // Open state is tied to the pathname it was opened on, so navigating always closes it without an effect.
  const [megaState, setMegaState] = useState<{ id: MegaId | null; path: string }>({ id: null, path: pathname });
  const [drawerState, setDrawerState] = useState<{ open: boolean; path: string }>({ open: false, path: pathname });
  const [group, setGroup] = useState<MegaId | null>(null);
  // Sliding indicators inside the nav pill: the soft jade "current page" pill and a lighter hover pill.
  const [activeBox, setActiveBox] = useState<Box | null>(null);
  const [hoverBox, setHoverBox] = useState<Box | null>(null);

  const mega = megaState.path === pathname ? megaState.id : null;
  const open = drawerState.open && drawerState.path === pathname;
  const [backdropLight, setBackdropLight] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Partial<Record<MegaId, HTMLButtonElement | null>>>({});
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const backRef = useRef<HTMLButtonElement>(null);
  const rowRefs = useRef<Partial<Record<MegaId, HTMLButtonElement | null>>>({});
  const hoverOpened = useRef(false);
  const firstRender = useRef(true);

  const setMega = useCallback((id: MegaId | null) => setMegaState({ id, path: pathname }), [pathname]);
  const setOpen = useCallback(
    (v: boolean) => {
      // Each opening starts from a clean, collapsed menu.
      if (v) {
        setGroup(null);
      }
      setDrawerState({ open: v, path: pathname });
    },
    [pathname],
  );
  const closeMega = useCallback(() => setMega(null), [setMega]);
  const closeAll = useCallback(() => {
    setMega(null);
    setOpen(false);
  }, [setMega, setOpen]);

  const cancelClose = () => clearTimeout(closeTimer.current);
  const cancelOpen = () => clearTimeout(openTimer.current);
  const closeSoon = () => {
    cancelClose();
    cancelOpen();
    closeTimer.current = setTimeout(() => {
      hoverOpened.current = false;
      setMega(null);
    }, CLOSE_DELAY);
  };
  useEffect(
    () => () => {
      clearTimeout(closeTimer.current);
      clearTimeout(openTimer.current);
    },
    [],
  );

  /** Horizontal centre of a mega trigger, for the panel's pointer notch. */
  const anchorOf = useCallback((id: MegaId) => {
    const r = itemRefs.current[NAV_LINKS.findIndex((n) => n.mega === id)]?.getBoundingClientRect();
    return r ? r.left + r.width / 2 : null;
  }, []);

  // Mobile sub-menus: keep the last one rendered while it slides out; move focus to Back, and back to its row.
  const [subView, setSubView] = useState<MegaId | null>(null);
  if (group && group !== subView) setSubView(group);
  const lastGroup = useRef<MegaId | null>(null);
  useEffect(() => {
    const prev = lastGroup.current;
    lastGroup.current = group;
    if (!open) return;
    const raf = requestAnimationFrame(() => (group ? backRef.current : prev ? rowRefs.current[prev] : null)?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(raf);
  }, [group, open]);

  const boxOf = (i: number): Box | null => {
    const li = itemRefs.current[i];
    return li ? { left: li.offsetLeft, width: li.offsetWidth } : null;
  };

  // Measure the current-page indicator after layout, on route change and whenever the nav resizes (fonts, viewport).
  const activeIndex = NAV_LINKS.findIndex((item) => isActive(item, pathname));
  useIsoLayoutEffect(() => {
    const list = navListRef.current;
    const measure = () => setActiveBox(activeIndex >= 0 ? boxOf(activeIndex) : null);
    measure();
    if (!list) return;
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [activeIndex]);

  // Scroll: floating compact bar once the page has moved, reading progress, and hide-on-scroll-down.
  useEffect(() => {
    let last = window.scrollY;
    let dir = 0;
    let travel = 0;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current?.style.setProperty("transform", `scaleX(${max > 0 ? Math.min(1, Math.max(0, y / max)) : 0})`);
      const delta = y - last;
      last = y;
      if (y < 160) {
        travel = 0;
        setTucked(false);
      } else if (delta !== 0) {
        const d = Math.sign(delta);
        if (d !== dir) {
          dir = d;
          travel = 0;
        }
        travel += Math.abs(delta);
        if (dir > 0 && travel > 64) setTucked(true);
        else if (dir < 0 && travel > 18) setTucked(false);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Adaptive header: re-sample the backdrop on scroll, resize and after each navigation (page transitions included).
  useEffect(() => {
    let raf = 0;
    const sample = () => {
      raf = 0;
      const header = headerRef.current?.closest("header");
      if (!header) return;
      const v = backdropIsLight(header);
      if (v !== null) setBackdropLight(v);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(sample);
    };
    schedule();
    const timers = [setTimeout(schedule, 450), setTimeout(schedule, 1300)];
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  // Mega menu: Escape closes (focus returns to its trigger) and an outside press closes.
  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      triggerRefs.current[mega]?.focus();
      hoverOpened.current = false;
      setMega(null);
    };
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        hoverOpened.current = false;
        setMega(null);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [mega, setMega]);

  // Drawer open/close animation: a rounded curtain that drops from the header, then the rows rise in.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const items = panel.querySelectorAll("[data-menu-item]");
    const instant = prefersReducedMotion();
    const closed = "inset(0% 0% 100% 0% round 0 0 3rem 3rem)";
    const opened = "inset(0% 0% 0% 0% round 0 0 0 0)";
    const ctx = gsap.context(() => {
      if (open) {
        gsap.set(panel, { autoAlpha: 1 });
        gsap.fromTo(panel, { clipPath: closed }, { clipPath: opened, duration: instant ? 0 : 0.7, ease: "expo.inOut" });
        gsap.fromTo(items, { y: 22, opacity: 0, filter: "blur(4px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: instant ? 0 : 0.7, ease: "power3.out", stagger: instant ? 0 : 0.045, delay: instant ? 0 : 0.25 });
      } else {
        gsap.to(panel, { clipPath: closed, duration: instant ? 0 : 0.5, ease: "expo.inOut", onComplete: () => void gsap.set(panel, { autoAlpha: 0 }) });
      }
    }, panel);
    // Kill, don't revert: reverting would snap the panel shut before the closing tween starts.
    return () => ctx.kill();
  }, [open]);

  // Drawer: scroll lock, focus in, Escape, focus trap, focus restore.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prevHtml = html.style.overflow;
    const prevBody = document.body.style.overflow;
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    if (panel) focusables(panel)[0]?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      // Leave keys alone inside a dialog opened from the menu (Access Private Documents).
      const t = e.target as Node | null;
      if (panel && t && t !== document.body && t !== toggleRef.current && !panel.contains(t)) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const nodes = [toggleRef.current, ...focusables(panel)].filter((n): n is HTMLElement => !!n);
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  // Never leave the drawer or a mega menu open after growing/shrinking across the desktop breakpoint.
  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_NAV_QUERY);
    const onChange = () => {
      setDrawerState((s) => ({ ...s, open: false }));
      setMegaState((s) => ({ ...s, id: null }));
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const onTriggerClick = (id: MegaId) => {
    cancelClose();
    cancelOpen();
    if (mega === id && !hoverOpened.current) {
      setMega(null);
    } else {
      hoverOpened.current = false;
      setMega(id);
    }
  };

  const solid = scrolled || mega !== null;
  /** Light glass with dark text over light sections; the mega panels and the drawer are always dark. */
  const light = backdropLight && !mega && !open;
  /** Compact floating layout: the bar is shown and the row is padded so everything sits centred inside it. */
  const compact = solid || light;
  // Never tuck away while a menu is open or keyboard focus is inside the header.
  const hideBar = tucked && !mega && !open && !focusWithin;

  return (
    <>
      <a
        href="#main"
        className="on-dark font-brand-ui fixed left-4 top-4 z-[70] -translate-y-24 rounded-full bg-brand-white px-5 py-3 text-sm font-medium text-brand-obsidian focus:translate-y-0"
      >
        Skip to content
      </a>

      <header
        onFocus={(e) => setFocusWithin((e.target as HTMLElement).matches(":focus-visible"))}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocusWithin(false)}
        className={`fixed inset-x-0 top-0 z-50 transition-transform motion-reduce:transition-none ${hideBar ? "-translate-y-[120%] duration-300 ease-in" : "translate-y-0 duration-500 ease-out-expo"}`}
      >
        <div
          ref={headerRef}
          onPointerLeave={(e) => e.pointerType === "mouse" && closeSoon()}
          onPointerEnter={(e) => e.pointerType === "mouse" && cancelClose()}
          className={`${light ? "" : "on-dark"} relative mx-auto max-w-[86rem] px-4 transition-[padding] duration-500 ease-out-expo sm:px-8 lg:px-8 xl:px-12 ${compact ? "pt-2" : "pt-0"}`}
        >
          {/* Floating glass bar once scrolled (its own layer: a backdrop-filter on an ancestor would trap the panels), with
              a reading-progress hairline along its lower edge. */}
          <div
            aria-hidden
            className={`pointer-events-none absolute bottom-0 overflow-hidden ring-1 ring-inset transition-[left,right,top,border-radius,opacity,box-shadow,background-color] duration-700 ease-out-expo motion-reduce:transition-none ${
              compact ? "inset-x-1.5 top-2 rounded-[1.375rem] sm:inset-x-4 lg:inset-x-3 xl:inset-x-7" : "inset-x-0 top-0 rounded-[2rem]"
            } ${
              light
                ? "opacity-100 shadow-[0_18px_40px_-28px_rgba(16,16,16,0.45)] ring-black/[0.07] backdrop-blur-xl backdrop-saturate-150"
                : solid && !open
                  ? "opacity-100 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] ring-white/[0.08] backdrop-blur-xl backdrop-saturate-150"
                  : "opacity-0 ring-transparent"
            }`}
            style={{ backgroundColor: light ? "rgba(248, 248, 248, 0.82)" : "rgba(20, 24, 23, 0.84)" }}
          >
            <span className={`absolute inset-x-6 bottom-0 h-px transition-colors duration-500 ${light ? "bg-black/[0.06]" : "bg-white/[0.06]"}`}>
              <span ref={progressRef} className="block h-full origin-left bg-brand-jade/80" style={{ transform: "scaleX(0)" }} />
            </span>
          </div>
          <div className={`relative grid grid-cols-[1fr_auto] items-center gap-4 transition-[height,padding] duration-500 ease-out-expo lg:grid-cols-[1fr_auto_1fr] ${compact ? "h-16 px-2 lg:px-1" : "h-[4.5rem] lg:h-20"}`}>
            <div className="flex items-center justify-self-start" onPointerEnter={(e) => e.pointerType === "mouse" && closeSoon()}>
              <BrandWordmark tone={light ? "light" : "dark"} className={`origin-left transition-transform duration-500 ease-out-expo ${compact ? "scale-[0.88]" : "scale-100"}`} />
            </div>

            <nav aria-label="Primary" className="hidden lg:block">
              <ul
                ref={navListRef}
                onPointerLeave={() => {
                  setHoverBox(null);
                  cancelOpen();
                }}
                className={`relative flex items-center rounded-full p-1 ring-1 ring-inset transition-[background-color,box-shadow] duration-500 ease-out-expo ${
                  light
                    ? "bg-black/[0.035] ring-black/[0.06]"
                    : solid && !open
                    ? "bg-white/[0.03] ring-white/[0.06]"
                    : "bg-brand-emerald/60 ring-white/[0.09] shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl backdrop-saturate-150"
                }`}
              >
                {/* Hover pill. */}
                <li
                  aria-hidden
                  className={`pointer-events-none absolute inset-y-1 rounded-full ${light ? "bg-black/[0.05]" : "bg-white/[0.07]"} transition-[left,width,opacity,background-color] duration-400 ease-out-expo motion-reduce:transition-none ${hoverBox ? "opacity-100" : "opacity-0"}`}
                  style={hoverBox ? { left: hoverBox.left, width: hoverBox.width } : undefined}
                />
                {/* Current-page pill. */}
                <li
                  aria-hidden
                  className={`pointer-events-none absolute inset-y-1 rounded-full bg-brand-jade/[0.16] ring-1 ring-inset ring-brand-jade/35 transition-[left,width,opacity] duration-600 ease-out-expo motion-reduce:transition-none ${activeBox ? "opacity-100" : "opacity-0"}`}
                  style={activeBox ? { left: activeBox.left, width: activeBox.width } : undefined}
                >
                  <span className="absolute bottom-[3px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-brand-jade" />
                </li>

                {NAV_LINKS.map((item, i) => {
                  const active = isActive(item, pathname);
                  const isOpen = !!item.mega && mega === item.mega;
                  const label = `font-brand-ui relative inline-flex h-10 items-center text-[0.875rem] tracking-[-0.01em] transition-colors duration-300 ${
                    light ? (active ? "text-brand-obsidian" : "text-[#46514f] hover:text-brand-obsidian") : active || isOpen ? "text-brand-white" : "text-[#d3dad8] hover:text-brand-white"
                  }`;
                  const onEnter = (e: React.PointerEvent) => {
                    if (e.pointerType !== "mouse") return;
                    setHoverBox(boxOf(i));
                    if (!item.mega) return closeSoon();
                    cancelClose();
                    cancelOpen();
                    const id = item.mega;
                    // Already browsing the menus: switch at once. Otherwise wait for the pointer to settle.
                    if (mega) {
                      if (!isOpen) hoverOpened.current = true;
                      setMega(id);
                    } else {
                      openTimer.current = setTimeout(() => {
                        hoverOpened.current = true;
                        setMega(id);
                      }, OPEN_DELAY);
                    }
                  };
                  return (
                    <li
                      key={item.label}
                      ref={(n) => {
                        itemRefs.current[i] = n;
                      }}
                      onPointerEnter={onEnter}
                      className="relative flex items-center"
                    >
                      <Link href={item.href!} aria-current={active ? "page" : undefined} className={`${label} rounded-full ${item.mega ? "pl-3.5 pr-1 xl:pl-4" : "px-3.5 xl:px-4"}`}>
                        {item.label}
                      </Link>
                      {item.mega ? (
                        <button
                          type="button"
                          ref={(n) => {
                            triggerRefs.current[item.mega!] = n;
                          }}
                          aria-expanded={isOpen}
                          aria-controls="mega-panel"
                          aria-label={`${item.label} menu`}
                          onClick={() => onTriggerClick(item.mega!)}
                          className={`mr-1.5 grid size-6 place-items-center rounded-full transition-[background-color,color] duration-300 xl:mr-2 ${
                            isOpen ? "bg-brand-jade/25 text-brand-white" : light ? "text-[#46514f] hover:bg-black/[0.06] hover:text-brand-obsidian" : "text-brand-silver hover:bg-white/10 hover:text-brand-white"
                          }`}
                        >
                          <ChevronDown aria-hidden strokeWidth={1.75} className={`size-3.5 transition-transform duration-500 ease-out-expo ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center justify-self-end gap-2">
              <div className="hidden sm:block" onPointerEnter={(e) => e.pointerType === "mouse" && closeSoon()}>
                <PillButton href={NAV_CTA.href!} size="sm" variant={light ? "dark" : "white"} current={pathname === NAV_CTA.href}>
                  {CTA_LABEL}
                </PillButton>
              </div>

              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                className="group/menu relative grid size-11 place-items-center rounded-full bg-brand-emerald/70 ring-1 ring-inset ring-white/10 backdrop-blur-xl transition-colors duration-300 hover:bg-brand-petrol lg:hidden"
              >
                <span aria-hidden className="relative block h-3 w-[1.125rem]">
                  <span className={`absolute left-0 h-px w-full bg-brand-white transition-[top,transform] duration-500 ease-out-expo motion-reduce:transition-none ${open ? "top-1/2 rotate-45" : "top-0"}`} />
                  <span className={`absolute right-0 h-px bg-brand-white transition-[top,transform,width] duration-500 ease-out-expo motion-reduce:transition-none ${open ? "top-1/2 w-full -rotate-45" : "top-full w-2/3"}`} />
                </span>
              </button>
            </div>
          </div>

          {/* Mega panels sit at header level so they span the full header width. */}
          <div className="hidden lg:block">
            <MegaPanel mega={mega} onNavigate={closeMega} anchor={anchorOf} />
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        inert={!open}
        style={{ visibility: "hidden", clipPath: "inset(0% 0% 100% 0% round 0 0 3rem 3rem)" }}
        className="on-dark fixed inset-0 z-40 h-dvh overflow-y-auto overscroll-contain bg-brand-obsidian text-brand-white lg:hidden"
      >
        <div aria-hidden className="pointer-events-none fixed -right-1/3 -top-1/4 aspect-square w-[110%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.75),transparent)] blur-2xl" />
        <div aria-hidden className="pointer-events-none fixed -bottom-1/4 -left-1/3 aspect-square w-[90%] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.16),transparent)] blur-2xl" />
        <div className="relative mx-auto flex min-h-full max-w-[40rem] flex-col px-5 pt-[6.25rem] sm:px-8">
          <nav aria-label="Mobile" className="relative flex-1">
            {/* Level 1: the main list. Investments and Services slide over to a simple sub-menu. */}
            <div
              inert={!!group}
              className={`transition-[opacity,transform] duration-500 ease-out-expo motion-reduce:transition-none ${group ? "pointer-events-none absolute inset-x-0 top-0 -translate-x-10 opacity-0" : "relative translate-x-0 opacity-100"}`}
            >
              <ul className="space-y-1.5">
                {NAV_ITEMS.map((item, i) => {
                  const num = (
                    <span aria-hidden className="w-7 shrink-0 font-brand-ui text-xs tabular-nums text-brand-jade">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  );
                  const current = isActive(item, pathname);
                  const row = `flex min-h-[3.75rem] w-full items-center gap-4 rounded-2xl px-4 text-left font-brand-ui text-[1.625rem] leading-none tracking-[-0.035em] transition-colors sm:text-[1.875rem] ${
                    current ? "bg-brand-emerald/60 ring-1 ring-inset ring-brand-jade/30" : "hover:bg-white/[0.04]"
                  }`;
                  if (!item.mega) {
                    return (
                      <li key={item.label} data-menu-item>
                        <Link href={item.href!} onClick={closeAll} aria-current={current ? "page" : undefined} className={row}>
                          {num}
                          {item.label}
                        </Link>
                      </li>
                    );
                  }
                  const id = item.mega;
                  return (
                    <li key={item.label} data-menu-item>
                      <button
                        type="button"
                        ref={(n) => {
                          rowRefs.current[id] = n;
                        }}
                        aria-controls="m-sub"
                        aria-expanded={group === id}
                        onClick={() => setGroup(id)}
                        className={row}
                      >
                        {num}
                        <span className="flex-1">{item.label}</span>
                        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full ring-1 ring-inset ring-white/15">
                          <ChevronRight strokeWidth={1.5} className="size-4" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Level 2: the selected sub-menu, grouped by category, with Back. */}
            <div
              id="m-sub"
              inert={!group}
              className={`transition-[opacity,transform] duration-500 ease-out-expo motion-reduce:transition-none ${group ? "relative translate-x-0 opacity-100" : "pointer-events-none absolute inset-x-0 top-0 translate-x-10 opacity-0"}`}
            >
              {subView ? (
                <>
                  <button ref={backRef} type="button" onClick={() => setGroup(null)} className="group/b -ml-1 flex min-h-12 items-center gap-3 font-brand-ui text-[0.9375rem] text-brand-white/70 transition-colors hover:text-brand-white">
                    <span aria-hidden className="grid size-10 place-items-center rounded-full ring-1 ring-inset ring-white/15 transition-colors group-hover/b:bg-white/[0.06]">
                      <ArrowLeft strokeWidth={1.5} className="size-4" />
                    </span>
                    Back
                  </button>
                  <p className="mt-4 font-brand-ui text-[2rem] leading-none tracking-[-0.035em]">{NAV_ITEMS.find((n) => n.mega === subView)?.label}</p>

                  <div className="mt-6 space-y-6">
                    {(subView === "investments"
                      ? SECTOR_GROUPS.map((g) => ({ id: g.id, title: g.filterLabel, href: categoryHref(g.id), links: sectorsOf(g.id).map((s) => ({ href: sectorLink(s.slug), label: s.title, image: s.image })) }))
                      : SERVICE_GROUPS.map((g) => ({ id: g.id, title: g.title, href: undefined, links: g.services.map((s) => ({ href: serviceDeepLink(s.slug), label: s.title, image: undefined })) }))
                    ).map((g, gi) => (
                      <section key={g.id} aria-labelledby={`m-grp-${g.id}`} className="step-rise" style={{ "--rise-delay": `${0.04 + gi * 0.05}s` } as React.CSSProperties}>
                        <h3 id={`m-grp-${g.id}`} className="flex items-baseline gap-2.5 px-1 font-brand-ui text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-brand-white/50">
                          <span aria-hidden className="tabular-nums text-brand-jade">{String(gi + 1).padStart(2, "0")}</span>
                          {g.href ? (
                            <Link href={g.href} onClick={closeAll} className="hover:text-brand-white">
                              {g.title}
                            </Link>
                          ) : (
                            g.title
                          )}
                        </h3>
                        {subView === "investments" ? (
                          // Sectors as swipeable photo cards (NAV-04).
                          <ul className="-mx-5 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden">
                            {g.links.map((l) => (
                              <li key={l.href} className="w-[13.5rem] shrink-0 snap-start">
                                <Link href={l.href} onClick={closeAll} className="group/card relative block aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-inset ring-white/10">
                                  {l.image ? (
                                    <Image src={l.image.src} alt="" fill sizes="216px" quality={70} className="object-cover transition-transform duration-700 ease-out-expo group-hover/card:scale-105" style={{ objectPosition: l.image.position }} />
                                  ) : null}
                                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-obsidian via-brand-obsidian/40 to-transparent" />
                                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 font-brand-ui text-[1rem] leading-snug text-brand-white">
                                    {l.label}
                                    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-inset ring-white/20 backdrop-blur-md">
                                      <ArrowRight strokeWidth={1.6} className="size-3.5" />
                                    </span>
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : (
                        <ul className="mt-2 border-t border-white/10">
                          {g.links.map((l) => (
                            <li key={l.href} className="border-b border-white/[0.06]">
                              <Link href={l.href} onClick={closeAll} className="flex min-h-12 items-center justify-between gap-3 px-1 font-brand-ui text-[1rem] leading-snug text-[#e3e8e6] transition-colors hover:text-brand-white">
                                {l.label}
                                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4 shrink-0 text-brand-white/35" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                        )}
                      </section>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-col gap-1">
                    <PillButton href={subView === "investments" ? "/investments" : "/services"} variant="white" onClick={closeAll}>
                      {subView === "investments" ? "Explore All Investments" : "Explore All Services"}
                    </PillButton>
                    <Link href={subView === "investments" ? "/investor-challenge" : "/service-navigator"} onClick={closeAll} className="flex min-h-12 items-center gap-2 font-brand-ui text-[0.9375rem] text-brand-white/70 hover:text-brand-white">
                      {subView === "investments" ? "Take the Investor Challenge" : "Try the Service Navigator"}
                      <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
                    </Link>
                  </div>
                </>
              ) : null}
            </div>
          </nav>

          {/* Thumb zone (NAV-04): private documents, contact and email always within reach at the bottom. */}
          <div data-menu-item className="sticky bottom-0 -mx-5 mt-10 border-t border-white/10 bg-brand-obsidian/85 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 backdrop-blur-xl sm:-mx-8 sm:px-8">
            <PrivateDocumentsButton variant="jade" className="w-full justify-between" />
            <div className="mt-3 flex items-center gap-3">
              <PillButton href={NAV_CTA.href!} variant="white" onClick={closeAll} className="flex-1 justify-between">
                {CTA_LABEL}
              </PillButton>
              {BRAND.contact.email ? (
                <a href={`mailto:${BRAND.contact.email}`} aria-label={`Email ${BRAND.contact.email}`} className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-emerald/70 ring-1 ring-inset ring-white/10 transition-colors hover:bg-brand-petrol">
                  <Mail aria-hidden strokeWidth={1.6} className="size-[1.125rem]" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
