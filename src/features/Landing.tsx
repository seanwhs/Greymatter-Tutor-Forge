import { SignInButton } from '@clerk/react'
import { Button } from '@/components/ui'

const steps = [
  ['Fill the class', 'Set a minimum to open and a seat cap. Extra learners join a waitlist and move up when a seat frees.'],
  ['Run the lesson', 'Mark attendance as you log a session, then track each learner’s homework in one grid.'],
  ['Keep parents close', 'Share a private link to attendance and homework, and send reminders through WhatsApp.'],
]

export function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      <header className="flex items-center justify-between py-5">
        <span className="text-lg font-bold text-brand-700 dark:text-brand-300">TutorForge</span>
        <SignInButton mode="modal"><Button variant="secondary" size="sm">Sign in</Button></SignInButton>
      </header>

      <main>
        <section className="rounded-3xl bg-brand-800 px-6 py-14 text-white sm:px-12">
          <h1 className="max-w-2xl text-4xl font-bold sm:text-6xl">Run small classes that actually fill.</h1>
          <p className="mt-4 max-w-xl text-lg text-brand-100">For independent tutors and small teams: seats, sessions, homework and parent updates in one place.</p>
          <SignInButton mode="modal"><button className="btn btn-lg mt-8 bg-white text-brand-800">Start free</button></SignInButton>
        </section>

        <ol className="mt-10 grid gap-4 sm:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className="card">
              <p className="text-sm font-bold text-brand-600">{i + 1}</p>
              <h2 className="mt-1 text-xl font-bold">{title}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{text}</p>
            </li>
          ))}
        </ol>
      </main>
    </div>
  )
}
