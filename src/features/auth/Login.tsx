import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';

function Blueprint() {
  return (
    <svg aria-hidden="true" viewBox="0 0 540 420" className="w-full max-w-[540px]" fill="none">
      <defs>
        <pattern id="blueprint-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" stroke="currentColor" strokeOpacity=".23" />
        </pattern>
      </defs>
      <path d="M30 18h480v384H30z" fill="url(#blueprint-grid)" />
      <g stroke="currentColor" strokeWidth="1.3">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d="m79 170 191-99 191 99-191 99-191-99Z" transform={`translate(0 ${i * 25})`} opacity={1 - i * 0.14} />
        ))}
        <path d="M79 170v100m191-1v100m191-199v100M270 71v100M30 18v384M510 18v384M30 18h480M30 402h480" strokeOpacity=".48" strokeDasharray="4 6" />
        <path d="m154 170 116-60 116 60-116 60-116-60Z" fill="currentColor" fillOpacity=".18" />
        <path d="m214 170 56-29 56 29-56 29-56-29Z" fill="currentColor" fillOpacity=".36" />
        <path d="M270 71h105l28-26h65M461 270h30m-412 0H49M270 369v18" />
      </g>
      <g fill="currentColor">
        {[
          [79, 170],
          [270, 71],
          [461, 170],
          [270, 269],
          [79, 270],
          [461, 270],
          [270, 369],
          [468, 45],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />
        ))}
      </g>
    </svg>
  );
}

export function Login({ onEnter }: { onEnter: (email?: string) => void }) {
  const [error, setError] = useState('');

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email')).trim();
    const password = String(new FormData(e.currentTarget).get('password'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('email');
    if (!password.trim()) return setError('password');
    onEnter(email);
  }

  return (
    <main id="main" className="grid min-h-dvh lg:grid-cols-[1fr_1fr]">
      <section className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <div className="flex items-center gap-2">
          <span className="font-heading font-semibold text-text-primary">IBM</span>
          <span className="font-heading font-semibold text-text-primary">Carbon Workspace</span>
        </div>
        <div className="my-10 w-full max-w-[420px]">
          <h1 tabIndex={-1} className="font-display text-[clamp(2.3rem,5vw,3.375rem)] leading-[1.12] font-light tracking-[-0.035em] text-text-primary">
            Sign in
          </h1>
          <p className="mt-3 text-base text-text-secondary">Open your workspace.</p>
          <form onSubmit={submit} noValidate className="mt-8 grid gap-5" onChange={() => error && setError('')}>
            <TextField label="Email address" name="email" type="email" placeholder="name@example.com" required error={error === 'email' ? 'Enter a valid email address.' : undefined} />
            <TextField label="Password" name="password" type="password" placeholder="Enter a demo password" required error={error === 'password' ? 'Enter a demo password to continue.' : undefined} />
            <Button type="submit" size="lg" className="w-full">
              Sign in <Icon name="arrow" />
            </Button>
          </form>
          <Button variant="tertiary" onClick={() => onEnter()} className="mt-2">
            Continue to demo dashboard <Icon name="arrow" />
          </Button>
        </div>
        <p className="border-t border-border-subtle pt-4 text-sm text-text-secondary">Demo only. Use sample credentials; nothing is sent or stored.</p>
      </section>
      <section className="relative flex min-h-[400px] flex-col justify-between overflow-hidden border-t border-border-subtle bg-layer-01 p-6 sm:p-10 lg:border-t-0 lg:border-l">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4 font-mono text-sm text-text-secondary">
          <span>WORKSPACE</span>
          <span>FIG. 01</span>
        </div>
        <div className="relative grid place-items-center py-4 text-link">
          <Blueprint />
        </div>
        <div className="relative border-t border-border-subtle pt-5">
          <h2 className="font-display text-3xl font-light text-text-primary">Your workspace, your way.</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Appearance follows your device by default. After you sign in, open the account menu (top right) to choose System, Light, or Dark — it is saved for next time.
          </p>
        </div>
      </section>
    </main>
  );
}
