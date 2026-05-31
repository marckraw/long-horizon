# Long Horizon

Long Horizon is a lean life-capacity planner: a North Star layer above Todoist, Linear, calendars, chores, family, health, and personal goals.

## Product Thesis

Todoist and Linear answer: what are the tasks?

Long Horizon answers: given my real life, energy, roles, and obligations, what is a sane plan?

The app should stay intentionally small. It should contain outcomes, commitments, constraints, capacity assumptions, and reviews. Execution tasks can stay in Todoist and Linear.

## Planning Method

Internal method name: Compass Planning.

Planning loop:

Desire -> Reality -> Capacity -> Commitment -> Review

The method combines OKR-lite quarterly direction, WOOP-style obstacle planning, implementation intentions, time blocking, and review loops that calibrate against real capacity.

## MVP Scope

- Weekly planning session
- Life areas
- Outcomes and commitments
- Capacity assumptions
- Quarter view / roadmap seed
- Settings page with Todoist and Linear integration placeholders

Day-level execution can come later because existing tools already handle it well.

## Stack

- Next.js
- Tailwind CSS
- shadcn/ui
- Clerk authentication with GitHub login
- Neon database
- Later Todoist and Linear integrations

## Boundaries

- Do not build another task manager.
- Do not optimize for teams yet.
- Keep the first version personal, quiet, and fast.
- Show overload clearly.
- Make tradeoffs explicit.
