import { Fragment, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';

const themes = [
  { id: 'white', name: 'White', hex: '#FFFFFF', code: 'G0' },
  { id: 'g10', name: 'Gray 10', hex: '#F4F4F4', code: 'G10' },
  { id: 'g90', name: 'Gray 90', hex: '#262626', code: 'G90' },
  { id: 'g100', name: 'Gray 100', hex: '#161616', code: 'G100' },
] as const;
type Theme = (typeof themes)[number]['id'];

const assets = {
  menu: 'fbdf0e9c9adbef30', close: '0c18253195cacb1d', chevron: '96b808d0107bb2f1',
  minus: 'a9a3a054bc0e3636', plus: '1fb46b9eacb71ab4', invalid: 'da71daf85305cae2',
  eye: '306b523f2f46d457', add: '26804daa2e8b8e8d', refresh: '5feda3910680fee7',
  search: 'd2b73b3cf98e4232', previous: '65092e6d1650c9fd', next: '5837730545e5faf0',
};
const strokes = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  folder: 'M3 6h7l2 3h9v10H3z',
  sliders: 'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-7 0v6',
  layers: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  logout: 'M10 4H4v16h6m4-13 5 5-5 5m-5-5h10',
  check: 'm5 12 4 4L19 6',
  launch: 'M13 4h7v7m0-7-9 9m7 0v7H4V6h7',
};
type IconName = keyof typeof assets | keyof typeof strokes;
function Icon({ name }: { name: IconName }) {
  if (name in assets) {
    const id = assets[name as keyof typeof assets];
    const size = name === 'menu' || name === 'close' ? 20 : 16;
    if (name === 'invalid') return <img alt="" width={size} height={size} src={`/assets/${id}.svg`} />;
    return <span aria-hidden="true" className="block shrink-0 bg-current" style={{ width: size, height: size, mask: `url(/assets/${id}.svg) center / auto no-repeat` }} />;
  }
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="shrink-0"><path d={strokes[name as keyof typeof strokes]} /></svg>;
}

const field = 'min-h-11 w-full min-w-0 border-b border-rule bg-field px-4 text-sm text-ink';
const action = 'inline-flex min-h-11 items-center justify-between gap-5 px-4 text-left text-sm';
const primary = `${action} bg-brand text-white hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60`;
const secondary = `${action} border border-line bg-raised hover:bg-hover`;
const iconButton = 'inline-grid size-11 shrink-0 place-items-center hover:bg-hover disabled:cursor-not-allowed disabled:opacity-45';
const checkbox = 'size-4 accent-[var(--text-primary)]';
const labelClass = 'mb-2 block text-sm text-muted';
const titleClass = 'font-display text-[clamp(2.3rem,5vw,3.375rem)] font-light leading-[1.12] tracking-[-0.035em]';

function ThemeSelect({ theme, setTheme }: { theme: Theme; setTheme: (value: Theme) => void }) {
  return <label className="relative flex min-h-12 items-center border-l border-line">
    <span className="pointer-events-none absolute left-3 size-3.5 border border-rule" style={{ background: themes.find(t => t.id === theme)?.hex }} />
    <span className="sr-only">Color theme</span>
    <select value={theme} onChange={e => setTheme(e.target.value as Theme)} className="min-h-12 appearance-none bg-canvas pr-8 pl-9 text-sm hover:bg-hover">
      {themes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
    </select>
    <span className="pointer-events-none absolute right-2"><Icon name="chevron" /></span>
  </label>;
}

function ThemeOptions({ theme, setTheme }: { theme: Theme; setTheme: (value: Theme) => void }) {
  return <div role="group" aria-label="Theme presets" className="grid grid-cols-2 gap-px overflow-hidden border border-line bg-line lg:grid-cols-4">
    {themes.map(t => <button key={t.id} type="button" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)} className={`relative flex min-h-[64px] items-center gap-3 px-3 text-left hover:bg-hover sm:px-4 ${theme === t.id ? 'bg-selected' : 'bg-canvas'}`}>
      {theme === t.id && <span className="absolute inset-x-0 top-0 h-[2px] bg-brand" />}
      <span aria-hidden="true" className="size-7 shrink-0 border border-rule" style={{ background: t.hex }} />
      <span className="min-w-0"><span className="block font-heading text-sm font-semibold">{t.name}</span><span className="block font-mono text-xs text-muted">{t.hex}</span></span>
      {theme === t.id && <span className="ml-auto text-link"><Icon name="check" /></span>}
    </button>)}
  </div>;
}

