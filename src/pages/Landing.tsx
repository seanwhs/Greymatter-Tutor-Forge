import { SignInButton } from "@clerk/clerk-react";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";

const features = [
  {
    num: "01",
    title: "Fill the class",
    body: "Set a minimum to open and a seat cap. Extra learners join a waitlist and move up the moment a seat frees.",
  },
  {
    num: "02",
    title: "Run the lesson",
    body: "Mark attendance the second you log a session, then track every learner’s homework in one clean grid.",
  },
  {
    num: "03",
    title: "Keep parents close",
    body: "Share a private link to attendance & homework, and fire WhatsApp reminders without leaving the app.",
  },
];

export function Landing() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SignInButton mode="modal">
            <button type="button" className="btn btn-secondary btn-sm">
              Sign in
            </button>
          </SignInButton>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-brand-800 px-6 py-16 text-white sm:px-12 sm:py-20">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-brand-200">
              For independent tutors & small teams
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.1] sm:text-6xl">
              Run small classes that actually fill.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-brand-100">
              Seats, sessions, homework and parent updates — all in one calm
              place. No more scattered spreadsheets and WhatsApp chaos.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="btn btn-lg bg-white text-brand-800 hover:bg-brand-50"
                >
                  Start free
                </button>
              </SignInButton>
              <a
                href="#how"
                className="btn btn-lg border border-white/30 text-white hover:bg-white/10"
              >
                See how it works
              </a>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-600/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-brand-500/30 blur-3xl" />
        </section>

        {/* Features */}
        <ol id="how" className="mt-12 grid gap-5 sm:grid-cols-3">
          {features.map((f) => (
            <li
              key={f.num}
              className="card group transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="text-xs font-bold tracking-wider text-brand-600">
                {f.num}
              </p>
              <h2 className="mt-2 font-display text-xl font-bold">{f.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {f.body}
              </p>
            </li>
          ))}
        </ol>

        {/* Bottom CTA */}
        <section className="mt-20 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900 sm:px-12">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Ready to fill your next class?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-slate-600 dark:text-slate-400">
            Free to start. No credit card. Takes less than a minute.
          </p>
          <SignInButton mode="modal">
            <button type="button" className="btn btn-primary btn-lg mt-6">
              Create your first cohort
            </button>
          </SignInButton>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-slate-800">
        <Logo className="inline text-base" />
        <span className="mx-2">·</span>
        Built for tutors who hate admin
      </footer>
    </div>
  );
}
