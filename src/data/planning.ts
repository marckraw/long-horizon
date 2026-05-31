import {
  Activity,
  BriefcaseBusiness,
  CalendarDays,
  Dumbbell,
  Home,
  type LucideIcon,
  Users,
} from "lucide-react";

export type LifeArea = {
  name: string;
  load: number;
  color: string;
  icon: LucideIcon;
};

export type Commitment = {
  title: string;
  area: string;
  hours: number;
  status: "protected" | "planned" | "at-risk";
};

export type Outcome = {
  title: string;
  horizon: string;
  signal: string;
};

export type WeekPlanBlock = {
  id: string;
  title: string;
  area: string;
  hours: number;
  status: "protected" | "planned" | "tentative";
  note: string;
};

export type WeekDayPlan = {
  id: "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
  day: string;
  date: string;
  capacityHours: number;
  fixedHours: number;
  energy: "Deep" | "Mixed" | "Light";
  anchors: string[];
  blocks: WeekPlanBlock[];
};

export const week = {
  label: "Jun 1-7",
  capacityHours: 24,
  committedHours: 18,
  fixedHours: 51,
  focusHours: 7,
};

export const lifeAreas: LifeArea[] = [
  { name: "Work", load: 36, color: "bg-sky-500", icon: BriefcaseBusiness },
  { name: "Home", load: 18, color: "bg-emerald-500", icon: Home },
  { name: "Family", load: 14, color: "bg-rose-500", icon: Users },
  { name: "Health", load: 10, color: "bg-amber-500", icon: Dumbbell },
  { name: "Planning", load: 6, color: "bg-violet-500", icon: CalendarDays },
];

export const commitments: Commitment[] = [
  {
    title: "Shape the first weekly planning session",
    area: "Planning",
    hours: 4,
    status: "protected",
  },
  {
    title: "Keep training visible without overloading evenings",
    area: "Health",
    hours: 3,
    status: "planned",
  },
  {
    title: "Reserve one home admin block",
    area: "Home",
    hours: 2,
    status: "planned",
  },
  {
    title: "Avoid adding execution tasks into Long Horizon",
    area: "Product Boundary",
    hours: 1,
    status: "protected",
  },
];

