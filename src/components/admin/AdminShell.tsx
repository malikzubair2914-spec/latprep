import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Award,
  BookOpen,
  ClipboardList,
  Download,
  FileText,
  Gauge,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Pencil,
  Plus,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  FileQuestion,
  Newspaper,
  Mail,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Card, CardBody, Field, Input, Pill, Select, Textarea } from '@/components/ui/primitives';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { getCurrentUser } from '@/lib/auth';
import { subjects } from '@/lib/data/subjects';
import { lessons } from '@/lib/data/lessons';
import { questions } from '@/lib/data/questions';
import { pastPapers } from '@/lib/data/papers';
import { mockExams } from '@/lib/data/mock';
import { essays, personalStatements } from '@/lib/data/written';
import { latUpdates, faqs } from '@/lib/data/misc';
import { badges } from '@/lib/data/badges';
import { listUsers } from '@/lib/store';
import type { Question, SessionUser } from '@/lib/types';

export type AdminSection =
  | 'overview'
  | 'questions'
  | 'subjects'
  | 'lessons'
  | 'papers'
  | 'written'
  | 'updates'
  | 'badges'
  | 'faqs'
  | 'users'
  | 'enquiries'
  | 'settings';

const navItems: { id: AdminSection; label: string; icon: typeof Gauge }[] = [
  { id: 'overview', label: 'Overview', icon: Gauge },
  { id: 'questions', label: 'Question bank', icon: FileQuestion },
  { id: 'subjects', label: 'Subjects & marks', icon: BookOpen },
  { id: 'lessons', label: 'Lessons', icon: ClipboardList },
  { id: 'papers', label: 'Past papers & mocks', icon: FileText },
  { id: 'written', label: 'Written prep', icon: Pencil },
  { id: 'updates', label: 'LAT updates', icon: Newspaper },
  { id: 'badges', label: 'Badges', icon: Award },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'users', label: 'Students', icon: Users },
  { id: 'enquiries', label: 'Enquiries', icon: Mail },
  { id: 'settings', label: 'Settings & SEO', icon: Settings },
];

export default function AdminShell({ section = 'overview' }: { section?: AdminSection }) {
  return (
    <ToastProvider>
      <Shell section={section} />
    </ToastProvider>
  );
}

