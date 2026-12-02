'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, ChefHat, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useReducedMotion } from '@/lib/hooks';
import { cn } from '@/lib/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { signIn, signOut, signUp } from '@/store/slices/authSlice';
import { pushToast } from '@/store/slices/uiSlice';
import type { Role } from '@/types';

interface AuthFormProps {
  mode?: 'login' | 'register';
  redirect?: string;
}

type FieldName = 'name' | 'email' | 'password';
type FieldErrors = Partial<Record<FieldName, string>>;

const STAFF_ROLES: Role[] = ['STAFF', 'WAITER', 'CHEF'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldProps {
  id: FieldName;
  label: string;
  type: 'text' | 'email' | 'password';
  value: string;
  autoComplete: string;
  placeholder: string;
  error?: string;
  onChange: (value: string) => void;
}

function Field({ id, label, type, value, autoComplete, placeholder, error, onChange }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs text-ash">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn('field mt-2', error && 'border-chili focus:border-chili')}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-chili">
          {error}
        </p>
      )}
    </div>
  );
}

export function AuthForm({ mode = 'login', redirect = '/rewards' }: AuthFormProps) {
  const registering = mode === 'register';
  const staff = redirect.startsWith('/staff');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const loading = useAppSelector((state) => state.auth.loading);
  const reduced = useReducedMotion();

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (registering && name.trim().length < 2) next.name = 'Use at least two characters.';
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    else if (registering && password.length < 8) next.password = 'Use at least eight characters.';
    return next;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate();
    setErrors(found);

    const first = Object.values(found)[0];
    if (first) {
      dispatch(pushToast({ tone: 'error', title: 'Check the form', detail: first }));
      return;
    }

    setServerError(null);

    try {
      const user = registering
        ? await dispatch(signUp({ name: name.trim(), email: email.trim(), password })).unwrap()
        : await dispatch(signIn({ email: email.trim(), password })).unwrap();

      if (staff && !STAFF_ROLES.includes(user.role)) {
        dispatch(signOut());
        setServerError('This account is not cleared for the staff board.');
        dispatch(pushToast({ tone: 'error', title: 'Guest account', detail: 'Use a staff account to open this board.' }));
        return;
      }

      dispatch(
        pushToast({
          tone: 'success',
          title: registering ? 'Account ready' : 'Welcome back',
          detail: `Signed in as ${user.name}`,
        }),
      );
      router.push(redirect);
    } catch (reason) {
      const detail = reason instanceof Error ? reason.message : 'The service did not respond. Try again.';
      setServerError(detail);
      dispatch(
        pushToast({
          tone: 'error',
          title: registering ? 'Could not create account' : 'Could not sign in',
          detail,
        }),
      );
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-12 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16 lg:pt-16">
      <section className="border-b border-line pb-9 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-12">
        <p className="flex items-center gap-2 text-xs text-ash">
          <span className={cn('h-1.5 w-1.5 rounded-full bg-saffron', !reduced && 'animate-pulseDot')} aria-hidden />
          {staff ? 'Staff side · the pass' : 'The pass · guest accounts'}
        </p>
        <h1 className="mt-5 max-w-xl font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
          {staff ? 'Service starts here.' : registering ? 'Take a seat at the pass.' : 'Good to have you back.'}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-ash">
          {staff
            ? 'Sign in with your staff credentials to open the live service board.'
            : registering
              ? 'One account keeps your orders, table games and rewards together.'
              : 'Sign in to check your table, your orders and your rewards.'}
        </p>

        <div className="ticket-rule my-8 max-w-sm" />

        <ul className="max-w-sm space-y-4 text-sm">
          {staff ? (
            <>
              <li className="flex items-start gap-3">
                <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-saffron" aria-hidden />
                <span className="text-ash">Keep every open ticket in one live order board.</span>
              </li>
              <li className="flex items-start gap-3">
                <ChefHat className="mt-0.5 h-4 w-4 shrink-0 text-mint" aria-hidden />
                <span className="text-ash">Hand tickets to kitchen and floor without a shout.</span>
              </li>
            </>
          ) : (
            <>
              <li className="flex items-start gap-3">
                <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-saffron" aria-hidden />
                <span className="text-ash">Pick up where your last table order left off.</span>
              </li>
              <li className="flex items-start gap-3">
                <ChefHat className="mt-0.5 h-4 w-4 shrink-0 text-mint" aria-hidden />
                <span className="text-ash">Turn waiting time into points with table games.</span>
              </li>
            </>
          )}
        </ul>
      </section>

      <section aria-label={registering ? 'Create an account' : 'Sign in'}>
        <div className="border border-line bg-panel px-5 py-6 shadow-ticket sm:px-7 sm:py-8">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl">{registering ? 'Create account' : 'Sign in'}</h2>
            <span className="font-display text-xs tabular-nums text-ash">01 / 02</span>
          </div>
          <div className="ticket-rule my-5" />

          <form noValidate onSubmit={(event) => void submit(event)} className="space-y-5">
            {registering && (
              <Field
                id="name"
                label="Your name"
                type="text"
                value={name}
                autoComplete="name"
                placeholder="Alex Rivera"
                error={errors.name}
                onChange={(value) => setName(value)}
              />
            )}
            <Field
              id="email"
              label="Email address"
              type="email"
              value={email}
              autoComplete="email"
              placeholder="you@example.com"
              error={errors.email}
              onChange={(value) => setEmail(value)}
            />
            <Field
              id="password"
              label="Password"
              type="password"
              value={password}
              autoComplete={registering ? 'new-password' : 'current-password'}
              placeholder={registering ? 'At least eight characters' : 'Your password'}
              error={errors.password}
              onChange={(value) => setPassword(value)}
            />

            {serverError && (
              <p role="alert" className="border border-chili/50 bg-chili/10 p-3 text-sm text-chili">
                {serverError}
              </p>
            )}

            <Button type="submit" size="lg" loading={loading} disabled={loading} className="w-full">
              {registering ? 'Create account' : 'Sign in'}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Button>
          </form>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-l-2 border-line pl-3 text-xs text-ash">
          <Link href={registering ? '/login' : '/register'} className="text-bone hover:text-saffron">
            {registering ? 'Already have an account? Sign in' : 'New to the pass? Create an account'}
          </Link>
          <Link href={staff ? '/login' : '/staff/login'} className="hover:text-saffron">
            {staff ? 'Guest sign in' : 'Staff sign in'}
          </Link>
        </div>
      </section>
    </main>
  );
}
