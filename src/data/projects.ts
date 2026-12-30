/**
 * Project seed data for the dashboard summary (counts, status
 * chart, recent-projects table). There is no separate Projects
 * page — the dashboard is the single place projects are shown.
 * In production this comes from `GET /api/projects` (see
 * `src/data/api.ts` for the pattern).
 */

export type Status = "Active" | "In review" | "Draft" | "Archived";

export type Project = {
  id: number;
  name: string;
  team: string;
  status: Status;
  updated: number;
  capacity: number;
  note: string;
};

export const teams = ["Design systems", "Platform", "Research", "Engineering"] as const;

const day = 86_400_000;
const seed = [
  ["Design foundation", "Design systems", "Active", 0],
  ["Workspace migration", "Engineering", "Active", 1],
  ["Accessibility audit", "Research", "In review", 2],
  ["Account experience", "Platform", "Draft", 3],
  ["Component library", "Design systems", "Active", 5],
  ["Usage reporting", "Platform", "Archived", 7],
  ["Design token rollout", "Engineering", "In review", 9],
  ["Navigation research", "Research", "Draft", 12],
] as const;

export function getProjects(): Project[] {
  return seed.map(([name, team, status, offset], index) => ({
    id: index + 1,
    name,
    team,
    status,
    updated: Date.now() - offset * day,
    capacity: (index + 1) * 5,
    note: `${team} sample project.`,
  }));
}
