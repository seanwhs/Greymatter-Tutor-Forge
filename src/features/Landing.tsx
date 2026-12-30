import { useEffect, type ReactNode } from 'react'
import { SignInButton } from '@clerk/react'
import { Logo } from '@/components/Logo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import { RegisterDemo } from './landing/RegisterDemo'
import { Mock } from './landing/Mocks'

const WHAT = [
  {
    term: 'Classes',
    route: '/app/classes',
    body: 'Each class carries an “Opens at” number and a seat cap. Below the number it reads “3 to open”; at or above cap it reads “Full · 4 waitlisted”. Those two numbers are the whole business model, written down.',
  },
  {
    term: 'Learners',
    route: '/app/classes → Roster',
    body: 'A name, the learner’s contact, the parent’s name and parent WhatsApp number. Add more than the cap allows and the extra names sit on the waitlist instead of disappearing into a chat thread.',
  },
  {
    term: 'Sessions',
    route: '/app/calendar',
    body: 'Every class you actually ran, with the date and how many turned up. Attendance is one list of ticks — untick the absentees, save.',
  },
  {
    term: 'Homework',
    route: '/app/classes → Homework',
    body: 'Assign a title and a due date, then move each learner through Assigned → Submitted → Checked → Returned. The grid is the answer to “has everyone done the work?”.',
  },
  {
    term: 'Parent link',
    route: 'Roster → Parent link',
    body: 'One private link per learner. The parent opens it and sees attendance and homework for their child only. They never get an account, a password, or anyone else’s child.',
  },
  {
    term: 'Teams',
    route: '/app/orgs',
    body: 'Teaching with someone else? Put a class on a team with an invite code and roles (owner, admin, tutor) so the roster is shared instead of copy-pasted between you.',
  },
]

const BEFORE = [
  'Twelve learners’ numbers in a WhatsApp group, three of them parents of the same child.',
  'A Google Sheet with attendance in columns no one has opened since last term.',
  '“How is she doing?” messages you answer at 11pm by scrolling back through chat history.',
  'Homework chased one person at a time, from memory.',
  'A class that quietly died at four learners because you never set a minimum to run it.',
]

const AFTER = [
  'The roster is the list. A learner is confirmed, or waitlisted, and nothing else.',
  'Attendance is a tick list per session, exported to CSV whenever you need proof.',
  'Parents get a link, open it, and stop asking — each one sees only their child.',
  'One grid shows every assignment against every learner. Assign, check, return.',
  '“Opens at 6, cap 10.” The class tells you it is short, then tells you it is full.',
]

const STEPS = [
  {
    n: 1,
    title: 'Write the class down',
    where: 'Classes → New class',
    do: 'Give it a name, subject and level. Set “Opens at” — the minimum you need before it is worth running — and “Seat cap”, the most you can teach well. Add the schedule note and the meeting link if it runs online.',
    why: 'Everything else on the site is downstream of those two numbers. They turn a hopeful group chat into something whose state you can see.',
    mock: 'form',
  },
  {
    n: 2,
    title: 'Paste in your learners',
    where: 'Class → Roster → Add learner',
    do: 'Name, contact, parent name, parent WhatsApp with country code. The country code matters: it is what makes the reminder button work later.',
    why: 'A learner is only trackable once they exist here. Anything past the cap is set to waitlisted automatically, so the queue is written down too.',
    mock: 'roster',
  },
  {
    n: 3,
    title: 'Log the session, tick the room',
    where: 'Class → Sessions → Log session',
    do: 'Title and date, then a list of everyone confirmed with “Present” already ticked. Untick the absentees, hit Save. Ten seconds, done while the class is still in front of you.',
    why: 'This is the record parents ask about and the one thing spreadsheets always lose. Doing it immediately is the whole trick — later becomes never.',
    mock: 'attendance',
  },
  {
    n: 4,
    title: 'Set the work, watch it come back',
    where: 'Class → Homework → Assign',
    do: 'Type the assignment, pick a due date. Each learner’s cell moves Assigned → Submitted → Checked → Returned as you go. Click a cell to change it.',
    why: 'The grid answers “who hasn’t done it” without opening a single chat — and it is what the parent link shows.',
    mock: 'homework',
  },
  {
    n: 5,
    title: 'Hand parents the link',
    where: 'Roster → Parent link → Copy link',
    do: 'Press “Parent link” on a learner and it copies to your clipboard: their portal shows attendance, homework status, the schedule and the meet link. Paste it into WhatsApp once and the questions stop.',
    why: 'You stop being the reporting layer. If a link ever leaks, “New link” retires the old one.',
    mock: 'parent',
  },
  {
    n: 6,
    title: 'Send the reminder in one tap',
    where: 'Reminders → pick class → learner',
    do: 'Choose Class reminder or Homework, press “Open in WhatsApp”. The message arrives in the chat already filled in with the class name, session, schedule, meet link and parent link. You press send.',
    why: 'It uses your own WhatsApp number, so there is no business API, no bulk sender, and no message that sounds like a robot wrote it.',
    mock: 'whatsapp',
  },
]

