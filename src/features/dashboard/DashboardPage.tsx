import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Panel, StatCard, Tag } from '@/components/ui/Panel';
import { BarChart, DonutChart, type ChartDatum } from '@/components/ui/Chart';
import { PageHeader } from '@/components/layout/PageHeader';
import { initials, monthlyActivityValues, recentActivity } from '@/data/workspace';
import { getProjects, type Status } from '@/data/projects';
import type { PageId } from '@/lib/router';

const statusTones: Record<Status, 'success' | 'warning' | 'info' | 'neutral'> = {
  Active: 'success',
  'In review': 'warning',
  Draft: 'info',
  Archived: 'neutral',
};

const statusColors: Record<Status, string> = {
  Active: 'var(--support-success)',
  'In review': 'var(--support-warning)',
  Draft: 'var(--brand)',
  Archived: 'var(--border-strong)',
};

/** Short month labels for the last N months, ending with the current month. */
function lastMonths(count: number): string[] {
  const labels: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(date.toLocaleDateString(undefined, { month: 'short' }));
  }
  return labels;
}

function timeAgo(hours: number): string {
  if (hours < 1) return 'Just now';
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
  const activeCount = projects.filter((p) => p.status === 'Active').length;
  const reviewCount = projects.filter((p) => p.status === 'In review').length;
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
      <PageHeader title="Dashboard" description="Projects, people and activity across the workspace at a glance." />

      <div className="mx-auto max-w-[1500px] space-y-5 px-4 py-5 sm:px-8 lg:px-10">
        <section aria-label="Workspace summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total projects" value={String(projects.length).padStart(2, '0')} trend="Across all teams in this workspace" icon={<Icon name="folder" />} />
          <StatCard label="Active projects" value={String(activeCount).padStart(2, '0')} trend={`${reviewCount} currently in review`} icon={<Icon name="check" />} />
          <StatCard label="People" value={String(userCount).padStart(2, '0')} trend={`${invitedCount} invites pending`} icon={<Icon name="users" />} />
          <StatCard label="Project updates" value={String(monthlyActivityValues[monthlyActivityValues.length - 1])} trend="Last month — our busiest yet" icon={<Icon name="chart" />} />
        </section>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Panel
            title="Project activity"
            description="Updates per month across all projects."
            actions={<Tag tone="info" dot={false}>Last 8 months</Tag>}
          >
            <div className="p-4">
              <BarChart
                data={activityData}
                ariaLabel={`Project updates per month: ${activityData.map((d) => `${d.label} ${d.value}`).join(', ')}`}
              />
            </div>
          </Panel>

          <Panel title="Projects by status" description="How the current portfolio is distributed.">
            <div className="p-4">
              <DonutChart segments={statusSegments} centerLabel="projects" />
            </div>
          </Panel>
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Panel title="Recent projects" description="Most recently updated work in the workspace.">
            <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Recent projects table">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-layer-03 font-heading text-text-primary">
                  <tr>
                    <th scope="col" className="p-3">Project</th>
                    <th scope="col" className="p-3">Team</th>
                    <th scope="col" className="p-3">Status</th>
                    <th scope="col" className="p-3">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {recentProjects.map((project) => (
                    <tr key={project.id} className="border-t border-border-subtle">
                      <th scope="row" className="p-3 font-heading font-semibold text-text-primary">
                        {project.name}
                      </th>
                      <td className="p-3 text-text-secondary">{project.team}</td>
                      <td className="p-3">
                        <Tag tone={statusTones[project.status]}>{project.status}</Tag>
                      </td>
                      <td className="p-3 whitespace-nowrap text-text-secondary">
                        <time dateTime={new Date(project.updated).toISOString()}>
                          {new Date(project.updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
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
              <Button variant="tertiary" size="sm" onClick={() => onNavigate('users', 'roles')}>
                Audit view
              </Button>
            }
          >
            <ul className="divide-y divide-border-subtle">
              {recentActivity.map((item) => (
                <li key={item.id} className="flex items-start gap-3 p-4">
                  <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-layer-02 font-heading text-xs font-semibold text-text-primary">
                    {initials(item.actor)}
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className="font-heading font-semibold text-text-primary">{item.actor}</span>{' '}
                    <span className="text-text-secondary">{item.action}</span>{' '}
                    <span className="text-text-primary">{item.target}</span>
                    <span className="block text-xs text-text-secondary">{timeAgo(item.hoursAgo)}</span>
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