function Field({ name, label, type = 'text', placeholder, helper, error, required, defaultValue }: {
  name: string; label: string; type?: string; placeholder?: string; helper?: string; error?: string; required?: boolean; defaultValue?: string;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return <div>
    <label className={labelClass} htmlFor={id}>{label}</label>
    <div className="relative">
      <input id={id} name={name} type={visible ? 'text' : type} defaultValue={defaultValue} placeholder={placeholder} required={required}
        autoComplete={type === 'password' ? 'current-password' : type === 'email' ? 'email' : undefined}
        aria-invalid={!!error} aria-describedby={error || helper ? `${id}-hint` : undefined}
        className={`${field} ${type === 'password' || error ? 'pr-12' : ''} ${error ? 'outline-2 -outline-offset-2 outline-danger' : ''}`} />
      {type === 'password' && <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)} className={`${iconButton} absolute inset-y-0 right-0`}><Icon name="eye" />{visible && <span className="pointer-events-none absolute h-px w-5 -rotate-45 bg-current" />}</button>}
      {error && type !== 'password' && <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center"><Icon name="invalid" /></span>}
    </div>
    {(error || helper) && <p id={`${id}-hint`} className={`mt-1 text-sm ${error ? 'text-danger' : 'text-muted'}`} role={error ? 'alert' : undefined}>{error || helper}</p>}
  </div>;
}

function SelectField({ label, name, options, value, onChange, defaultValue }: {
  label: string; name?: string; options: readonly string[]; value?: string; onChange?: (value: string) => void; defaultValue?: string;
}) {
  const id = useId();
  return <div><label htmlFor={id} className={labelClass}>{label}</label><div className="relative">
    <select id={id} name={name} className={`${field} appearance-none pr-9`} value={value} defaultValue={defaultValue} onChange={e => onChange?.(e.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select>
    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center"><Icon name="chevron" /></span>
  </div></div>;
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex min-h-11 items-center gap-3 text-sm">
    <span aria-hidden="true" className={`relative h-6 w-12 rounded-full ${checked ? 'bg-[#198038]' : 'bg-[#6f6f6f]'}`}>
      <span className={`absolute top-0.5 grid size-5 place-items-center rounded-full bg-white text-[#198038] ${checked ? 'left-[26px]' : 'left-0.5'}`}>{checked && <span className="text-xs">✓</span>}</span>
    </span>
    <span>{label} <span className="text-muted">· {checked ? 'On' : 'Off'}</span></span>
  </button>;
}

function Dialog({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const element = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    element?.showModal();
    return () => { element?.close(); previous?.focus(); };
  }, []);
  return <dialog ref={ref} aria-labelledby={id} onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-[38rem] overflow-auto bg-layer p-0 text-ink shadow-xl backdrop:bg-black/55">
    <div className="relative">
      <header className="px-5 pt-6 pb-4 sm:px-6"><h2 id={id} className="pr-12 text-2xl">{title}</h2>{subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}</header>
      <button autoFocus type="button" onClick={onClose} aria-label="Close dialog" className={`${iconButton} absolute top-1 right-1`}><Icon name="close" /></button>
      {children}
    </div>
  </dialog>;
}

function Blueprint() {
  return <svg aria-hidden="true" viewBox="0 0 540 420" className="w-full max-w-[540px]" fill="none">
    <defs><pattern id="blueprint-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="currentColor" strokeOpacity=".23" /></pattern></defs>
    <path d="M30 18h480v384H30z" fill="url(#blueprint-grid)" />
    <g stroke="currentColor" strokeWidth="1.3">
      {[0, 1, 2, 3, 4].map(i => <path key={i} d="m79 170 191-99 191 99-191 99-191-99Z" transform={`translate(0 ${i * 25})`} opacity={1 - i * .14} />)}
      <path d="M79 170v100m191-1v100m191-199v100M270 71v100M30 18v384M510 18v384M30 18h480M30 402h480" strokeOpacity=".48" strokeDasharray="4 6" />
      <path d="m154 170 116-60 116 60-116 60-116-60Z" fill="currentColor" fillOpacity=".18" />
      <path d="m214 170 56-29 56 29-56 29-56-29Z" fill="currentColor" fillOpacity=".36" />
      <path d="M270 71h105l28-26h65M461 270h30m-412 0H49M270 369v18" />
    </g>
    <g fill="currentColor">{[[79,170],[270,71],[461,170],[270,269],[79,270],[461,270],[270,369],[468,45]].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />)}</g>
  </svg>;
}

