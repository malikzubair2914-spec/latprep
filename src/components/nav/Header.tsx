import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import Logo from '@/components/ui/Logo';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { primaryNav, moreGroups } from '@/lib/nav';
import { getCurrentUser, onAuthChange, logout as authLogout } from '@/lib/auth';
import type { SessionUser } from '@/lib/types';

export default function Header() {
  const [open, setOpen] = useState(false); // mobile
  const [moreOpen, setMoreOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [path, setPath] = useState('/');
  const moreRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    void getCurrentUser().then((u) => active && setUser(u));
    setPath(window.location.pathname);
    const unsub = onAuthChange((u) => {
      if (active) setUser(u);
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Close menus on outside click / escape
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setUserOpen(false);
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const isActive = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));

  async function handleLogout() {
    await authLogout();
    window.location.href = '/';
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <a href="/" aria-label="Home" className="shrink-0">
          <Logo />
        </a>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {primaryNav.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                'rounded-full px-3.5 py-2 text-sm font-medium transition',
                isActive(link.href)
                  ? 'bg-brand-500/12 text-brand-700 dark:text-brand-300'
                  : 'text-[color:var(--text)] hover:bg-ink-500/8',
              )}
            >
              {link.label}
            </a>
          ))}

          <div className="relative" ref={moreRef}>
            <button
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              aria-haspopup="true"
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition hover:bg-ink-500/8',
                moreOpen && 'bg-ink-500/8',
              )}
            >
              More
              <ChevronDown className={cn('size-4 transition-transform', moreOpen && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-1/2 top-full z-50 mt-2 w-[46rem] max-w-[92vw] -translate-x-1/2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-lift)]"
                >
                  <div className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
                    {moreGroups.map((group) => (
                      <div key={group.title}>
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400">
                          {group.title}
                        </p>
                        <ul className="space-y-0.5">
                          {group.links.map((l) => (
                            <li key={l.href + l.label}>
                              <a
                                href={l.href}
                                className="block rounded-lg px-2 py-1.5 text-sm transition hover:bg-ink-500/8"
                              >
                                <span className="font-medium">{l.label}</span>
                                {l.description && (
                                  <span className="block text-xs text-muted">{l.description}</span>
                                )}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right cluster */}
        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />

          {user ? (
            <div className="relative hidden lg:block" ref={userRef}>
              <button
                onClick={() => setUserOpen((v) => !v)}
                aria-expanded={userOpen}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] py-1.5 pl-1.5 pr-3 transition hover:bg-ink-500/8"
              >
                <span className="inline-flex size-7 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-28 truncate text-sm font-medium">{user.fullName.split(' ')[0]}</span>
                <ChevronDown className="size-4 text-muted" />
              </button>
              <AnimatePresence>
                {userOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[var(--shadow-lift)]"
                  >
                    <div className="border-b border-[var(--border)] px-3 py-2">
                      <p className="truncate text-sm font-semibold">{user.fullName}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <a href="/dashboard" className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-ink-500/8">
                      <LayoutDashboard className="size-4" /> Dashboard
                    </a>
                    {user.role === 'admin' && (
                      <a href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-ink-500/8">
                        <ShieldCheck className="size-4" /> Admin panel
                      </a>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-500/10 dark:text-red-400"
                    >
                      <LogOut className="size-4" /> Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Button href="/login" variant="ghost" size="sm">
                Login
              </Button>
              <Button href="/register" size="sm">
                Register
              </Button>
            </div>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(true)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border)] lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] lg:hidden"
          >
            <div className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="absolute right-0 top-0 h-full w-[88%] max-w-sm overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="mb-6 flex items-center justify-between">
                <Logo compact />
                <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-ink-500/8" aria-label="Close menu">
                  <X className="size-5" />
                </button>
              </div>

              {user && (
                <div className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <UserIcon className="size-4" /> {user.fullName}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button href="/dashboard" size="sm" full>
                      Dashboard
                    </Button>
                    {user.role === 'admin' && (
                      <Button href="/admin" size="sm" variant="outline" full>
                        Admin
                      </Button>
                    )}
                  </div>
                </div>
              )}

              <nav className="space-y-1" aria-label="Mobile">
                {primaryNav.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className="block rounded-lg px-3 py-2.5 font-medium hover:bg-ink-500/8"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>

              <div className="mt-6 space-y-5">
                {moreGroups.map((g) => (
                  <div key={g.title}>
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400">
                      {g.title}
                    </p>
                    <ul className="space-y-0.5">
                      {g.links.map((l) => (
                        <li key={l.href + l.label}>
                          <a href={l.href} className="block rounded-lg px-3 py-2 text-sm hover:bg-ink-500/8">
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                <ThemeToggle />
                {user ? (
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    <LogOut className="size-4" /> Log out
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button href="/login" variant="outline" size="sm">
                      Login
                    </Button>
                    <Button href="/register" size="sm">
                      Register
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