function Shell({ section }: { section: AdminSection }) {
  const { toast } = useToast();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [users, setUsers] = useState<SessionUser[]>([]);

  useEffect(() => {
    let active = true;
    void (async () => {
      // Role is resolved from the database (profiles table) via Supabase Auth,
      // or from the local demo store when Supabase is not configured.
      const me = await getCurrentUser();
      let list: SessionUser[] = listUsers();
      if (supabase) {
        const { data } = await supabase
          .from('profiles')
          .select('id, email, full_name, role, created_at')
          .order('created_at', { ascending: false });
        if (data) {
          list = data.map((r: any) => ({
            id: r.id,
            email: r.email ?? '',
            fullName: r.full_name ?? '',
            role: r.role === 'student' ? 'student' : 'admin',
            createdAt: r.created_at,
          }));
        }
      }
      if (!active) return;
      setAllowed(me?.role === 'admin');
      setUsers(list);
    })();
    return () => {
      active = false;
    };
  }, []);

  if (allowed === null) return null;

  if (!allowed) {
    return (
      <Card>
        <CardBody className="flex flex-col items-center gap-3 py-16 text-center">
          <Lock className="size-10 text-muted" />
          <h2 className="text-xl font-bold">Administrator access only</h2>
          <p className="max-w-md text-sm text-muted">
            This area requires an administrator account. Log in with the seeded admin credentials or connect Supabase
            Authentication and assign the <code>admin</code> role.
          </p>
          <div className="mt-2 flex gap-3">
            <Button href="/login">Log in</Button>
            <Button href="/" variant="ghost">
              Back home
            </Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_1fr]">
      {/* Sidebar */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Card>
          <CardBody className="p-3">
            <div className="mb-2 flex items-center gap-2 px-2 py-1.5">
              <ShieldCheck className="size-5 text-brand-500" />
              <span className="text-sm font-bold">Admin panel</span>
            </div>
            <nav className="space-y-0.5">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.id === 'overview' ? '/admin' : `/admin/${item.id}`}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition',
                    section === item.id ? 'bg-brand-500/12 font-semibold text-brand-700 dark:text-brand-300' : 'hover:bg-ink-500/8',
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </a>
              ))}
            </nav>
            <a
              href="/dashboard"
              className="mt-2 flex items-center gap-2.5 border-t border-[var(--border)] px-3 pb-1 pt-3 text-sm font-semibold hover:underline"
            >
              <LayoutDashboard className="size-4" />
              Student dashboard
            </a>
          </CardBody>
        </Card>

        {!isSupabaseConfigured && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
            <p className="font-semibold">Local demo mode</p>
            <p className="mt-1 text-muted">
              Supabase is not connected. Edits are kept in this browser. Add your project keys to <code>.env</code> and
              run the SQL in <code>/supabase</code> for live persistence.
            </p>
          </div>
        )}
      </aside>

      {/* Content */}
      <div className="min-w-0">
        {section === 'overview' && <Overview users={users} />}
        {section === 'questions' && <QuestionsAdmin />}
        {section === 'subjects' && <SubjectsAdmin />}
        {section === 'lessons' && <LessonsAdmin />}
        {section === 'papers' && <PapersAdmin />}
        {section === 'written' && <WrittenAdmin />}
        {section === 'updates' && <UpdatesAdmin />}
        {section === 'badges' && <BadgesAdmin />}
        {section === 'faqs' && <FaqsAdmin />}
        {section === 'users' && <UsersAdmin users={users} />}
        {section === 'enquiries' && <EnquiriesAdmin />}
        {section === 'settings' && <SettingsAdmin />}
      </div>
    </div>
  );
}

