import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Alert, Field, Input } from '@/components/ui/primitives';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { login as authLogin, register as authRegister } from '@/lib/auth';

export interface AuthFormProps {
  mode: 'login' | 'register';
  redirectTo?: string;
}

export default function AuthForm(props: AuthFormProps) {
  return (
    <ToastProvider>
      <Form {...props} />
    </ToastProvider>
  );
}

function Form({ mode, redirectTo = '/dashboard' }: AuthFormProps) {
  const { toast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result =
        mode === 'register'
          ? await authRegister({ fullName, email, password })
          : await authLogin(email, password);

      if (!result.ok) {
        setError(result.error ?? 'Something went wrong.');
        return;
      }

      // Supabase email-confirmation flow: no session yet.
      if (result.needsEmailConfirmation) {
        toast({
          title: 'Confirm your email',
          description: 'Check your inbox to activate your account, then log in.',
          tone: 'success',
        });
        window.location.href = '/login';
        return;
      }

      toast({
        title: mode === 'register' ? 'Account created' : 'Welcome back',
        description: result.user?.fullName,
        tone: 'success',
      });
      // Role comes from the database profile — never from client state.
      window.location.href = result.user?.role === 'admin' ? '/admin' : redirectTo;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <Alert tone="danger">{error}</Alert>}

      {mode === 'register' && (
        <Field label="Full name" htmlFor="fullName">
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              id="fullName"
              className="pl-9"
              placeholder="Ayesha Khan"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>
        </Field>
      )}

      <Field label="Email address" htmlFor="email">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input
            id="email"
            type="email"
            className="pl-9"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>
      </Field>

      <Field label="Password" htmlFor="password" hint={mode === 'register' ? 'At least 8 characters.' : undefined}>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input
            id="password"
            type={showPw ? 'text' : 'password'}
            className="pl-9 pr-10"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
            aria-label={showPw ? 'Hide password' : 'Show password'}
          >
            {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>

      {/* Cloudflare Turnstile mounts here when PUBLIC_TURNSTILE_SITE_KEY is set */}
      <div id="turnstile-container" />

      {mode === 'login' && (
        <div className="text-right">
          <a href="/forgot-password" className="text-sm text-muted hover:text-brand-600">
            Forgot password?
          </a>
        </div>
      )}

      <Button type="submit" full size="lg" loading={loading}>
        {mode === 'register' ? 'Create account' : 'Log in'}
      </Button>

      <p className="text-center text-sm text-muted">
        {mode === 'register' ? (
          <>
            Already have an account?{' '}
            <a href="/login" className="font-semibold text-brand-600 dark:text-brand-400">
              Log in
            </a>
          </>
        ) : (
          <>
            New to LATPrep?{' '}
            <a href="/register" className="font-semibold text-brand-600 dark:text-brand-400">
              Create an account
            </a>
          </>
        )}
      </p>
    </form>
  );
}
