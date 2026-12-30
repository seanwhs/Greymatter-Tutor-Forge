import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The hero is the artefact itself: a class register that fills up, loses a
 * learner, and promotes someone off the waitlist. Everything on this page
 * downstream of it is explanation of what this little grid just showed.
 */

const CAP = 10;
const FLOOR = 6;

type Seat = { name: string; state: "in" | "out" | "new" };

const ROSTER: Seat[] = [
  { name: "Wei Lin", state: "in" },
  { name: "Aaron", state: "in" },
  { name: "Priya", state: "in" },
  { name: "Siti", state: "in" },
  { name: "Jia Hui", state: "in" },
  { name: "Dhana", state: "in" },
  { name: "Nathan", state: "new" },
];

const WAITLIST = ["Ayesha", "Zi Xin"];
const PROMOTED = "Rania";

/** Beat list for the loop. `tick` marks Priya absent, seat opens, Ayesha moves up. */
const BEATS = [
  { seats: 2, line: "Creating class · cap 10, floor 6" },
  { seats: 4, line: "Learners added from your WhatsApp group" },
  { seats: 5, line: "5 confirmed · 1 short of floor" },
  { seats: 6, line: "Floor reached · class runs" },
  { seats: 7, line: "Waitlist starts" },
  { seats: 7, line: "Priya absent on Saturday", tick: true },
  { seats: 8, line: "Seat freed · Ayesha promoted from waitlist", promote: true },
  { seats: 8, line: "Everyone gets the schedule update" },
];

const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
};

export function RegisterDemo() {
  const reduced = usePrefersReducedMotion();
  const [beat, setBeat] = useState(reduced ? BEATS.length - 1 : 0);
  const [onScreen, setOnScreen] = useState(true);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pauses when scrolled out of view, and never runs at all under reduced motion.
  useEffect(() => {
    if (reduced || !onScreen) return;
    const id = setInterval(() => setBeat((b) => (b + 1) % BEATS.length), 2100);
    return () => clearInterval(id);
  }, [reduced, onScreen]);

  const b = BEATS[beat];
  const shown = ROSTER.slice(0, b.seats);
  const hasGap = beat >= 5;
  const promoted = beat >= 6;
  const absent = beat === 5 || beat === 6;
  const waiting = WAITLIST.slice(0, promoted ? 1 : 2);
  const confirmedCount = shown.length + (absent ? -1 : 0) + (promoted ? 1 : 0);
  const free = CAP - confirmedCount;

  return (
    <div
      ref={wrapRef}
      className="lp-card lp-ruled relative overflow-hidden !p-0"
      aria-label="Example: a class register filling up and promoting from the waitlist"
      role="img"
    >
      {/* left margin rule, like a register page */}
      <span aria-hidden className="absolute inset-y-0 left-8 w-px bg-brand-500/25" />

      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 pl-12 dark:border-slate-800">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Sat 10:00 · Sec 2 Algebra
          </p>
          <p className="font-display text-lg font-bold leading-tight">Wei Lin&rsquo;s class</p>
        </div>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums transition-colors duration-500",
            confirmedCount >= FLOOR
              ? "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200"
              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
          )}
        >
          {confirmedCount >= FLOOR ? "runs" : `${FLOOR - confirmedCount} to open`}
        </span>
      </div>

      <div className="px-5 py-5 pl-12">
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: CAP }).map((_, i) => {
            const seat = shown[i];
            const isAbsentSeat = seat?.name === "Priya" && absent;
            const isPromoted = promoted && i === shown.length - 1 && seat?.name === "Nathan";
            return (
              <div
                key={i}
                className={cn(
                  "lp-seat",
                  seat && !isAbsentSeat && "lp-seat-filled",
                  seat && isAbsentSeat && "lp-seat-open line-through opacity-70",
                  !seat && "lp-seat-open",
                  isPromoted && "lp-seat-promoted"
                )}
                style={{ transitionDelay: `${i * 30}ms` }}
              >
                <span aria-hidden className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="truncate">
                  {isAbsentSeat ? "absent" : promoted && i === shown.length - 1 ? PROMOTED : seat?.name ?? "—"}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-dashed border-slate-200 pt-4 font-mono text-[11px] tabular-nums text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>{confirmedCount} confirmed</span>
          <span>{free} seats free</span>
          <span className="text-brand-700 dark:text-brand-300">{waiting.length} waitlisted</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {waiting.map((w, i) => (
            <span
              key={w}
              className={cn(
                "rounded-full border border-amber-300/70 bg-amber-50 px-2.5 py-0.5 text-xs text-amber-900 transition-all duration-500 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-100",
                promoted && i === 0 && "opacity-40 line-through"
              )}
            >
              {w}
            </span>
          ))}
        </div>

        <p className="mt-4 min-h-[1.5rem] font-mono text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
          {b.line}
        </p>
      </div>

      <div
        className={cn(
          "border-t border-slate-200 bg-slate-50 px-5 py-3 pl-12 text-xs transition-colors duration-500 dark:border-slate-800 dark:bg-slate-950/60",
          promoted && "bg-brand-50 dark:bg-brand-950/60"
        )}
      >
        {promoted ? (
          <span className="font-medium text-brand-800 dark:text-brand-200">
            {PROMOTED} now has a seat · roster exported to CSV
          </span>
        ) : (
          <span className="text-slate-500 dark:text-slate-400">
            Floor {FLOOR} · Cap {CAP} — the two numbers that decide if a class runs
          </span>
        )}
      </div>
    </div>
  );
}