/* ── Overview ─────────────────────────────────────────────────── */
function Overview({ users }: { users: SessionUser[] }) {
  const stats = [
    { label: 'Questions', value: questions.length },
    { label: 'Lessons', value: lessons.length },
    { label: 'Subjects', value: subjects.length },
    { label: 'Past papers', value: pastPapers.length },
    { label: 'Mock exams', value: mockExams.length },
    { label: 'Essays', value: essays.length },
    { label: 'Registered users', value: users.length },
    { label: 'Badges', value: badges.length },
  ];
  return (
    <div className="space-y-6">
      <Header title="Overview" subtitle="Platform content and activity at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardBody>
              <p className="text-xs text-muted">{s.label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">{s.value}</p>
            </CardBody>
          </Card>
        ))}
      </div>
      <Card>
        <CardBody>
          <h3 className="font-bold">Recently registered students</h3>
          <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
            {users.slice(-5).reverse().map((u) => (
              <li key={u.id} className="flex items-center justify-between py-2.5">
                <span>{u.fullName}</span>
                <span className="text-muted">{u.email}</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}

/* ── Questions ────────────────────────────────────────────────── */
interface EditableQuestion extends Question {}

function useLocalList<T>(key: string, seed: T[]) {
  const [items, setItems] = useState<T[]>(() => seed);
  function persist(next: T[]) {
    setItems(next);
    try {
      localStorage.setItem(`latprep:admin:${key}`, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  return [items, persist] as const;
}

/* Database rows use snake_case column names. */
function fromRow(r: any): EditableQuestion {
  return {
    id: r.id,
    subjectId: r.subject_id,
    chapterId: r.chapter_id ?? undefined,
    topicId: r.topic_id ?? undefined,
    difficulty: r.difficulty,
    statement: r.statement,
    options: r.options,
    correctIndex: r.correct_index,
    explanation: r.explanation ?? '',
  };
}

function toRow(q: EditableQuestion) {
  return {
    id: q.id,
    subject_id: q.subjectId,
    // Left out when unknown, so an update or CSV import keeps the stored link.
    ...(q.chapterId ? { chapter_id: q.chapterId } : {}),
    ...(q.topicId ? { topic_id: q.topicId } : {}),
    difficulty: q.difficulty,
    statement: q.statement,
    options: q.options,
    correct_index: q.correctIndex,
    explanation: q.explanation,
  };
}

function QuestionsAdmin() {
  const { toast } = useToast();
  const [items, setItems] = useLocalList<EditableQuestion>('questions', supabase ? [] : questions);
  const [q, setQ] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [editing, setEditing] = useState<EditableQuestion | null>(null);

  const filtered = useMemo(
    () =>
      items.filter(
        (it) =>
          (!subjectFilter || it.subjectId === subjectFilter) &&
          (!q || it.statement.toLowerCase().includes(q.toLowerCase())),
      ),
    [items, q, subjectFilter],
  );

  // With Supabase connected, the database is the source of truth.
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase
      .from('questions')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) toast({ title: `Could not load questions: ${error.message}`, tone: 'warning' });
        else setItems((data ?? []).map(fromRow));
      });
    return () => {
      active = false;
    };
  }, []);

  async function store(list: EditableQuestion[]) {
    if (!supabase) return true;
    const { error } = await supabase.from('questions').upsert(list.map(toRow), { defaultToNull: false });
    if (error) toast({ title: `Not saved: ${error.message}`, tone: 'warning' });
    return !error;
  }

  async function save() {
    if (!editing) return;
    if (!editing.statement.trim() || editing.options.some((o) => !o.trim())) {
      toast({ title: 'Fill in the question and all four options', tone: 'warning' });
      return;
    }
    const exists = items.some((i) => i.id === editing.id);
    if (!(await store([editing]))) return;
    const next = exists ? items.map((i) => (i.id === editing.id ? editing : i)) : [editing, ...items];
    setItems(next);
    setEditing(null);
    toast({ title: exists ? 'Question updated' : 'Question added', tone: 'success' });
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this question permanently?')) return;
    if (supabase) {
      const { error } = await supabase.from('questions').delete().eq('id', id);
      if (error) {
        toast({ title: `Not deleted: ${error.message}`, tone: 'warning' });
        return;
      }
    }
    setItems(items.filter((i) => i.id !== id));
    toast({ title: 'Question deleted', tone: 'info' });
  }

  function exportCsv() {
    const header = 'id,subject_id,difficulty,statement,option_a,option_b,option_c,option_d,correct_index,explanation';
    const rows = filtered.map((it) =>
      [it.id, it.subjectId, it.difficulty, it.statement, ...it.options, it.correctIndex, it.explanation]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(','),
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'latprep-questions.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function importCsv(file: File) {
    const reader = new FileReader();
    reader.onload = async () => {
      const text = String(reader.result);
      const lines = text.split(/\r?\n/).filter(Boolean);
      const imported: EditableQuestion[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].match(/("([^"]|"")*"|[^,]*)/g)?.map((c) => c.replace(/^"|"$/g, '').replace(/""/g, '"')) ?? [];
        if (cols.length < 10) continue;
        imported.push({
          id: cols[0] || `q-imp-${Date.now()}-${i}`,
          subjectId: cols[1],
          difficulty: (cols[2] as EditableQuestion['difficulty']) || 'medium',
          statement: cols[3],
          options: [cols[4], cols[5], cols[6], cols[7]],
          correctIndex: Math.min(3, Math.max(0, Number(cols[8]) || 0)),
          explanation: cols[9] ?? '',
        });
      }
      if (imported.length) {
        if (!(await store(imported))) return;
        setItems([...imported, ...items.filter((i) => !imported.some((n) => n.id === i.id))]);
        toast({ title: `${imported.length} questions imported`, tone: 'success' });
      } else {
        toast({ title: 'No valid rows found', tone: 'warning' });
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-5">
      <Header
        title="Question bank"
        subtitle={`${items.length} questions`}
        action={
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] px-4 text-sm font-semibold hover:bg-ink-500/8">
              <Upload className="size-4" /> Import CSV
              <input type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])} />
            </label>
            <Button variant="outline" onClick={exportCsv}>
              <Download className="size-4" /> Export
            </Button>
            <Button
              onClick={() =>
                setEditing({
                  id: `q-new-${Date.now()}`,
                  subjectId: subjects[0].id,
                  difficulty: 'medium',
                  statement: '',
                  options: ['', '', '', ''],
                  correctIndex: 0,
                  explanation: '',
                })
              }
            >
              <Plus className="size-4" /> New question
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input placeholder="Search statements…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <Select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="max-w-56">
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface-muted)] text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">Statement</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3">Answer</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 100).map((it) => (
                <tr key={it.id} className="border-t border-[var(--border)]">
                  <td className="max-w-md px-4 py-3">{it.statement}</td>
                  <td className="px-4 py-3 text-muted">{subjects.find((s) => s.id === it.subjectId)?.name}</td>
                  <td className="px-4 py-3">
                    <Pill tone={it.difficulty === 'easy' ? 'success' : it.difficulty === 'hard' ? 'danger' : 'warning'}>{it.difficulty}</Pill>
                  </td>
                  <td className="px-4 py-3 font-semibold">{String.fromCharCode(65 + it.correctIndex)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setEditing(it)} className="rounded-lg p-2 hover:bg-ink-500/10" aria-label="Edit">
                        <Pencil className="size-4" />
                      </button>
                      <button onClick={() => remove(it.id)} className="rounded-lg p-2 text-red-600 hover:bg-red-500/10" aria-label="Delete">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing && items.some((i) => i.id === editing.id) ? 'Edit question' : 'New question'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={save}>
              <Save className="size-4" /> Save
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <Field label="Statement">
              <Textarea value={editing.statement} onChange={(e) => setEditing({ ...editing, statement: e.target.value })} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Subject">
                <Select value={editing.subjectId} onChange={(e) => setEditing({ ...editing, subjectId: e.target.value })}>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Difficulty">
                <Select value={editing.difficulty} onChange={(e) => setEditing({ ...editing, difficulty: e.target.value as Question['difficulty'] })}>
                  <option value="easy">easy</option>
                  <option value="medium">medium</option>
                  <option value="hard">hard</option>
                </Select>
              </Field>
            </div>
            {editing.options.map((opt, i) => (
              <Field key={i} label={`Option ${String.fromCharCode(65 + i)}`}>
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correct"
                    checked={editing.correctIndex === i}
                    onChange={() => setEditing({ ...editing, correctIndex: i })}
                    className="size-4 accent-brand-500"
                    aria-label={`Mark option ${String.fromCharCode(65 + i)} correct`}
                  />
                  <Input
                    value={opt}
                    onChange={(e) => {
                      const options = [...editing.options];
                      options[i] = e.target.value;
                      setEditing({ ...editing, options });
                    }}
                  />
                </div>
              </Field>
            ))}
            <Field label="Explanation">
              <Textarea value={editing.explanation} onChange={(e) => setEditing({ ...editing, explanation: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ── Subjects ─────────────────────────────────────────────────── */
function SubjectsAdmin() {
  const { toast } = useToast();
  const [items, setItems] = useLocalList('subjects', subjects);
  const total = items.reduce((s, i) => s + i.marks, 0);
  return (
    <div className="space-y-5">
      <Header title="Subjects & marks" subtitle={`Total MCQ marks: ${total} (target 75)`} />
      <Card>
        <CardBody>
          <div className="space-y-3">
            {items.map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3">
                <span className="w-40 font-medium">{s.name}</span>
                <Input
                  type="number"
                  className="max-w-24"
                  value={s.marks}
                  onChange={(e) => setItems(items.map((i) => (i.id === s.id ? { ...i, marks: Number(e.target.value) } : i)))}
                />
                <span className="text-xs text-muted">marks</span>
                <Input
                  className="flex-1"
                  value={s.tagline}
                  onChange={(e) => setItems(items.map((i) => (i.id === s.id ? { ...i, tagline: e.target.value } : i)))}
                />
              </div>
            ))}
          </div>
          <Button className="mt-4" onClick={() => toast({ title: 'Subjects saved', description: 'Marks distribution updated.', tone: 'success' })}>
            <Save className="size-4" /> Save changes
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}

/* ── Lessons ──────────────────────────────────────────────────── */
function LessonsAdmin() {
  const { toast } = useToast();
  const [items, setItems] = useLocalList('lessons', lessons);
  return (
    <div className="space-y-5">
      <Header title="Lessons" subtitle={`${items.length} lessons · ${items.filter((l) => l.published).length} published`} />
      <Card>
        <div className="max-h-[32rem] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-[var(--surface-muted)] text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">Lesson</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((l) => (
                <tr key={l.id} className="border-t border-[var(--border)]">
                  <td className="px-4 py-3">{l.title}</td>
                  <td className="px-4 py-3 text-muted">{subjects.find((s) => s.id === l.subjectId)?.name}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        setItems(items.map((i) => (i.id === l.id ? { ...i, published: !i.published } : i)));
                        toast({ title: l.published ? 'Lesson unpublished' : 'Lesson published', tone: 'info' });
                      }}
                      className={cn('rounded-full px-3 py-1 text-xs font-semibold', l.published ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-ink-500/10 text-muted')}
                    >
                      {l.published ? 'Published' : 'Draft'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ── Papers & mocks ───────────────────────────────────────────── */
function PapersAdmin() {
  return (
    <div className="space-y-5">
      <Header title="Past papers & mock exams" subtitle="Assessments available to students." />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardBody>
            <h3 className="font-bold">Past papers</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {pastPapers.map((p) => (
                <li key={p.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2">
                  <span>{p.title}</span>
                  <Pill tone="neutral">{p.questionCount} Qs</Pill>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <h3 className="font-bold">Mock exams</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {mockExams.map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2">
                  <span>{m.title}</span>
                  <Pill tone="brand">{m.questionIds.length} Qs</Pill>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

/* ── Written ──────────────────────────────────────────────────── */
function WrittenAdmin() {
  return (
    <div className="space-y-5">
      <Header title="Written preparation" subtitle="Essays and personal statements." />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardBody>
            <h3 className="font-bold">Essays ({essays.length})</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {essays.map((e) => (
                <li key={e.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2">
                  <span>{e.title}</span>
                  <Pill tone="neutral">{e.language}</Pill>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <h3 className="font-bold">Personal statements ({personalStatements.length})</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {personalStatements.map((p) => (
                <li key={p.id} className="rounded-lg border border-[var(--border)] px-3 py-2">
                  {p.title}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

/* ── Updates ──────────────────────────────────────────────────── */
function UpdatesAdmin() {
  return (
    <div className="space-y-5">
      <Header title="LAT updates" subtitle="Announcements and blog posts." />
      <Card>
        <CardBody>
          <ul className="divide-y divide-[var(--border)]">
            {latUpdates.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium">{u.title}</p>
                  <p className="text-xs text-muted">{u.date} · {u.category}</p>
                </div>
                {u.pinned && <Pill tone="gold">Pinned</Pill>}
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}

/* ── Badges ───────────────────────────────────────────────────── */
function BadgesAdmin() {
  return (
    <div className="space-y-5">
      <Header title="Badges & achievements" subtitle={`${badges.length} badges configured.`} />
      <Card>
        <CardBody>
          <ul className="grid gap-3 sm:grid-cols-2">
            {badges.map((b) => (
              <li key={b.id} className="flex items-center justify-between rounded-xl border border-[var(--border)] p-3 text-sm">
                <div>
                  <p className="font-semibold">{b.name}</p>
                  <p className="text-xs text-muted">{b.requirement}</p>
                </div>
                <Pill tone={b.tier === 'platinum' ? 'brand' : b.tier === 'gold' ? 'gold' : 'neutral'}>{b.tier}</Pill>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}

/* ── FAQs ─────────────────────────────────────────────────────── */
function FaqsAdmin() {
  return (
    <div className="space-y-5">
      <Header title="FAQs" subtitle={`${faqs.length} entries.`} />
      <Card>
        <CardBody>
          <ul className="divide-y divide-[var(--border)]">
            {faqs.map((f) => (
              <li key={f.id} className="py-3">
                <p className="text-sm font-semibold">{f.question}</p>
                <p className="mt-1 text-sm text-muted">{f.answer}</p>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}

/* ── Users ────────────────────────────────────────────────────── */
function UsersAdmin({ users }: { users: SessionUser[] }) {
  return (
    <div className="space-y-5">
      <Header title="Students" subtitle={`${users.length} registered accounts.`} />
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface-muted)] text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-[var(--border)]">
                  <td className="px-4 py-3">{u.fullName}</td>
                  <td className="px-4 py-3 text-muted">{u.email}</td>
                  <td className="px-4 py-3">
                    <Pill tone={u.role === 'admin' ? 'brand' : 'neutral'}>{u.role}</Pill>
                  </td>
                  <td className="px-4 py-3 text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ── Enquiries ────────────────────────────────────────────────── */
function EnquiriesAdmin() {
  const [items, setItems] = useState<{ name: string; email: string; subject?: string; message: string; created_at: string }[]>([]);
  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem('latprep:enquiries') ?? '[]'));
    } catch {
      setItems([]);
    }
  }, []);
  return (
    <div className="space-y-5">
      <Header title="Contact enquiries" subtitle="Messages submitted through the contact form." />
      <Card>
        <CardBody>
          {items.length === 0 ? (
            <p className="text-sm text-muted">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {items.map((e, i) => (
                <li key={i} className="py-3">
                  <p className="text-sm font-semibold">
                    {e.name} · <span className="font-normal text-muted">{e.email}</span>
                  </p>
                  {e.subject && <p className="text-xs text-muted">Subject: {e.subject}</p>}
                  <p className="mt-1 text-sm">{e.message}</p>
                  <p className="mt-1 text-xs text-muted">{new Date(e.created_at).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

/* ── Settings ─────────────────────────────────────────────────── */
function SettingsAdmin() {
  const { toast } = useToast();
  const [brandName, setBrandName] = useState('LATPrep');
  const [tagline, setTagline] = useState('Free LAT Test Preparation');
  const [siteUrl, setSiteUrl] = useState('https://latprep.pk');
  const [defaultDesc, setDefaultDesc] = useState(
    'Free Law Admission Test (LAT) preparation: lessons, MCQs, mock exams, past papers and analytics.',
  );

  return (
    <div className="space-y-5">
      <Header title="Settings & SEO" subtitle="Brand, metadata and integration configuration." />
      <Card>
        <CardBody className="space-y-4">
          <h3 className="font-bold">Brand</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Brand name">
              <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} />
            </Field>
            <Field label="Tagline">
              <Input value={tagline} onChange={(e) => setTagline(e.target.value)} />
            </Field>
          </div>
          <h3 className="pt-2 font-bold">SEO defaults</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Site URL" hint="Used for canonical URLs and the sitemap.">
              <Input value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} />
            </Field>
            <Field label="Default meta description">
              <Input value={defaultDesc} onChange={(e) => setDefaultDesc(e.target.value)} />
            </Field>
          </div>
          <h3 className="pt-2 font-bold">Integrations</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center justify-between rounded-xl border border-[var(--border)] px-3 py-2">
              <span>Supabase</span>
              <Pill tone={isSupabaseConfigured ? 'success' : 'warning'}>{isSupabaseConfigured ? 'Connected' : 'Not configured'}</Pill>
            </li>
            <li className="flex items-center justify-between rounded-xl border border-[var(--border)] px-3 py-2">
              <span>Cloudflare Turnstile</span>
              <Pill tone="neutral">Set via PUBLIC_TURNSTILE_SITE_KEY</Pill>
            </li>
          </ul>
          <Button onClick={() => toast({ title: 'Settings saved', description: 'Configuration updated (local demo).', tone: 'success' })}>
            <Save className="size-4" /> Save settings
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}

/* ── Shared header ────────────────────────────────────────────── */
function Header({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <LayoutDashboard className="size-5 text-brand-500" /> {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
