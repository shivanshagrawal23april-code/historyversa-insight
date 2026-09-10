import { useEffect, useRef, useState } from "react";

export type SakuraEditorialKeyword = {
  label: string;
};

export type SakuraEditorialTone = "archive" | "imperial" | "sandstone" | "midnight";

export type SakuraEditorialPosterProps = {
  title?: string;
  keywords?: SakuraEditorialKeyword[];
  headline?: string;
  body?: string;
  subheadline?: string;
  footerLeft?: string;
  footerCenter?: string;
  footerRight?: string;
  socialHandle?: string;
  sceneSrc?: string;
  sceneAlt?: string;
  foregroundSrc?: string | null;
  foregroundAlt?: string;
  height?: string;
  forceProgress?: number;
  preview?: boolean;
  tone?: SakuraEditorialTone;
  className?: string;
};

const FONT_LINK_ID = "historyverse-editorial-poster-fonts";
const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Jost:wght@300;400;500;600&family=Saira+Extra+Condensed:wght@700;800&display=swap";

export const SAKURA_EDITORIAL_DEFAULT_KEYWORDS: SakuraEditorialKeyword[] = [
  { label: "Archive" },
  { label: "Memory" },
  { label: "Legacy" },
];

const DEFAULT_BODY =
  "A visual entry from the HistoryVerse archive, designed to reveal the subject as a museum story rather than a repeated card.";

const FRAME_PAD_CLASS = "p-[clamp(0.85rem,3vmin,2rem)]";

const TONES: Record<
  SakuraEditorialTone,
  {
    frame: string;
    card: string;
    copyFrom: string;
    copyVia: string;
    copyText: string;
    titleText: string;
    titleShadow: string;
    imageOverlay: string;
  }
> = {
  archive: {
    frame: "#e8dfcf",
    card: "#f2eadc",
    copyFrom: "rgba(37, 28, 20, .97)",
    copyVia: "rgba(96, 67, 42, .82)",
    copyText: "#f7ead5",
    titleText: "#fff6e6",
    titleShadow: "0 4px 30px rgba(20, 10, 4, .45)",
    imageOverlay: "linear-gradient(to bottom, rgba(17,10,5,.04), rgba(17,10,5,.02) 54%, rgba(18,12,8,.48))",
  },
  imperial: {
    frame: "#170d0d",
    card: "#20110f",
    copyFrom: "rgba(48, 10, 13, .98)",
    copyVia: "rgba(111, 54, 25, .88)",
    copyText: "#f4dfbc",
    titleText: "#fff0cd",
    titleShadow: "0 5px 34px rgba(36, 0, 0, .6)",
    imageOverlay: "linear-gradient(to bottom, rgba(58,10,8,.03), rgba(46,5,8,.08) 58%, rgba(34,8,8,.58))",
  },
  sandstone: {
    frame: "#c9ad82",
    card: "#dfc8a3",
    copyFrom: "rgba(66, 43, 24, .97)",
    copyVia: "rgba(126, 86, 47, .83)",
    copyText: "#fff0d2",
    titleText: "#fff4dc",
    titleShadow: "0 4px 28px rgba(38, 21, 7, .52)",
    imageOverlay: "linear-gradient(to bottom, rgba(82,48,19,.03), rgba(68,36,12,.04) 55%, rgba(55,33,18,.5))",
  },
  midnight: {
    frame: "#0e1117",
    card: "#151a21",
    copyFrom: "rgba(7, 11, 17, .98)",
    copyVia: "rgba(40, 48, 59, .86)",
    copyText: "#eee8dc",
    titleText: "#faf5e9",
    titleShadow: "0 4px 32px rgba(0, 0, 0, .62)",
    imageOverlay: "linear-gradient(to bottom, rgba(1,4,8,.06), rgba(1,4,8,.02) 52%, rgba(3,7,12,.62))",
  },
};

