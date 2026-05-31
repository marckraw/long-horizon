# Long Horizon

Long Horizon is a private life-capacity planning app. It sits above execution tools like Todoist and Linear and focuses on weekly, monthly, and quarterly direction, capacity, commitments, and reviews.

## Stack

- Next.js 16
- Tailwind CSS
- shadcn/ui
- Clerk with GitHub login
- Neon Postgres
- Drizzle ORM

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` when Clerk and Neon credentials are ready.

## Database

```bash
npm run db:generate
npm run db:migrate
```

The first migration defines life areas, planning horizons, outcomes, commitments, and reviews.

## Product Notes

See [PROJECT_BRIEF.md](./PROJECT_BRIEF.md) for the current product direction and boundaries.
