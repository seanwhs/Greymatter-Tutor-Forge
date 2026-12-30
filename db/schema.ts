import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'

const timestamps = {
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}

export const seat = pgEnum('seat', ['confirmed', 'waitlisted'])
export const cohortStatus = pgEnum('cohort_status', ['recruiting', 'open', 'full', 'archived'])
export const orgRole = pgEnum('org_role', ['owner', 'admin', 'tutor'])
export const hwStatus = pgEnum('hw_status', ['assigned', 'submitted', 'checked', 'returned'])

/* ── Organizations (multi-tutor) ─────────────────────────────── */

export const organizations = pgTable(
  'organizations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    inviteCode: text('invite_code').notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex().on(t.slug), uniqueIndex().on(t.inviteCode)],
)

export const orgMembers = pgTable(
  'org_members',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orgId: uuid('org_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    userId: text('user_id').notNull(),
    role: orgRole('role').notNull().default('tutor'),
    displayName: text('display_name'),
    ...timestamps,
  },
  (t) => [uniqueIndex().on(t.orgId, t.userId), index().on(t.userId)],
)

/* ── Cohorts (classes) ───────────────────────────────────────── */

export const cohorts = pgTable(
  'cohorts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    orgId: uuid('org_id').references(() => organizations.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    subject: text('subject'),
    level: text('level'),
    description: text('description'),
    meetingLink: text('meeting_link'),
    scheduleNote: text('schedule_note'),
    status: cohortStatus('status').notNull().default('recruiting'),
    floor: integer('floor').notNull().default(5),
    cap: integer('cap').notNull().default(10),
    startsOn: text('starts_on'),
    color: text('color').default('#3b82f6'),
    ...timestamps,
  },
  (t) => [
    index().on(t.userId),
    index().on(t.userId, t.status),
    index().on(t.orgId),
  ],
)

/* ── Learners ────────────────────────────────────────────────── */

export const learners = pgTable(
  'learners',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    cohortId: uuid('cohort_id')
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    contact: text('contact'),
    parentName: text('parent_name'),
    parentContact: text('parent_contact'),
    notes: text('notes'),
    status: seat('status').notNull(),
    ...timestamps,
  },
  (t) => [
    index().on(t.userId, t.cohortId),
    index().on(t.cohortId, t.status),
  ],
)

/* ── Sessions & attendance ───────────────────────────────────── */

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    cohortId: uuid('cohort_id')
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    heldOn: text('held_on').notNull(),
    notes: text('notes'),
    ...timestamps,
  },
  (t) => [index().on(t.userId, t.cohortId)],
)

export const attendance = pgTable(
  'attendance',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    present: boolean('present').notNull().default(true),
    note: text('note'),
  },
  (t) => [index().on(t.sessionId), index().on(t.learnerId)],
)

/* ── Materials ───────────────────────────────────────────────── */

export const materials = pgTable(
  'materials',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    cohortId: uuid('cohort_id')
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    url: text('url'),
    kind: text('kind').default('link'),
    ...timestamps,
  },
  (t) => [index().on(t.userId, t.cohortId)],
)

/* ── Homework ────────────────────────────────────────────────── */

export const homework = pgTable(
  'homework',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    cohortId: uuid('cohort_id')
      .notNull()
      .references(() => cohorts.id, { onDelete: 'cascade' }),
    sessionId: uuid('session_id').references(() => sessions.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    description: text('description'),
    dueOn: text('due_on'),
    ...timestamps,
  },
  (t) => [index().on(t.userId, t.cohortId), index().on(t.sessionId)],
)

export const homeworkCompletions = pgTable(
  'homework_completions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    homeworkId: uuid('homework_id')
      .notNull()
      .references(() => homework.id, { onDelete: 'cascade' }),
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    status: hwStatus('status').notNull().default('assigned'),
    note: text('note'),
    submittedAt: timestamp('submitted_at'),
    checkedAt: timestamp('checked_at'),
    ...timestamps,
  },
  (t) => [
    uniqueIndex().on(t.homeworkId, t.learnerId),
    index().on(t.learnerId),
  ],
)

/* ── Parent portal access ────────────────────────────────────── */

export const parentLinks = pgTable(
  'parent_links',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    learnerId: uuid('learner_id')
      .notNull()
      .references(() => learners.id, { onDelete: 'cascade' }),
    token: text('token').notNull(),
    label: text('label'),
    expiresAt: timestamp('expires_at'),
    lastAccessedAt: timestamp('last_accessed_at'),
    ...timestamps,
  },
  (t) => [uniqueIndex().on(t.token), index().on(t.learnerId)],
)

/* ── WhatsApp / reminder hooks ───────────────────────────────── */

export const webhookEndpoints = pgTable(
  'webhook_endpoints',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    orgId: uuid('org_id').references(() => organizations.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    secret: text('secret'),
    events: text('events').notNull().default('session.reminder,homework.due,class.opened'),
    active: boolean('active').notNull().default(true),
    ...timestamps,
  },
  (t) => [index().on(t.userId), index().on(t.orgId)],
)

export const reminderLog = pgTable(
  'reminder_log',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    cohortId: uuid('cohort_id').references(() => cohorts.id, { onDelete: 'set null' }),
    learnerId: uuid('learner_id').references(() => learners.id, { onDelete: 'set null' }),
    channel: text('channel').notNull().default('whatsapp'),
    event: text('event').notNull(),
    payload: text('payload'),
    status: text('status').notNull().default('queued'),
    ...timestamps,
  },
  (t) => [index().on(t.userId), index().on(t.cohortId)],
)