function cn(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function getScrollParent(el: HTMLElement): HTMLElement | Window {
  let node: HTMLElement | null = el.parentElement;
  while (node) {
    const style = window.getComputedStyle(node);
    const oy = style.overflowY;
    const canScroll =
      (oy === "auto" || oy === "scroll" || oy === "overlay") &&
      node.scrollHeight > node.clientHeight + 1;
    if (canScroll) {
      if (node === document.documentElement || node === document.body) return window;
      return node;
    }
    node = node.parentElement;
  }
  return window;
}

function readScrollProgress(track: HTMLElement, scrollRoot: HTMLElement | Window): number {
  const useWindowScroll =
    !(scrollRoot instanceof HTMLElement) ||
    (typeof document !== "undefined" &&
      (scrollRoot === document.documentElement || scrollRoot === document.body));

  if (useWindowScroll) {
    const rect = track.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const scrollable = track.offsetHeight - vh;
    if (scrollable <= 0) return 1;
    return clamp01(-rect.top / scrollable);
  }

  const rootRect = scrollRoot.getBoundingClientRect();
  const trackRect = track.getBoundingClientRect();
  const scrollable = track.offsetHeight - scrollRoot.clientHeight;
  if (scrollable <= 0) return 1;
  return clamp01((rootRect.top - trackRect.top) / scrollable);
}

type TitleChar = {
  key: string;
  char: string;
  index: number;
  fromCenter: number;
};

function splitTitleChars(title: string): TitleChar[] {
  const chars = Array.from(title);
  const mid = Math.max(chars.length - 1, 1) / 2;
  return chars.map((char, index) => ({
    key: `${index}-${char === " " ? "sp" : char}`,
    char: char === " " ? "\u00A0" : char,
    index,
    fromCenter: mid <= 0 ? 0 : Math.abs(index - mid) / mid,
  }));
}

function charReveal(progress: number, fromCenter: number): number {
  const start = fromCenter * 0.55;
  const end = Math.min(1, start + 0.38);
  return clamp01((progress - start) / Math.max(0.001, end - start));
}

function useEditorialFonts() {
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (document.getElementById(FONT_LINK_ID)) return;
    const link = document.createElement("link");
    link.id = FONT_LINK_ID;
    link.rel = "stylesheet";
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }, []);
}

function SakuraFitTitle({
  title,
  revealProgress,
  color,
  textShadow,
}: {
  title: string;
  revealProgress: number;
  color: string;
  textShadow: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const [fontPx, setFontPx] = useState<number | null>(null);
  const chars = splitTitleChars(title);
  const titleProgress = clamp01(revealProgress / 0.4);

  useEffect(() => {
    const wrap = wrapRef.current;
    const probe = probeRef.current;
    if (!wrap || !probe) return;

    const PROBE = 100;
    let cancelled = false;
    const fit = () => {
      if (cancelled) return;
      const next = (wrap.clientWidth / Math.max(1, probe.scrollWidth)) * PROBE;
      if (!Number.isFinite(next) || next <= 0) return;
      setFontPx(Math.min(next, 210));
    };

    const ro = new ResizeObserver(fit);
    ro.observe(wrap);

    const fonts = document.fonts;
    const onFonts = () => void fonts?.ready.then(fit);
    fonts?.addEventListener?.("loadingdone", onFonts);
    void (async () => {
      try {
        await fonts?.load?.('800 100px "Saira Extra Condensed"');
      } catch {
        // Browser fallback metrics are acceptable.
      }
      await fonts?.ready;
      fit();
    })();
    fit();

    return () => {
      cancelled = true;
      ro.disconnect();
      fonts?.removeEventListener?.("loadingdone", onFonts);
    };
  }, [title]);

  const titleStyle = {
    fontFamily: '"Saira Extra Condensed", "Arial Narrow", sans-serif',
    fontWeight: 800,
    letterSpacing: "0.015em",
    WebkitFontSmoothing: "antialiased" as const,
    MozOsxFontSmoothing: "grayscale" as const,
    textRendering: "geometricPrecision" as const,
  };

  return (
    <div ref={wrapRef} className="absolute inset-x-[4%] top-[4%] z-20 overflow-visible">
      <span
        ref={probeRef}
        aria-hidden
        className="pointer-events-none invisible absolute whitespace-nowrap uppercase leading-none"
        style={{ ...titleStyle, fontSize: 100 }}
      >
        {title}
      </span>
      <h1
        className="m-0 overflow-visible whitespace-nowrap text-left uppercase leading-none"
        style={{
          ...titleStyle,
          color,
          textShadow,
          fontSize: fontPx != null ? `${fontPx}px` : "min(29cqw, 42cqh)",
        }}
      >
        {chars.map((item) => {
          const t = charReveal(titleProgress, item.fromCenter);
          const y = (1 - t) * (18 + item.fromCenter * 24);
          const side = item.index < chars.length / 2 ? 1 : -1;
          const x =
            (1 - t) * (item.fromCenter > 0.01 ? item.fromCenter * 16 * side : 0);
          return (
            <span
              key={item.key}
              aria-hidden
              className="inline-block will-change-transform"
              style={{ opacity: t, transform: `translate3d(${x}px, ${y}px, 0)` }}
            >
              {item.char}
            </span>
          );
        })}
        <span className="sr-only">{title}</span>
      </h1>
    </div>
  );
}

function SakuraHeroVisual({
  title,
  sceneSrc,
  sceneAlt,
  foregroundSrc,
  foregroundAlt,
  revealProgress,
  tone,
}: {
  title: string;
  sceneSrc?: string;
  sceneAlt: string;
  foregroundSrc: string | null;
  foregroundAlt: string;
  revealProgress: number;
  tone: SakuraEditorialTone;
}) {
  const palette = TONES[tone];
  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute inset-0 z-0" style={{ backgroundColor: palette.card }}>
        {sceneSrc ? (
          <img
            src={sceneSrc}
            alt={sceneAlt}
            className="absolute inset-0 h-full w-full scale-[1.035] object-cover object-center"
            draggable={false}
          />
        ) : null}
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: palette.imageOverlay }} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.13] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      <SakuraFitTitle
        title={title}
        revealProgress={revealProgress}
        color={palette.titleText}
        textShadow={palette.titleShadow}
      />

      {foregroundSrc ? (
        <img
          src={foregroundSrc}
          alt={foregroundAlt}
          className="pointer-events-none absolute bottom-0 left-1/2 z-30 h-auto w-[min(92%,78cqh)] -translate-x-[40%] object-contain object-bottom drop-shadow-[0_10px_28px_rgba(20,10,5,0.35)]"
          draggable={false}
        />
      ) : null}
    </div>
  );
}