const WHEN = [
  {
    when: 'Once, when a term starts',
    task: 'Create the class, set “Opens at” and the cap, decide which team owns it.',
    where: 'Classes → New class',
    detail: 'Until you hit the minimum, the class reads “3 to open”. That is your recruitment target, not a decoration.',
  },
  {
    when: 'Every time a name arrives',
    task: 'Add the learner. Past the cap they waitlist automatically.',
    where: 'Class → Roster',
    detail: 'When someone quits, “Give seat” promotes the first waitlisted learner into the roster.',
  },
  {
    when: 'On the morning of class',
    task: 'Send the attendance reminder to whoever needs it.',
    where: 'Reminders → Class reminder',
    detail: 'The prefilled message already carries the schedule and meeting link from the class itself.',
  },
  {
    when: 'In the five minutes after class',
    task: 'Log the session, tick who was present, assign the homework.',
    where: 'Class → Sessions',
    detail: 'The list opens fully ticked. Untick the absentees. Save.',
  },
  {
    when: 'Once a week, or before a report',
    task: 'Walk the homework grid and move cells to Checked or Returned.',
    where: 'Class → Homework',
    detail: 'Read it left to right: who is missing work, and whose you have not marked yet.',
  },
  {
    when: 'When a parent asks “how is my child doing?”',
    task: 'Send the parent link instead of typing a paragraph.',
    where: 'Roster → Parent link',
    detail: 'They see attendance and homework for their child only, and nothing else in your account.',
  },
]

const FAQS = [
  {
    q: 'Does TutorForge message parents by itself?',
    a: 'No, deliberately. It builds the message and opens WhatsApp with your own number; you press send. There is no bulk sender, no API account, and nothing that can silently spam your whole roster.',
  },
  {
    q: 'What does a parent actually see?',
    a: 'Attendance dates with present/absent for their child, every homework item and its status, and the class name, schedule and meet link — plus a waitlist notice if that is where they are sitting. A parent link cannot reach another child’s record.',
  },
  {
    q: 'What is the difference between “Opens at” and “Seat cap”?',
    a: '“Opens at” is the minimum number of confirmed learners before the class is worth running. “Seat cap” is the most you can teach well. Four confirmed with an “Opens at” of 6 and a cap of 10 means two seats short of running and six still for sale.',
  },
  {
    q: 'Are waitlisted learners treated as enrolled?',
    a: 'No. They are counted separately, shown under the roster, and left out of the attendance tick list until you give them a seat.',
  },
  {
    q: 'Can I run this with a co-teacher?',
    a: 'Yes. Create a team under Teams, hand out the invite code, set each person to owner, admin or tutor, then attach classes to that team. The roster, sessions and homework become shared.',
  },
  {
    q: 'Can I get my data out?',
    a: 'Roster and attendance each have an Export CSV button on their tab. Nothing is held hostage — take the export at the end of a term, while it is still tidy.',
  },
  {
    q: 'What can’t it do?',
    a: 'Payments, invoicing, hosting lesson files, video calls, and anything that needs parents to hold a login. It is a register for small classes: if something is not written down, it cannot tell you about it.',
  },
  {
    q: 'Does it work on a phone?',
    a: 'Yes — the whole thing, including ticking attendance, is built for the screen in your hand, because that is where you are when class ends.',
  },
]

