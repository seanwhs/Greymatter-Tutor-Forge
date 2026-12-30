import { db } from '../api/_lib/db.js'
import { cohorts, homework, homeworkCompletions, learners, materials, sessions } from './schema.js'

const userId = process.env.SEED_USER_ID
if (!userId) throw new Error('Set SEED_USER_ID')

const cohortId = '00000000-0000-4000-8000-000000000001'

await db
  .insert(cohorts)
  .values({
    id: cohortId,
    userId,
    title: 'Sec 2 Algebra · Term 1',
    subject: 'Mathematics',
    level: 'Sec 2',
    description: 'Core algebra: linear equations, simultaneous equations, quadratics intro.',
    scheduleNote: 'Saturdays 2:00–3:30pm · Zoom',
    meetingLink: 'https://zoom.us/j/example',
    status: 'open',
    floor: 5,
    cap: 10,
    startsOn: '2026-01-10',
  })
  .onConflictDoNothing()

const learnerRows = await db
  .insert(learners)
  .values([
    { userId, cohortId, name: 'Aisha Tan', contact: 'aisha@example.com', parentName: 'Mrs Tan', parentContact: '6591234567', status: 'confirmed', notes: 'Strong in linear; needs quadratic practice.' },
    { userId, cohortId, name: 'Ben Lim', contact: '', parentName: 'Mr Lim', parentContact: '6581234567', status: 'confirmed', notes: null },
    { userId, cohortId, name: 'Chloe Ng', contact: 'chloe@example.com', parentName: null, parentContact: null, status: 'confirmed', notes: null },
    { userId, cohortId, name: 'Dylan Koh', contact: '', parentName: 'Mrs Koh', parentContact: '6598765432', status: 'confirmed', notes: 'Often late on Saturdays.' },
    { userId, cohortId, name: 'Emma Wong', contact: 'emma@example.com', parentName: null, parentContact: null, status: 'confirmed', notes: null },
    { userId, cohortId, name: 'Farhan Ali', contact: '', parentName: 'Mr Ali', parentContact: '6587654321', status: 'waitlisted', notes: 'Interested if a seat opens.' },
  ])
  .onConflictDoNothing()
  .returning({ id: learners.id, name: learners.name })

await db
  .insert(sessions)
  .values({
    userId,
    cohortId,
    title: 'Week 1 · Linear equations recap',
    heldOn: '2026-01-10',
    notes: 'Covered balancing equations and word problems. HW: worksheet 1.',
  })
  .onConflictDoNothing()

const [hw] = await db
  .insert(homework)
  .values({
    userId,
    cohortId,
    title: 'Worksheet 1 · Balancing equations',
    description: 'Complete all odd-numbered questions. Show working.',
    dueOn: '2026-01-17',
  })
  .onConflictDoNothing()
  .returning({ id: homework.id })

if (hw && learnerRows.length) {
  await db
    .insert(homeworkCompletions)
    .values(
      learnerRows
        .filter((_, i) => i < 5)
        .map((l, i) => ({
          homeworkId: hw.id,
          learnerId: l.id,
          status: (i < 2 ? 'checked' : i < 4 ? 'submitted' : 'assigned') as 'assigned' | 'submitted' | 'checked',
        })),
    )
    .onConflictDoNothing()
}

await db
  .insert(materials)
  .values([
    { userId, cohortId, title: 'Term outline (PDF)', url: 'https://example.com/outline.pdf', kind: 'doc' },
    { userId, cohortId, title: 'Week 1 worksheet', url: 'https://drive.google.com/example', kind: 'link' },
  ])
  .onConflictDoNothing()

console.log('Seeded sample class for', userId)