function SakuraEditorialCopy({
  keywordItems,
  headline,
  body,
  subheadline,
  footerLeft,
  footerCenter,
  footerRight,
  socialHandle,
  tone,
}: {
  keywordItems: SakuraEditorialKeyword[];
  headline: string;
  body: string;
  subheadline: string;
  footerLeft: string;
  footerCenter: string;
  footerRight: string;
  socialHandle?: string;
  tone: SakuraEditorialTone;
}) {
  const palette = TONES[tone];
  return (
    <div
      className="relative flex min-h-[38%] flex-col border-0 bg-transparent p-[clamp(1.1rem,4.5cqw,2.25rem)]"
      style={{ color: palette.copyText }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(to top, ${palette.copyFrom}, ${palette.copyVia}, transparent)`,
        }}
      />
      <div className="relative z-10 flex items-start justify-between gap-3 text-[clamp(9px,1.7cqw,11px)] font-light tracking-[0.16em] opacity-70">
        {keywordItems.map((item) => <span key={item.label}>{item.label}</span>)}
      </div>

      <h2
        className="relative z-10 mt-[clamp(0.7rem,2.2cqw,1.15rem)] text-[clamp(1.25rem,3.8cqw,1.85rem)] font-semibold leading-[1.18]"
        style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
      >
        {headline}
      </h2>

      <p className="relative z-10 mt-[clamp(0.5rem,1.6cqw,0.75rem)] max-w-[72%] text-[clamp(10px,1.7cqw,12px)] font-light leading-[1.55] opacity-85">
        {body}
      </p>

      <p
        className="relative z-10 mt-[clamp(0.65rem,2cqw,0.95rem)] text-[clamp(0.95rem,2.6cqw,1.2rem)] font-medium leading-[1.35]"
        style={{ fontFamily: '"Jost", ui-sans-serif, sans-serif' }}
      >
        {subheadline}
      </p>

      <div className="relative z-10 mt-auto flex items-end justify-between gap-3 pt-[clamp(0.7rem,2.4cqw,1.1rem)] text-[clamp(9px,1.6cqw,11px)] font-light tracking-[0.08em] opacity-75">
        <span>{footerLeft}</span>
        <span>{footerCenter}</span>
        <span>{footerRight}</span>
      </div>

      {socialHandle ? (
        <span className="absolute bottom-[clamp(0.35rem,1.2cqw,0.65rem)] right-[clamp(0.75rem,4.5cqw,2.25rem)] z-10 text-[clamp(9px,2cqw,11px)] font-light tracking-[0.04em] opacity-40">
          {socialHandle}
        </span>
      ) : null}
    </div>
  );
}

export function SakuraEditorialPoster({
  title = "HISTORY",
  keywords = SAKURA_EDITORIAL_DEFAULT_KEYWORDS,
  headline = "An archive in motion.",
  body = DEFAULT_BODY,
  subheadline = "Look closer. The detail is the story.",
  footerLeft = "HistoryVerse",
  footerCenter = "Visual archive",
  footerRight = "On view",
  socialHandle,
  sceneSrc,
  sceneAlt = "Historical archive scene",
  foregroundSrc = null,
  foregroundAlt = "Historical foreground detail",
  height = "185vh",
  forceProgress,
  preview = false,
  tone = "archive",
  className,
}: SakuraEditorialPosterProps) {
  useEditorialFonts();

  const trackRef = useRef<HTMLElement>(null);
  const keywordItems = keywords.filter((item) => item.label.trim().length > 0);

  const locked = forceProgress != null && Number.isFinite(forceProgress);
  const [progress, setProgress] = useState(forceProgress != null ? clamp01(forceProgress) : 0);
  const [stickyPx, setStickyPx] = useState<number | null>(null);

  const fillViewport = locked || preview;
  const trackHeight = fillViewport ? "auto" : height;
  const useSticky = !locked && !preview;

  useEffect(() => {
    if (locked || preview) {
      setProgress(clamp01(forceProgress ?? 0));
      setStickyPx(null);
      return;
    }

    const track = trackRef.current;
    if (!track) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setProgress(1);
      return;
    }

    const scrollRoot = getScrollParent(track);
    let target = 0;
    let current = 0;
    let raf = 0;
    let running = true;

    const read = () => {
      const fromRoot = readScrollProgress(track, scrollRoot);
      if (scrollRoot === window) return fromRoot;
      const fromWindow = readScrollProgress(track, window);
      return Math.abs(fromWindow - fromRoot) > 0.02 ? fromWindow : fromRoot;
    };

    const loop = () => {
      if (!running) return;
      const delta = target - current;
      current += Math.abs(delta) > 0.35 ? delta * 0.22 : delta * 0.14;
      if (Math.abs(delta) < 0.0008) current = target;
      setProgress(current);
      raf = window.requestAnimationFrame(loop);
    };

    const onScroll = () => {
      target = read();
    };

    const onResize = () => {
      setStickyPx(scrollRoot === window ? window.innerHeight : (scrollRoot as HTMLElement).clientHeight);
      target = read();
    };

    const visibility = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        if (visible && !running) {
          running = true;
          target = read();
          raf = window.requestAnimationFrame(loop);
        } else if (!visible && running) {
          running = false;
          window.cancelAnimationFrame(raf);
        }
      },
      { root: scrollRoot === window ? null : (scrollRoot as HTMLElement), rootMargin: "30% 0px" },
    );

    onResize();
    target = read();
    current = target;
    setProgress(current);

    const opts: AddEventListenerOptions = { passive: true };
    scrollRoot.addEventListener("scroll", onScroll, opts);
    window.addEventListener("resize", onResize);
    visibility.observe(track);
    raf = window.requestAnimationFrame(loop);

    return () => {
      running = false;
      visibility.disconnect();
      scrollRoot.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.cancelAnimationFrame(raf);
    };
  }, [forceProgress, locked, preview]);

  const revealProgress = locked || preview ? clamp01(forceProgress ?? 0) : progress;
  const copyProgress = clamp01((revealProgress - 0.72) / 0.28);
  const copyOffset = `${(1 - copyProgress) * 100}%`;
  const panelHeight =
    useSticky && stickyPx != null ? stickyPx : fillViewport ? "100%" : ("100svh" as const);
  const palette = TONES[tone];

  return (
    <section
      ref={trackRef}
      className={cn("relative isolate w-full", fillViewport && "h-screen", className)}
      style={{
        height: useSticky ? trackHeight : undefined,
        backgroundColor: palette.frame,
        fontFamily: '"Jost", ui-sans-serif, sans-serif',
      }}
    >
      <div
        className={cn(
          "box-border w-full overflow-hidden",
          FRAME_PAD_CLASS,
          useSticky ? "sticky top-0" : "relative",
        )}
        style={{ height: panelHeight }}
      >
        <article
          className="@container relative flex h-full w-full min-h-0 flex-col overflow-hidden rounded-[1.15rem] shadow-[0_24px_80px_rgba(20,12,8,0.28)]"
          style={{ backgroundColor: palette.card }}
        >
          <div className="@container relative min-h-0 flex-1 overflow-hidden [container-type:size]">
            <SakuraHeroVisual
              title={title}
              sceneSrc={sceneSrc}
              sceneAlt={sceneAlt}
              foregroundSrc={foregroundSrc}
              foregroundAlt={foregroundAlt}
              revealProgress={revealProgress}
              tone={tone}
            />
          </div>

          <div
            className="absolute inset-x-0 bottom-0 z-30 will-change-transform"
            style={{ transform: `translate3d(0, ${copyOffset}, 0)` }}
          >
            <SakuraEditorialCopy
              keywordItems={keywordItems}
              headline={headline}
              body={body}
              subheadline={subheadline}
              footerLeft={footerLeft}
              footerCenter={footerCenter}
              footerRight={footerRight}
              socialHandle={socialHandle}
              tone={tone}
            />
          </div>
        </article>
      </div>
    </section>
  );
}

export default SakuraEditorialPoster;