function Login({ onEnter }: { onEnter: (email?: string) => void }) {
  const [error, setError] = useState('');
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email')).trim();
    const password = String(new FormData(e.currentTarget).get('password'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('email');
    if (!password.trim()) return setError('password');
    onEnter(email);
  }
  return <main id="main" className="grid min-h-[calc(100dvh-49px)] lg:grid-cols-[1fr_1fr]">
    <section className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
      <div className="font-mono text-sm text-link">CARBON DESIGN SYSTEM / 01</div>
      <div className="my-10 w-full max-w-[420px]">
        <h1 tabIndex={-1} className={titleClass}>Sign in</h1>
        <p className="mt-3 text-base text-muted">Open the Carbon theme workspace.</p>
        <form onSubmit={submit} noValidate className="mt-8 grid gap-5" onChange={() => error && setError('')}>
          <Field label="Email address" name="email" type="email" placeholder="name@example.com" required error={error === 'email' ? 'Enter a valid email address.' : undefined} />
          <Field label="Password" name="password" type="password" placeholder="Enter a demo password" required error={error === 'password' ? 'Enter a demo password to continue.' : undefined} />
          <button type="submit" className={`${primary} min-h-12`}>Sign in <Icon name="arrow" /></button>
        </form>
        <button type="button" onClick={() => onEnter()} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm text-link hover:underline">Continue to demo dashboard <Icon name="arrow" /></button>
      </div>
      <p className="border-t border-line pt-4 text-sm text-muted">Demo only. Use sample credentials; nothing is sent or stored.</p>
    </section>
    <section className="relative flex min-h-[400px] flex-col justify-between overflow-hidden border-t border-line bg-layer p-6 sm:p-10 lg:border-t-0 lg:border-l">
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4 font-mono text-sm text-muted"><span>CARBON / THEME STUDY</span><span>FIG. 01</span></div>
      <div className="relative grid place-items-center py-4 text-link"><Blueprint /></div>
      <div className="relative border-t border-line pt-5"><h2 className="font-display text-3xl font-light">One system. Four themes.</h2><p className="mt-2 text-sm text-muted">Switch themes in the header to preview the sign-in experience.</p></div>
    </section>
  </main>;
}

type Status = 'Active' | 'In review' | 'Draft' | 'Archived';
type Project = { id: number; name: string; team: string; status: Status; updated: number; capacity: number; note: string };
const teams = ['Design systems', 'Platform', 'Research', 'Engineering'];
const day = 86_400_000;
const seed = [
  ['Design foundation', 'Design systems', 'Active', 0],
  ['Workspace migration', 'Engineering', 'Active', 1],
  ['Accessibility audit', 'Research', 'In review', 2],
  ['Account experience', 'Platform', 'Draft', 3],
  ['Component library', 'Design systems', 'Active', 5],
  ['Usage reporting', 'Platform', 'Archived', 7],
  ['Design token rollout', 'Engineering', 'In review', 9],
  ['Navigation research', 'Research', 'Draft', 12],
] as const;
function getProjects(): Project[] {
  return seed.map(([name, team, status, offset], index) => ({ id: index + 1, name, team, status, updated: Date.now() - offset * day, capacity: (index + 1) * 5, note: `${team} sample project. Changes apply to this preview only.` }));
}

function StatusTag({ status }: { status: Status }) {
  return <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-raised px-2.5 py-1 text-xs">
    <span aria-hidden="true" className={`size-2 rounded-full ${status === 'Active' ? 'bg-good' : status === 'In review' ? 'bg-wait' : status === 'Draft' ? 'bg-link' : 'bg-rule'}`} />{status}
  </span>;
}

function ProjectsTable({ projects, update, onAdd }: { projects: Project[]; update: (ids: number[], status: Status) => void; onAdd: () => void }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [selected, setSelected] = useState<number[]>([]);
  const [expanded, setExpanded] = useState<number[]>([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(5);
  const [sort, setSort] = useState<{ key: 'name' | 'team' | 'status' | 'updated'; ascending: boolean }>({ key: 'updated', ascending: false });
  const master = useRef<HTMLInputElement>(null);
  const rows = projects.filter(p => (status === 'All statuses' || p.status === status) && `${p.name} ${p.team} ${p.status}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => {
    const order = sort.key === 'updated' ? a.updated - b.updated : a[sort.key].localeCompare(b[sort.key]);
    return order * (sort.ascending ? 1 : -1);
  });
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const currentPage = Math.min(page, pages - 1);
  const visible = rows.slice(currentPage * size, (currentPage + 1) * size);
  const all = visible.length > 0 && visible.every(row => selected.includes(row.id));
  const partial = !all && visible.some(row => selected.includes(row.id));
  useEffect(() => { if (master.current) master.current.indeterminate = partial; }, [partial]);
  const columns = [['name', 'Project name'], ['team', 'Team'], ['status', 'Status'], ['updated', 'Last updated']] as const;
  const toggle = (list: number[], id: number) => list.includes(id) ? list.filter(n => n !== id) : [...list, id];
  return <section id="projects" aria-labelledby="project-heading" className="scroll-mt-16 border border-line bg-layer">
    <div className="px-4 pt-4 pb-5">
      <h2 id="project-heading" className="text-xl leading-7">Projects</h2>
      <p className="mt-0.5 text-sm text-muted">Search, sort, and manage the projects in this demo workspace.</p>
    </div>
    {selected.length ? <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 bg-brand pl-4 text-white">
      <span aria-live="polite">{selected.length} {selected.length === 1 ? 'item' : 'items'} selected</span>
      <div className="flex flex-wrap">{(['Active', 'Archived'] as const).map(s => <button key={s} className={`${action} hover:bg-brand-hover`} type="button" onClick={() => { update(selected, s); setSelected([]); }}>{s === 'Active' ? 'Activate' : 'Archive'}</button>)}<button type="button" className={`${action} hover:bg-brand-hover`} onClick={() => setSelected([])}>Cancel</button></div>
    </div> : <div className="flex min-h-12 flex-wrap items-stretch gap-px border-y border-line bg-line">
      <label className="relative flex min-w-[150px] flex-1 items-center bg-raised">
        <span className="pointer-events-none absolute left-4"><Icon name="search" /></span><span className="sr-only">Search projects</span>
        <input type="search" placeholder="Search projects" value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} className="min-h-12 w-full pl-11 pr-3 text-sm" />
      </label>
      <label className="relative flex items-center bg-raised"><span className="sr-only">Filter by status</span>
        <select className="min-h-12 appearance-none pl-3 pr-8 text-sm hover:bg-hover" value={status} onChange={e => { setStatus(e.target.value); setPage(0); }}>
          {['All statuses', 'Active', 'In review', 'Draft', 'Archived'].map(s => <option key={s}>{s}</option>)}
        </select><span className="pointer-events-none absolute right-2"><Icon name="chevron" /></span>
      </label>
      <div className="bg-raised"><button type="button" aria-label="Reset table view" title="Reset table view" className={`${iconButton} h-12`} onClick={() => { setQuery(''); setStatus('All statuses'); setPage(0); setExpanded([]); setSort({ key: 'updated', ascending: false }); }}><Icon name="refresh" /></button></div>
      <button type="button" className={`${primary} min-h-12 sm:min-w-36`} onClick={onAdd}>New project <Icon name="add" /></button>
    </div>}
    <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Scrollable projects table">
      <table className="w-full min-w-[600px] border-collapse text-left text-sm">
        <thead className="bg-tablehead"><tr>
          <th scope="col" className="w-11"><span className="sr-only">Project details</span></th>
          <th scope="col" className="w-11"><label className="grid size-11 place-items-center"><input ref={master} className={checkbox} type="checkbox" aria-label="Select all projects on this page" checked={all} onChange={() => setSelected(all ? selected.filter(id => !visible.some(r => r.id === id)) : [...new Set([...selected, ...visible.map(r => r.id)])])} /></label></th>
          {columns.map(([key, text]) => <th key={key} scope="col" aria-sort={sort.key === key ? sort.ascending ? 'ascending' : 'descending' : 'none'} className="font-heading font-semibold">
            <button type="button" onClick={() => setSort({ key, ascending: sort.key === key ? !sort.ascending : true })} className="flex min-h-11 w-full items-center gap-2 px-3 text-left hover:bg-hover">{text}
              <span className={sort.key === key && sort.ascending ? 'rotate-180' : ''}>{sort.key === key && <Icon name="chevron" />}</span>
            </button>
          </th>)}
        </tr></thead>
        <tbody>{visible.map(row => {
          const open = expanded.includes(row.id);
          return <Fragment key={row.id}><tr className={`border-b border-line ${selected.includes(row.id) ? 'bg-selected' : 'hover:bg-hover'}`}>
            <td><button type="button" title="Project details" aria-label={`${open ? 'Collapse' : 'Expand'} ${row.name}`} aria-expanded={open} onClick={() => setExpanded(toggle(expanded, row.id))} className={iconButton}><span className={open ? 'rotate-180' : '-rotate-90'}><Icon name="chevron" /></span></button></td>
            <td><label className="grid size-11 place-items-center"><input type="checkbox" className={checkbox} aria-label={`Select ${row.name}`} checked={selected.includes(row.id)} onChange={() => setSelected(toggle(selected, row.id))} /></label></td>
            <th scope="row" className="px-3 py-3 font-heading font-semibold">{row.name}</th>
            <td className="px-3 text-muted">{row.team}</td><td className="px-3"><StatusTag status={row.status} /></td>
            <td className="px-3 whitespace-nowrap text-muted"><time dateTime={new Date(row.updated).toISOString()}>{new Date(row.updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time></td>
          </tr>{open && <tr className="border-b border-line bg-raised"><td colSpan={6} className="py-4 pr-4 pl-[100px]"><p className="font-heading font-semibold">Project details</p><p className="mt-1 text-muted">{row.note || 'No project notes yet.'} · Capacity: {row.capacity}</p></td></tr>}</Fragment>;
        })}{!visible.length && <tr><td className="h-20 px-4 text-center text-muted" colSpan={6}>No projects match your filters.</td></tr>}</tbody>
      </table>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-x-3 px-3 text-sm text-muted">
      <div className="flex flex-wrap items-center gap-x-3">
        <label className="flex min-h-11 items-center gap-1">Items per page <select className="min-h-11 px-2 text-ink" value={size} onChange={e => { setSize(Number(e.target.value)); setPage(0); }}><option>5</option><option>10</option><option>20</option></select></label>
        <span aria-live="polite">{rows.length ? `${currentPage * size + 1}–${Math.min((currentPage + 1) * size, rows.length)}` : '0'} of {rows.length} items</span>
      </div>
      <div className="flex items-center"><label className="flex items-center"><span className="sr-only">Page</span><select className="min-h-11 px-2 text-ink" value={currentPage} onChange={e => setPage(Number(e.target.value))}>{Array.from({ length: pages }, (_, i) => <option key={i} value={i}>{i + 1}</option>)}</select></label><span className="mr-3">of {pages} {pages === 1 ? 'page' : 'pages'}</span>
        <button type="button" aria-label="Previous page" className={`${iconButton} border-l border-line`} disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><Icon name="previous" /></button>
        <button type="button" aria-label="Next page" className={`${iconButton} border-l border-line`} disabled={currentPage + 1 >= pages} onClick={() => setPage(currentPage + 1)}><Icon name="next" /></button>
      </div>
    </div>
  </section>;
}

function NumberField({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const id = useId();
  return <div><label htmlFor={id} className={labelClass}>Capacity</label><div className="flex border-b border-rule bg-field">
    <input id={id} type="number" min={1} step={1} required value={value || ''} onChange={e => onChange(e.target.valueAsNumber || 0)} className="min-h-11 w-full min-w-0 appearance-none px-4 text-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
    <button type="button" className={iconButton} aria-label="Decrease capacity" disabled={value <= 1} onClick={() => onChange(value - 1)}><Icon name="minus" /></button>
    <button type="button" className={`${iconButton} border-l border-line`} aria-label="Increase capacity" onClick={() => onChange(value + 1)}><Icon name="plus" /></button>
  </div></div>;
}

function ProjectDialog({ onClose, onSave }: { onClose: () => void; onSave: (project: Project) => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [team, setTeam] = useState(teams[0]);
  const [capacity, setCapacity] = useState(5);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<Status>('Draft');
  const steps = ['Details', 'Options', 'Review'];
  const heading = useRef<HTMLHeadingElement>(null);
  const next = (n: number) => { setStep(n); requestAnimationFrame(() => heading.current?.focus()); };
  return <Dialog title="New project" subtitle="Add a sample record to the workspace." onClose={onClose}>
    <ol aria-label="Project creation progress" className="grid grid-cols-3 gap-2 px-5 sm:px-6">{steps.map((text, i) => <li key={text} aria-current={i === step ? 'step' : undefined} className={`flex items-center gap-2 border-t-2 py-3 text-sm ${i <= step ? 'border-brand' : 'border-line text-muted'}`}><span className="grid size-5 shrink-0 place-items-center rounded-full border border-current text-xs">{i < step ? '✓' : i + 1}</span>{text}</li>)}</ol>
    <form onSubmit={e => { e.preventDefault(); if (step < 2) next(step + 1); else onSave({ id: Date.now(), updated: Date.now(), name: name.trim(), team, capacity, note: note.trim(), status }); }}>
      <div className="min-h-[230px] space-y-4 px-5 pt-3 pb-6 sm:px-6">
        <h3 ref={heading} tabIndex={-1} className="font-heading font-semibold">{steps[step]}</h3>
        {step === 0 && <><label className="block"><span className={labelClass}>Project name</span><input className={field} required pattern={'.*\\S.*'} value={name} onChange={e => setName(e.target.value)} placeholder="Enter a project name" /></label><SelectField label="Team" options={teams} value={team} onChange={setTeam} /></>}
        {step === 1 && <><NumberField value={capacity} onChange={setCapacity} /><fieldset><legend className="text-sm text-muted">Initial status</legend><div className="flex flex-wrap gap-4">{(['Draft', 'Active'] as const).map(s => <label key={s} className="flex min-h-11 items-center gap-2 text-sm"><input className={checkbox} type="radio" name="initial-status" checked={status === s} onChange={() => setStatus(s)} />{s}</label>)}</div></fieldset><label className="block"><span className={`${labelClass} flex justify-between gap-3`}>Project notes <span>{note.length}/100</span></span><textarea className={`${field} min-h-20 py-3`} maxLength={100} value={note} onChange={e => setNote(e.target.value)} placeholder="Add optional notes" /></label></>}
        {step === 2 && <dl className="grid grid-cols-2 gap-4 border border-line bg-raised p-4 text-sm">{[['Project name', name], ['Team', team], ['Capacity', capacity], ['Status', status], ['Notes', note || 'None']].map(([key, value]) => <div key={key} className="min-w-0"><dt className="text-muted">{key}</dt><dd className="break-words">{value}</dd></div>)}</dl>}
      </div>
      <div className="grid grid-cols-2"><button type="button" className={`${action} min-h-14 bg-[#393939] text-white hover:bg-[#4c4c4c]`} onClick={() => step ? next(step - 1) : onClose()}>{step ? 'Back' : 'Cancel'}</button><button type="submit" className={`${primary} min-h-14`}>{step === 2 ? 'Save' : 'Next'}<Icon name="arrow" /></button></div>
    </form>
  </Dialog>;
}

type Preferences = { owner: string; email: string; notes: string; team: string; capacity: number; summary: boolean; alerts: boolean; layout: string; live: boolean };
const initialPreferences: Preferences = { owner: 'Demo user', email: '', notes: '', team: teams[0], capacity: 10, summary: true, alerts: true, layout: 'Standard', live: true };
function PreferencesForm({ initial, onSave, onCancel, fluid = false }: { initial: Preferences; onSave: (p: Preferences) => void; onCancel?: () => void; fluid?: boolean }) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');
  function change<K extends keyof Preferences>(key: K, value: Preferences[K]) { setDraft(p => ({ ...p, [key]: value })); }
  return <form noValidate onSubmit={e => {
    e.preventDefault();
    const values = new FormData(e.currentTarget);
    const owner = String(values.get('owner')).trim();
    const email = String(values.get('email')).trim();
    if (!owner) return setError('owner');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('email');
    if (!Number.isInteger(draft.capacity) || draft.capacity < 1) return setError('capacity');
    setError('');
    onSave({ ...draft, owner, email });
  }}>
    <div className={`grid gap-5 ${fluid ? 'px-5 pb-5 sm:px-6' : 'p-4 sm:p-5'} sm:grid-cols-2`} onChange={() => error && setError('')}>
      <Field name="owner" label="Workspace owner" defaultValue={initial.owner} required error={error === 'owner' ? 'Required field.' : undefined} />
      <Field name="email" type="email" label="Contact email (optional)" defaultValue={initial.email} placeholder="Enter email" error={error === 'email' ? 'Enter a valid email address.' : undefined} />
      <SelectField label="Default team" options={teams} value={draft.team} onChange={value => change('team', value)} />
      <div><NumberField value={draft.capacity} onChange={value => change('capacity', value)} />{error === 'capacity' && <p role="alert" className="mt-1 text-sm text-danger">Enter a whole number greater than zero.</p>}</div>
      <label className="block sm:col-span-2"><span className={`${labelClass} flex justify-between gap-3`}>Workspace notes <span>{draft.notes.length}/100</span></span><textarea className={`${field} min-h-[84px] py-3`} maxLength={100} value={draft.notes} onChange={e => change('notes', e.target.value)} placeholder="Add workspace notes" /></label>
      <fieldset><legend className="text-sm text-muted">Notifications</legend>
        {([['summary', 'Weekly summary'], ['alerts', 'Project updates']] as const).map(([key, text]) => <label key={key} className="flex min-h-11 items-center gap-2 text-sm"><input className={checkbox} type="checkbox" checked={draft[key]} onChange={e => change(key, e.target.checked)} />{text}</label>)}
      </fieldset>
      <fieldset><legend className="text-sm text-muted">Table density</legend>{['Standard', 'Comfortable'].map(layout => <label key={layout} className="flex min-h-11 items-center gap-2 text-sm"><input className={checkbox} type="radio" name={fluid ? 'dialog-density' : 'inline-density'} checked={draft.layout === layout} onChange={() => change('layout', layout)} />{layout}</label>)}</fieldset>
      <Toggle label="Live preview" checked={draft.live} onChange={value => change('live', value)} />
    </div>
    <div className={fluid ? 'grid grid-cols-2' : 'flex flex-wrap justify-end border-t border-line p-4'}>
      {onCancel && <button type="button" onClick={onCancel} className={`${action} bg-[#393939] text-white hover:bg-[#4c4c4c]`}>Cancel</button>}
      <button type="submit" className={primary}>Save preferences <Icon name="arrow" /></button>
    </div>
  </form>;
}

const tokenRows = [
  ['$background', 'Page canvas', '--background'], ['$layer-01', 'Panels and table rows', '--layer-01'], ['$layer-02', 'Nested surfaces', '--layer-02'],
  ['$field-01', 'Form input surface', '--field-01'], ['$text-primary', 'Headings and body copy', '--text-primary'], ['$text-secondary', 'Supporting text', '--text-secondary'],
] as const;
const tokenValues: Record<Theme, string[]> = {
  white: ['#FFFFFF', '#F4F4F4', '#FFFFFF', '#F4F4F4', '#161616', '#525252'],
  g10: ['#F4F4F4', '#FFFFFF', '#F4F4F4', '#FFFFFF', '#161616', '#525252'],
  g90: ['#262626', '#393939', '#525252', '#393939', '#F4F4F4', '#C6C6C6'],
  g100: ['#161616', '#262626', '#393939', '#262626', '#F4F4F4', '#C6C6C6'],
};
function Tokens({ theme }: { theme: Theme }) {
  return <section id="tokens" aria-labelledby="tokens-heading" className="scroll-mt-16 border border-line bg-layer">
    <header className="p-4"><h2 id="tokens-heading" className="text-xl leading-7">Live theme tokens</h2><p className="text-sm text-muted">Compare the colors in use.</p></header>
    <table className="w-full text-left text-sm">
      <thead className="bg-tablehead font-heading"><tr><th className="p-3">Token</th><th className="p-3">Value</th></tr></thead>
      <tbody>{tokenRows.map(([name, role, variable], i) => <tr key={name} className="border-t border-line"><th scope="row" className="p-3 font-normal"><code className="break-all text-xs">{name}</code><p className="mt-0.5 text-sm text-muted">{role}</p></th><td className="p-3"><span className="flex items-center gap-2 font-mono text-xs"><span className="size-4 shrink-0 border border-rule" style={{ backgroundColor: `var(${variable})` }} />{tokenValues[theme][i]}</span></td></tr>)}</tbody>
    </table>
  </section>;
}

const navigation = [
  { id: 'overview', name: 'Overview', icon: 'grid' },
  { id: 'projects', name: 'Projects', icon: 'folder' },
  { id: 'preferences', name: 'Form components', icon: 'sliders' },
  { id: 'tokens', name: 'Theme tokens', icon: 'layers' },
] as const;
type Section = (typeof navigation)[number]['id'];

export default function App() {
  const [theme, setTheme] = useState<Theme>('white');
  const [screen, setScreen] = useState<'dashboard' | 'login'>('dashboard');
  const [mobileNav, setMobileNav] = useState(false);
  const [desktopNav, setDesktopNav] = useState(true);
  const [section, setSection] = useState<Section>('overview');
  const [projects, setProjects] = useState(getProjects);
  const [preferences, setPreferences] = useState(initialPreferences);
  const [dialog, setDialog] = useState<'project' | 'preferences' | null>(null);
  const [notice, setNotice] = useState('');
  const [formVersion, setFormVersion] = useState(0);
  function navigate(next: Section) {
    setSection(next); setMobileNav(false);
    document.getElementById(next)?.scrollIntoView({ block: 'start' });
  }
  function switchScreen(next: 'dashboard' | 'login', email?: string) {
    if (email) { setPreferences(p => ({ ...p, email })); setFormVersion(v => v + 1); }
    setScreen(next); setSection('overview'); setMobileNav(false); setNotice(''); window.scrollTo(0, 0);
    requestAnimationFrame(() => document.getElementById('main')?.querySelector('h1')?.focus());
  }
  function savePreferences(p: Preferences) {
    setPreferences(p); setFormVersion(v => v + 1); setDialog(null); setNotice('Preferences saved for this preview.');
  }
  const counts = [['Total projects', projects.length, 'folder'], ['Active projects', projects.filter(p => p.status === 'Active').length, 'check'], ['In review', projects.filter(p => p.status === 'In review').length, 'layers']] as const;
  return <div data-theme={theme} className="min-h-dvh bg-canvas font-sans text-sm text-ink">
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-50 focus:bg-brand focus:p-3 focus:text-white">Skip to content</a>
    <header className="sticky top-0 z-30 flex min-h-12 items-center border-b border-line bg-canvas">
      {screen === 'dashboard' && <>
        <button type="button" aria-label={mobileNav ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileNav} aria-controls="workspace-nav" className={`${iconButton} size-12 md:hidden`} onClick={() => setMobileNav(!mobileNav)}><Icon name={mobileNav ? 'close' : 'menu'} /></button>
        <button type="button" aria-label={desktopNav ? 'Collapse navigation' : 'Expand navigation'} aria-expanded={desktopNav} aria-controls="workspace-nav" className={`${iconButton} hidden size-12 md:inline-grid`} onClick={() => setDesktopNav(!desktopNav)}><Icon name="menu" /></button>
      </>}
      <div className={`mr-auto flex min-w-0 items-center gap-2 ${screen === 'login' ? 'pl-4 sm:pl-6' : 'pr-2'}`}><span>IBM</span><span className="truncate font-heading font-semibold">Carbon Workspace</span></div>
      <nav aria-label="Screen" className="hidden items-stretch self-stretch border-l border-line sm:flex">
        {(['dashboard', 'login'] as const).map(item => <button key={item} type="button" aria-current={screen === item ? 'page' : undefined} onClick={() => screen !== item && switchScreen(item)} className={`border-b-2 px-4 capitalize hover:bg-hover ${screen === item ? 'border-brand text-ink' : 'border-transparent text-muted'}`}>{item}</button>)}
      </nav>
      <ThemeSelect theme={theme} setTheme={setTheme} />
      <button type="button" aria-label={screen === 'dashboard' ? 'Open login screen' : 'Open dashboard'} title={screen === 'dashboard' ? 'Open login screen' : 'Open dashboard'} onClick={() => switchScreen(screen === 'dashboard' ? 'login' : 'dashboard')} className={`${iconButton} size-12 border-l border-line sm:hidden`}><Icon name={screen === 'dashboard' ? 'logout' : 'grid'} /></button>
    </header>
    {screen === 'login' ? <Login onEnter={email => switchScreen('dashboard', email)} /> : <div className={`mx-auto min-h-[calc(100dvh-49px)] ${desktopNav ? 'md:grid md:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[224px_minmax(0,1fr)]' : ''}`}>
      <aside id="workspace-nav" className={`${mobileNav ? 'block' : 'hidden'} ${desktopNav ? 'md:block' : 'md:hidden'} fixed inset-y-[49px_0] left-0 z-20 w-64 overflow-auto border-r border-line bg-canvas md:sticky md:top-[49px] md:h-[calc(100dvh-49px)] md:w-auto`}>
        <div className="flex h-full flex-col pt-6">
          <p className="px-5 pb-3 font-mono text-xs tracking-wide text-muted">WORKSPACE</p>
          <nav aria-label="Workspace">{navigation.map(item => <button key={item.id} type="button" aria-current={section === item.id ? 'location' : undefined} onClick={() => navigate(item.id)} className={`flex min-h-11 w-full items-center gap-3 border-l-[3px] px-4 text-left font-heading font-semibold hover:bg-hover ${section === item.id ? 'border-brand bg-selected' : 'border-transparent text-muted'}`}><Icon name={item.icon} />{item.name}</button>)}</nav>
          <div className="mt-auto border-t border-line p-4"><p className="font-mono text-xs text-muted">FRONTEND PROTOTYPE</p><button type="button" onClick={() => switchScreen('login')} className="mt-1 flex min-h-11 items-center gap-3 text-muted hover:text-link"><Icon name="logout" /> Login screen</button></div>
        </div>
      </aside>
      {mobileNav && <button type="button" aria-label="Dismiss navigation" className="fixed inset-0 top-[49px] z-10 bg-black/40 md:hidden" onClick={() => setMobileNav(false)} />}
      <main id="main" className="min-w-0">
        <section id="overview" className="scroll-mt-12 border-b border-line px-4 pt-7 pb-6 sm:px-8 lg:px-10 lg:pt-9">
          <div className="mx-auto max-w-[1420px]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="mb-2 font-mono text-sm text-link">CARBON DESIGN SYSTEM / 02</p><h1 tabIndex={-1} className={titleClass}>Workspace dashboard</h1><p className="mt-2 text-base text-muted">Explore Carbon components across four color themes.</p></div>
              <button type="button" onClick={() => setDialog('preferences')} className={`${secondary} sm:mt-5`}>Workspace settings <Icon name="sliders" /></button>
            </div>
            <div className="mt-7"><div className="mb-2 flex flex-wrap items-center justify-between gap-1"><h2 className="font-heading font-semibold">Appearance</h2><span className="text-sm text-muted">Applies to both screens</span></div><ThemeOptions theme={theme} setTheme={setTheme} /></div>
          </div>
        </section>
        <div className="mx-auto max-w-[1500px] space-y-5 px-4 py-5 sm:px-8 lg:px-10">
          {notice && <div className="flex items-center justify-between gap-3 border-l-4 border-good bg-layer px-3"><span role="status">{notice}</span><button type="button" className={iconButton} aria-label="Dismiss message" onClick={() => setNotice('')}><Icon name="close" /></button></div>}
          <section aria-label="Project summary" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {counts.map(([label, value, icon]) => <article key={label} className="relative min-h-[104px] border border-line bg-layer p-4">
              <div className="flex items-center justify-between gap-2 text-muted"><h2>{label}</h2><Icon name={icon} /></div><p className="mt-2 font-display text-4xl leading-none font-light">{String(value).padStart(2, '0')}</p>
            </article>)}
          </section>
          <div className={preferences.layout === 'Comfortable' ? '[&_tbody_tr]:h-16' : ''}>
            <ProjectsTable projects={projects} onAdd={() => setDialog('project')} update={(ids, status) => { setProjects(list => list.map(p => ids.includes(p.id) ? { ...p, status, updated: Date.now() } : p)); setNotice(`${ids.length} ${ids.length === 1 ? 'project' : 'projects'} updated.`); }} />
          </div>
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <section id="preferences" aria-labelledby="form-heading" className="scroll-mt-16 border border-line bg-layer [--field-01:var(--field-02)]">
              <header className="border-b border-line p-4"><h2 id="form-heading" className="text-xl leading-7">Form components</h2><p className="text-sm text-muted">Try the fields and selection controls on a nested layer.</p></header>
              <PreferencesForm key={formVersion} initial={preferences} onSave={savePreferences} />
            </section>
            {preferences.live ? <Tokens theme={theme} /> : <section id="tokens" className="scroll-mt-16 border border-line bg-layer p-4"><h2 className="text-xl">Live theme tokens</h2><p className="mt-2 text-muted">Enable Live preview in Form components and save to show the token values.</p></section>}
          </div>
          <footer className="flex flex-wrap justify-between gap-2 border-t border-line py-3 text-sm text-muted"><span>Carbon component preview</span><span>Demo data resets on refresh</span></footer>
        </div>
      </main>
    </div>}
    {dialog === 'project' && <ProjectDialog onClose={() => setDialog(null)} onSave={project => { setProjects(list => [project, ...list]); setDialog(null); setNotice(`${project.name} was created.`); }} />}
    {dialog === 'preferences' && <Dialog title="Workspace settings" subtitle="Preferences apply to this preview session only." onClose={() => setDialog(null)}><div className="[--field-01:var(--field-02)]"><PreferencesForm initial={preferences} onSave={savePreferences} onCancel={() => setDialog(null)} fluid /></div></Dialog>}
  </div>;
}