export const weekPlan: WeekDayPlan[] = [
  {
    id: "mon",
    day: "Mon",
    date: "Jun 1",
    capacityHours: 4,
    fixedHours: 9,
    energy: "Deep",
    anchors: ["EF work", "Meals"],
    blocks: [
      {
        id: "set-week-intention",
        title: "Set the week intention",
        area: "Planning",
        hours: 1,
        status: "protected",
        note: "Choose the 1-3 outcomes worth protecting.",
      },
      {
        id: "long-horizon-week-board",
        title: "Long Horizon week board",
        area: "Product",
        hours: 2,
        status: "planned",
        note: "Shape the first usable planning surface.",
      },
    ],
  },
  {
    id: "tue",
    day: "Tue",
    date: "Jun 2",
    capacityHours: 4,
    fixedHours: 9,
    energy: "Mixed",
    anchors: ["EF work", "Home reset"],
    blocks: [
      {
        id: "training-block-tue",
        title: "Training block",
        area: "Health",
        hours: 1,
        status: "protected",
        note: "Keep health visible without making the evening fragile.",
      },
      {
        id: "home-admin",
        title: "Home admin",
        area: "Home",
        hours: 1,
        status: "planned",
        note: "One contained block, no open-ended cleanup.",
      },
    ],
  },
  {
    id: "wed",
    day: "Wed",
    date: "Jun 3",
    capacityHours: 4,
    fixedHours: 9,
    energy: "Deep",
    anchors: ["EF work", "Family"],
    blocks: [
      {
        id: "quarter-outcomes-pass",
        title: "Quarter outcomes pass",
        area: "Planning",
        hours: 2,
        status: "planned",
        note: "Draft what the quarter is actually for.",
      },
      {
        id: "recovery-margin",
        title: "Recovery margin",
        area: "Health",
        hours: 1,
        status: "tentative",
        note: "Keep space if Monday or Tuesday runs hot.",
      },
    ],
  },
  {
    id: "thu",
    day: "Thu",
    date: "Jun 4",
    capacityHours: 4,
    fixedHours: 9,
    energy: "Mixed",
    anchors: ["EF work", "Meals"],
    blocks: [
      {
        id: "review-blockers",
        title: "Review blockers",
        area: "Planning",
        hours: 1,
        status: "planned",
        note: "Name what will likely break the plan.",
      },
      {
        id: "training-block-thu",
        title: "Training block",
        area: "Health",
        hours: 1,
        status: "protected",
        note: "Second protected movement block.",
      },
    ],
  },
  {
    id: "fri",
    day: "Fri",
    date: "Jun 5",
    capacityHours: 4,
    fixedHours: 8,
    energy: "Light",
    anchors: ["EF work", "Shutdown"],
    blocks: [
      {
        id: "weekly-closeout",
        title: "Weekly closeout",
        area: "Review",
        hours: 1,
        status: "protected",
        note: "Planned vs actual, then decide what moves.",
      },
      {
        id: "small-product-polish",
        title: "Small product polish",
        area: "Product",
        hours: 1,
        status: "tentative",
        note: "Only if the week still has capacity.",
      },
    ],
  },
  {
    id: "sat",
    day: "Sat",
    date: "Jun 6",
    capacityHours: 2,
    fixedHours: 4,
    energy: "Light",
    anchors: ["Family", "Home"],
    blocks: [
      {
        id: "meal-planning",
        title: "Meal planning",
        area: "Home",
        hours: 1,
        status: "planned",
        note: "Reduce next week friction.",
      },
    ],
  },
  {
    id: "sun",
    day: "Sun",
    date: "Jun 7",
    capacityHours: 2,
    fixedHours: 3,
    energy: "Light",
    anchors: ["Recovery", "Family"],
    blocks: [
      {
        id: "next-week-preview",
        title: "Next week preview",
        area: "Planning",
        hours: 1,
        status: "protected",
        note: "Check fixed reality before committing.",
      },
    ],
  },
];

export const outcomes: Outcome[] = [
  {
    title: "Build a private planning workspace",
    horizon: "Q2 2026",
    signal: "Weekly view, capacity model, and auth are usable.",
  },
  {
    title: "Calibrate real weekly capacity",
    horizon: "Q2 2026",
    signal: "Reviews show planned vs actual load for at least four weeks.",
  },
  {
    title: "Keep integrations secondary",
    horizon: "Later",
    signal: "Todoist and Linear stay execution systems, not the source of complexity.",
  },
];

export const reviewSignals = [
  "What slipped because capacity was wrong?",
  "What was meaningful enough to protect?",
  "What should be explicitly dropped next week?",
];

export const integrations = [
  { name: "Todoist", status: "Coming later" },
  { name: "Linear", status: "Coming later" },
  { name: "Calendar", status: "Coming later" },
];

export const rhythm = [
  { label: "Desire", value: "Choose what matters" },
  { label: "Reality", value: "Name fixed obligations" },
  { label: "Capacity", value: "Budget actual energy" },
  { label: "Commitment", value: "Protect 1-3 outcomes" },
  { label: "Review", value: "Calibrate from evidence" },
];

export const statusTone: Record<Commitment["status"], string> = {
  protected: "border-emerald-200 bg-emerald-50 text-emerald-900",
  planned: "border-slate-200 bg-white text-slate-700",
  "at-risk": "border-amber-200 bg-amber-50 text-amber-900",
};

export const weekBlockTone: Record<WeekPlanBlock["status"], string> = {
  protected:
    "border-teal-200 bg-teal-50 text-teal-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:ring-1 dark:ring-teal-500/25",
  planned:
    "border-slate-200 bg-white text-slate-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100",
  tentative:
    "border-amber-200 bg-amber-50 text-amber-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:ring-1 dark:ring-amber-500/25",
};

export const overviewStats = [
  { label: "Weekly capacity", value: `${week.capacityHours}h`, icon: Activity },
  { label: "Committed", value: `${week.committedHours}h`, icon: CalendarDays },
  { label: "Deep focus", value: `${week.focusHours}h`, icon: BriefcaseBusiness },
];
