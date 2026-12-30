import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Panel, StatCard, Tag } from "@/components/ui/Panel";
import { BarChart, DonutChart, type ChartDatum } from "@/components/ui/Chart";
import { PageHeader } from "@/components/layout/PageHeader";
import { initials, monthlyActivityValues, recentActivity } from "@/data/workspace";
import { getProjects, type Status } from "@/data/projects";
import type { PageId } from "@/lib/router";

const statusTones: Record<Status, "success" | "warning" | "info" | "neutral"> = {
  Active: "success",
  "In review": "warning",
  Draft: "info",
  Archived: "neutral",
};

const statusColors: Record<Status, string> = {
  Active: "var(--support-success)",
  "In review": "var(--support-warning)",
  Draft: "var(--brand)",
  Archived: "var(--border-strong)",
};

/** Short month labels for the last N months, ending with the current month. */
function lastMonths(count: number): string[] {
  const labels: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(date.toLocaleDateString(undefined, { month: "short" }));
  }
  return labels;
}

function timeAgo(hours: number): string {
  if (hours < 1) return "Just now";
  if (hours < 24) return `${Math.round(hours)}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function DashboardPage({
  userCount,
  invitedCount,
  onNavigate,
}: {
  userCount: number;
  invitedCount: number;
  onNavigate: (page: PageId, sub?: string) => void;
}) {
  // The dashboard is the single place projects are shown (counts,
  // status chart and the recent-projects table below).
  const [projects] = useState(getProjects);
  const activeCount = projects.filter((p) => p.status === "Active").length;
  const reviewCount = projects.filter((p) => p.status === "In review").length;
  const recentProjects = [...projects].sort((a, b) => b.updated - a.updated).slice(0, 5);

  const activityData: ChartDatum[] = lastMonths(monthlyActivityValues.length).map((label, i) => ({
    label,
    value: monthlyActivityValues[i],
  }));

  const statusSegments = (Object.keys(statusColors) as Status[])
    .map((status) => ({
      label: status,
      value: projects.filter((p) => p.status === status).length,
      color: statusColors[status],
    }))
    .filter((segment) => segment.value > 0);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Projects, people and activity across the workspace at a glance."
      />

      <div data-page>
        <section aria-label="Workspace summary" data-stats>
          <StatCard
            label="Total projects"
            value={String(projects.length).padStart(2, "0")}
            trend="Across all teams in this workspace"
            icon={<Icon name="folder" />}
          />
          <StatCard
            label="Active projects"
            value={String(activeCount).padStart(2, "0")}
            trend={`${reviewCount} currently in review`}
            icon={<Icon name="check" />}
          />
          <StatCard
            label="People"
            value={String(userCount).padStart(2, "0")}
            trend={`${invitedCount} invites pending`}
            icon={<Icon name="users" />}
          />
          <StatCard
            label="Project updates"
            value={String(monthlyActivityValues[monthlyActivityValues.length - 1])}
            trend="Last month — our busiest yet"
            icon={<Icon name="chart" />}
          />
        </section>

        <div data-grid>
          <Panel
            title="Project activity"
            description="Updates per month across all projects."
            actions={
              <Tag tone="info" dot={false}>
                Last 8 months
              </Tag>
            }
          >
            <div data-panel-body>
              <BarChart
                data={activityData}
                ariaLabel={`Project updates per month: ${activityData.map((d) => `${d.label} ${d.value}`).join(", ")}`}
              />
            </div>
          </Panel>

          <Panel title="Projects by status" description="How the current portfolio is distributed.">
            <div data-panel-body>
              <DonutChart segments={statusSegments} centerLabel="projects" />
            </div>
          </Panel>
        </div>

        <div data-grid>
          <Panel title="Recent projects" description="Most recently updated work in the workspace.">
            <div data-table-region role="region" tabIndex={0} aria-label="Recent projects table">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Project</th>
                    <th scope="col">Team</th>
                    <th scope="col">Status</th>
                    <th scope="col">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {recentProjects.map((project) => (
                    <tr key={project.id}>
                      <th scope="row">{project.name}</th>
                      <td>{project.team}</td>
                      <td>
                        <Tag tone={statusTones[project.status]}>{project.status}</Tag>
                      </td>
                      <td>
                        <time dateTime={new Date(project.updated).toISOString()}>
                          {new Date(project.updated).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </time>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel
            title="Recent activity"
            description="Latest changes by your team."
            actions={
              <Button variant="tertiary" size="sm" onClick={() => onNavigate("users", "roles")}>
                Audit view
              </Button>
            }
          >
            <ul data-feed>
              {recentActivity.map((item) => (
                <li key={item.id}>
                  <span aria-hidden="true">{initials(item.actor)}</span>
                  <span>
                    <span>{item.actor}</span> <span>{item.action}</span> <span>{item.target}</span>
                    <span>{timeAgo(item.hoursAgo)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