export function Landing() {
  return (
    <div className="min-h-dvh">
      <RevealObserver />
      <a href="#first-class" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-800">Skip to how it works</a>

      <Masthead />

      <main className="mx-auto max-w-5xl px-4 pb-24">
        <Hero />

        <section id="what" className="lp-anchor mt-20">
          <SectionTitle kicker="What this is">A register for small classes</SectionTitle>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            You set how many learners make a class worth running, and how many seats you have.
            Learners take those seats, the overflow waits, and every session, homework item and
            parent message hangs off that record.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {WHAT.map((w) => (
              <div key={w.term} className="lp-reveal lp-card">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-lg font-bold">{w.term}</h3>
                  <code className="shrink-0 text-right font-mono text-[11px] leading-tight text-slate-600 dark:text-slate-400">{w.route}</code>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{w.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="why" className="lp-anchor mt-24">
          <SectionTitle kicker="Why bother">A spreadsheet is a hope, not a record</SectionTitle>
          <div className="lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
            <div className="lp-reveal space-y-3">
              <p className="max-w-prose text-slate-600 dark:text-slate-400">
                Most tutoring admin is memory kept in five places: a group chat, a sheet, your
                calendar, your message drafts, and your head. The cost is not the typing — it is not
                knowing how full a class is until a parent asks.
              </p>
              <div className="lp-ruled rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="lp-eyebrow mb-2 !text-red-700 dark:!text-red-300">A typical Tuesday, before</p>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  {BEFORE.map((line) => (
                    <li key={line} className="flex gap-2">
                      <span aria-hidden className="mt-px shrink-0 font-mono text-red-500">✕</span>{line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="lp-reveal mt-6 lg:mt-0">
              <div className="lp-ruled rounded-2xl border border-brand-200 bg-white p-4 dark:border-brand-800 dark:bg-slate-900">
                <p className="lp-eyebrow mb-2">The same Tuesday, written down</p>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {AFTER.map((line) => (
                    <li key={line} className="flex gap-2">
                      <span aria-hidden className="mt-px shrink-0 font-mono text-brand-600 dark:text-brand-400">✓</span>{line}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Nothing here is clever: a roster, a tick list, a homework grid, and one link per family.
              </p>
            </div>
          </div>
        </section>

        <section id="first-class" className="lp-anchor mt-24">
          <SectionTitle kicker="How to use it">Six things, in order</SectionTitle>
          <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-300">
            The order matters less than doing the first two before your next class. Every screen name
            below is the label you will actually see in the app.
          </p>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {STEPS.map((step) => <StepRow key={step.n} step={step} />)}
          </div>
        </section>

        <section id="when" className="lp-anchor mt-24">
          <SectionTitle kicker="When you touch it">A term, on one page</SectionTitle>
          <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-300">
            You do not need a daily habit with this. Six moments, a few seconds each.
          </p>
          <ol className="mt-8 space-y-3">
            {WHEN.map((w, i) => (
              <li key={w.when} className="lp-reveal lp-card grid gap-3 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
                <div>
                  <p className="lp-num">moment {String(i + 1).padStart(2, '0')}</p>
                  <p className="font-display text-base font-bold leading-snug">{w.when}</p>
                  <code className="mt-1 block font-mono text-[10px] text-slate-600 dark:text-slate-400">{w.where}</code>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{w.task}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{w.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Faq />
        <ClosingCta />
      </main>

      <SiteFooter />
    </div>
  )
}

function Masthead() {
  const nav = [
    { href: '/#what', label: 'What', hideOnPhone: true },
    { href: '/#why', label: 'Why', hideOnPhone: true },
    { href: '/#first-class', label: 'How' },
    { href: '/#when', label: 'When' },
    { href: '/#start', label: 'Start' },
  ]
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-slate-50/85 backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Logo />
        <nav aria-label="Landing sections" className="ml-1 flex min-w-0 gap-0.5 overflow-x-auto">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className={cn('btn btn-sm btn-ghost shrink-0', n.hideOnPhone && 'hidden md:inline-flex')}>{n.label}</a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <SignInButton mode="modal">
            <Button variant="secondary" size="sm">Sign in</Button>
          </SignInButton>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="mt-10 grid items-center gap-10 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <div>
        <p className="lp-eyebrow">For tutors of 5–30 learner classes</p>
        <h1 className="mt-4 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.02em] sm:text-6xl">
          Count the seats.<br />
          <span className="text-brand-700 dark:text-brand-300">Then stop</span> chasing them.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          TutorForge is a class register for small-group teaching. Seats, attendance, homework, and a
          read-only link per family. You open it for a few seconds after each lesson and it remembers
          the term for you.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <SignInButton mode="modal">
            <button type="button" className="btn btn-lg btn-primary">Start with one class</button>
          </SignInButton>
          <a href="#first-class" className="btn btn-lg btn-secondary">See how it works</a>
        </div>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Sign in with email or Google. Nothing to install, no card, and one class is enough to see whether it fits.
        </p>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200 pt-5 font-mono text-[11px] uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <span>Opens at · seat cap</span>
          <span>Waitlist + promote</span>
          <span>Attendance ticks</span>
          <span>Per-child parent link</span>
        </div>
      </div>
      <div className="lp-reveal">
        <RegisterDemo />
        <p className="mt-3 px-1 font-mono text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
          ↑ The mechanic in full: cap 10, floor 6. Priya goes absent on Saturday, the seat opens,
          Ayesha moves up. Nothing else on this page needs explaining.
        </p>
      </div>
    </section>
  )
}

function SectionTitle({ children, kicker }: { children: ReactNode; kicker: string }) {
  return (
    <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
      <p className="lp-eyebrow">{kicker}</p>
      <h2 className="mt-2 font-display text-2xl font-bold leading-tight tracking-[-0.01em] sm:text-3xl">{children}</h2>
    </div>
  )
}

function StepRow({ step }: { step: (typeof STEPS)[number] }) {
  return (
    <div className="lp-reveal grid gap-5 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
      <div>
        <div className="flex items-baseline gap-3">
          <span aria-hidden className="font-mono text-2xl font-medium tabular-nums text-brand-600 dark:text-brand-400">{step.n}</span>
          <h3 className="font-display text-xl font-bold leading-snug">{step.title}</h3>
        </div>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-400">{step.where}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">{step.do}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{step.why}</p>
      </div>
      <Mock scene={step.mock} />
    </div>
  )
}

function Faq() {
  return (
    <section id="faq" className="lp-anchor mt-24">
      <SectionTitle kicker="Straight answers">Questions tutors ask first</SectionTitle>
      <div className="mt-6 grid gap-x-8 sm:grid-cols-2">
        {FAQS.map((f) => (
          <details key={f.q} className="group border-b border-slate-200 py-4 dark:border-slate-800">
            <summary className="flex cursor-pointer list-none items-start gap-2 font-medium text-slate-900 marker:content-none dark:text-slate-100">
              <span aria-hidden className="mt-0.5 shrink-0 font-mono text-xs text-brand-600 transition-transform group-open:rotate-45 dark:text-brand-400">+</span>
              {f.q}
            </summary>
            <p className="mt-2 pl-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function ClosingCta() {
  const first = [
    'Create one class with a real cap.',
    'Add this week’s learners, with parent WhatsApp numbers.',
    'Log the session you already ran.',
  ]
  const later = [
    'Attach the class to a team so a co-teacher can tick attendance too.',
    'Send parent links as a batch before term, not on request.',
    'Export the roster CSV on the last day of term, while it is still tidy.',
  ]
  return (
    <section id="start" className="lp-anchor mt-24">
      <div className="lp-dark-ruled relative overflow-hidden rounded-3xl bg-brand-900 px-6 py-12 text-white sm:px-10 dark:bg-ink">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-200">Start here</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-[-0.01em] sm:text-4xl">
              Your next class, already counted.
            </h2>
            <ol className="mt-6 space-y-2 text-[15px] text-brand-50">
              {first.map((line, i) => (
                <li key={line} className="flex items-start gap-3">
                  <span aria-hidden className="mt-px shrink-0 font-mono text-xs text-brand-300">{String(i + 1).padStart(2, '0')}</span>
                  {line}
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <SignInButton mode="modal">
                <button type="button" className="btn btn-lg bg-white text-brand-900 hover:bg-brand-50">Start with one class</button>
              </SignInButton>
              <a href="#first-class" className="btn btn-lg border border-white/25 text-white hover:bg-white/10">Read the six steps again</a>
            </div>
          </div>
          <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-4 text-sm leading-relaxed text-brand-100 lg:mt-0">
            <p className="font-mono text-[11px] uppercase tracking-wider text-brand-200">Once it works</p>
            {later.map((line) => <p key={line} className="mt-2">{line}</p>)}
            <p className="mt-3 border-t border-white/10 pt-3 font-mono text-[11px] normal-case tracking-normal text-brand-200/90">
              The dashboard lists classes short of their “Opens at” first — those are the ones you can still save.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 py-8 dark:border-slate-800">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-2 px-4 text-sm text-slate-500 dark:text-slate-400">
        <Logo className="text-base" />
        <span aria-hidden>·</span>
        <span>A register for small classes.</span>
        <span aria-hidden className="ml-auto hidden sm:inline">Seats</span>
        <span aria-hidden className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">Roster</span>
        <span aria-hidden className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">Attendance</span>
        <span aria-hidden className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">Homework</span>
        <span aria-hidden className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">Parent link</span>
      </div>
    </footer>
  )
}

function RevealObserver() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.lp-reveal'))
    if (!nodes.length) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach((n) => n.classList.add('lp-reveal-in'))
      return
    }
    let i = 0
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          window.setTimeout(() => el.classList.add('lp-reveal-in'), Math.min(i++, 5) * 90)
          io.unobserve(el)
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.1 }
    )
    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])
  return null
}
