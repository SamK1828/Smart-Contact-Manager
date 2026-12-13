import {
  ArrowDownAZ,
  ArrowLeft,
  ArrowRight,
  BookUser,
  Check,
  ChevronDown,
  CircleHelp,
  ContactRound,
  Heart,
  LoaderCircle,
  LogOut,
  Mail,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Tag,
  UserRound,
  X,
} from "lucide-react";
import {
  createContext,
  type FormEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { api, refreshCsrfToken } from "./api";
import type { ApiError, Contact, ContactForm, User } from "./types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  authError: string;
  refreshAuth: () => Promise<User | null>;
  setUser: (user: User | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthContext.");
  }
  return context;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    setAuthError("");
    try {
      await refreshCsrfToken();
      const currentUser = await api.currentUser();
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      if ((error as ApiError).status === 401) {
        setUser(null);
        return null;
      }
      console.error("Could not load the current account.", error);
      setAuthError("The backend could not verify your session. Check that it is running, then retry.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const auth = useMemo(
    () => ({ user, loading, authError, refreshAuth, setUser }),
    [user, loading, authError, refreshAuth],
  );

  return (
    <AuthContext.Provider value={auth}>
      {loading ? <LoadingScreen /> : authError
        ? <LoadFailure
            title="Couldn't verify your session"
            message={authError}
            onRetry={() => void refreshAuth()}
          />
        : <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contacts" element={<RequireAuth><AppShell><ContactsPage /></AppShell></RequireAuth>} />
            <Route path="/contacts/new" element={<RequireAuth><AppShell><ContactEditor /></AppShell></RequireAuth>} />
            <Route path="/contacts/:contactId/edit" element={<RequireAuth><AppShell><ContactEditor /></AppShell></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><AppShell><ProfilePage /></AppShell></RequireAuth>} />
            <Route path="/settings" element={<RequireAuth><AppShell><SettingsPage /></AppShell></RequireAuth>} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>}
    </AuthContext.Provider>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f7f4] text-emerald-800">
      <LoaderCircle className="animate-spin" size={28} aria-label="Loading" />
    </div>
  );
}

function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-3 font-semibold tracking-tight ${inverse ? "text-white" : "text-slate-950"}`}>
      <span className="grid size-10 place-items-center rounded-2xl bg-emerald-800 text-lg font-bold text-white shadow-sm">S</span>
      <span className="text-xl">smart<span className={inverse ? "text-emerald-200" : "text-emerald-700"}>contacts</span></span>
    </Link>
  );
}

function HomePage() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/contacts" replace />;
  return (
    <div className="min-h-screen overflow-hidden bg-[#f6f7f4]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Brand />
        <nav className="flex items-center gap-2 sm:gap-4">
          <Link className="hidden px-3 py-2 text-sm font-medium text-slate-600 hover:text-emerald-800 sm:inline-flex" to="/about">About</Link>
          <Link className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white" to="/login">Sign in</Link>
          <Link className="rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900" to="/signup">Create account</Link>
        </nav>
      </header>
      <main className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-28 lg:pt-20">
        <section>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">
            <Sparkles size={15} /> A calmer way to stay connected
          </div>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.06] tracking-[-0.06em] text-slate-950 sm:text-6xl lg:text-7xl">
            Your people, <span className="text-emerald-700">all in one place.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
            Save the details that matter and find the right person whenever you need them.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/signup" className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-6 py-3.5 font-semibold text-white shadow-lg shadow-emerald-900/10 transition hover:-translate-y-0.5 hover:bg-emerald-900">
              Get started <ArrowRight size={18} />
            </Link>
            <Link to="/about" className="rounded-full border border-slate-200 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-800">Explore the app</Link>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm text-slate-500">
            <span className="size-2 rounded-full bg-emerald-500" /> Private by design. Your contacts belong to you.
          </div>
        </section>
        <section className="relative mx-auto w-full max-w-xl" aria-label="Contact list preview">
          <div className="absolute -left-8 top-12 size-40 rounded-full bg-emerald-100/70 blur-3xl" />
          <div className="absolute -bottom-8 right-0 size-48 rounded-full bg-amber-100/70 blur-3xl" />
          <div className="relative rounded-[2rem] border border-white bg-white/80 p-5 shadow-[0_35px_90px_-40px_rgba(24,56,43,0.35)] backdrop-blur sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div><p className="text-xs font-semibold uppercase tracking-[0.15em] text-emerald-700">Your address book</p><h2 className="mt-1 text-xl font-semibold text-slate-900">A few familiar faces</h2></div>
              <div className="grid size-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><ContactRound size={21} /></div>
            </div>
            <div className="mt-5 space-y-3">
              <PreviewContact initials="CR" name="Casey Rivera" detail="Design partner · Northstar" tags={["work", "client"]} color="bg-violet-100 text-violet-700" />
              <PreviewContact initials="MC" name="Morgan Chen" detail="Book club organizer" tags={["personal"]} color="bg-amber-100 text-amber-700" />
              <PreviewContact initials="AJ" name="Alex Johnson" detail="Product lead · Fieldnote" tags={["work"]} color="bg-sky-100 text-sky-700" />
            </div>
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#f4f7f3] px-4 py-3 text-sm">
              <span className="text-slate-500">A little more organized</span><span className="inline-flex items-center gap-1 font-semibold text-emerald-800"><Heart size={15} fill="currentColor" /> 3 favorites</span>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-200/70 px-5 py-6 text-center text-sm text-slate-500">Keep the people who matter, close.</footer>
    </div>
  );
}

function PreviewContact({ initials, name, detail, tags, color }: { initials: string; name: string; detail: string; tags: string[]; color: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3.5">
      <div className={`grid size-11 shrink-0 place-items-center rounded-2xl text-sm font-bold ${color}`}>{initials}</div>
      <div className="min-w-0 flex-1"><div className="font-semibold text-slate-900">{name}</div><div className="truncate text-sm text-slate-500">{detail}</div></div>
      <div className="hidden gap-1.5 sm:flex">{tags.map((tag) => <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800" key={tag}>{tag}</span>)}</div>
    </div>
  );
}

function PublicFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f7f4]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Brand />
        <Link className="text-sm font-semibold text-slate-600 hover:text-emerald-800" to="/">Back home</Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-10">
        {children}
      </main>
      <footer className="py-5 text-center text-sm text-slate-500">Keep the people who matter, close.</footer>
    </div>
  );
}

function LoginPage() {
  const { user, loading, refreshAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const loginState = location.state as { from?: string; registered?: boolean; email?: string } | null;
  const [email, setEmail] = useState(loginState?.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate("/contacts", { replace: true });
  }, [loading, user, navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.login(email, password);
      await refreshAuth();
      const from = loginState?.from ?? "/contacts";
      navigate(from, { replace: true });
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicFrame>
      <div className="w-full max-w-md rounded-[2rem] border border-white bg-white p-7 shadow-[0_25px_70px_-35px_rgba(24,56,43,0.28)] sm:p-9">
        <div className="mb-6 grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><BookUser size={23} /></div>
        <p className="text-sm font-semibold text-emerald-800">Welcome back</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Sign in to your space.</h1>
        <p className="mt-2 text-slate-500">Your contact book is right where you left it.</p>
        {loginState?.registered && <div className="mt-5"><SuccessBanner message="Your account is ready. Sign in to continue." /></div>}
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <Field label="Email address" type="email" autoComplete="email" value={email} onChange={setEmail} required />
          <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} required />
          <ErrorBanner message={error} />
          <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60" disabled={busy}>
            {busy && <LoaderCircle className="animate-spin" size={18} />} Sign in
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">New here? <Link to="/signup" className="font-semibold text-emerald-800 hover:underline">Create an account</Link></p>
      </div>
    </PublicFrame>
  );
}

function SignupPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", about: "", agreement: false });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!loading && user) navigate("/contacts", { replace: true });
  }, [loading, user, navigate]);

  function setValue(field: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.register(form);
      navigate("/login", { replace: true, state: { registered: true, email: form.email } });
    } catch (cause) {
      const apiError = cause as ApiError;
      setError(apiError.message);
      setFieldErrors(apiError.fieldErrors ?? {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicFrame>
      <div className="w-full max-w-lg rounded-[2rem] border border-white bg-white p-7 shadow-[0_25px_70px_-35px_rgba(24,56,43,0.28)] sm:p-9">
        <div className="mb-6 grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><Sparkles size={22} /></div>
        <p className="text-sm font-semibold text-emerald-800">Start your contact book</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Create your account.</h1>
        <p className="mt-2 text-slate-500">A few details and you're ready to go.</p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <Field label="Your name" value={form.name} onChange={(value) => setValue("name", value)} error={fieldErrors.name} required minLength={2} maxLength={60} />
          <Field label="Email address" type="email" autoComplete="email" value={form.email} onChange={(value) => setValue("email", value)} error={fieldErrors.email} required maxLength={254} />
          <Field label="Password" type="password" autoComplete="new-password" value={form.password} onChange={(value) => setValue("password", value)} error={fieldErrors.password} hint="Use at least 10 characters." required minLength={10} maxLength={72} />
          <Field label="A little about you" value={form.about} onChange={(value) => setValue("about", value)} error={fieldErrors.about} hint="Optional — add a sentence about yourself." maxLength={500} />
          <label className="flex items-start gap-3 text-sm text-slate-600">
            <input className="mt-0.5 size-4 accent-emerald-800" type="checkbox" checked={form.agreement} onChange={(event) => setValue("agreement", event.target.checked)} required />
            <span>I agree to the terms of use.</span>
          </label>
          <ErrorBanner message={error} />
          <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60" disabled={busy}>
            {busy && <LoaderCircle className="animate-spin" size={18} />} Create account
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-emerald-800 hover:underline">Sign in</Link></p>
      </div>
    </PublicFrame>
  );
}

function AboutPage() {
  return (
    <PublicFrame>
      <div className="w-full max-w-2xl rounded-[2rem] border border-white bg-white p-8 shadow-[0_25px_70px_-35px_rgba(24,56,43,0.28)] sm:p-12">
        <p className="text-sm font-semibold text-emerald-800">A little more thoughtful</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">Keep the people who matter, close.</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">Smart Contacts gives you a private place to keep names, numbers, notes, and the context that makes relationships easier to maintain.</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <Feature icon={<Search size={20} />} title="Find quickly" text="Search across details, notes, and tags." />
          <Feature icon={<Heart size={20} />} title="Stay organized" text="Use tags and favorites to focus." />
          <Feature icon={<UserRound size={20} />} title="Your space" text="Your contact book stays account-scoped." />
        </div>
        <Link to="/signup" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900">Get started <ArrowRight size={17} /></Link>
      </div>
    </PublicFrame>
  );
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return <div className="rounded-2xl bg-[#f5f8f4] p-4"><div className="text-emerald-800">{icon}</div><h2 className="mt-3 font-semibold text-slate-900">{title}</h2><p className="mt-1 text-sm leading-6 text-slate-500">{text}</p></div>;
}

function AppShell({ children }: { children: ReactNode }) {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  async function signOut() {
    setError("");
    try {
      await api.logout();
      setUser(null);
      navigate("/", { replace: true });
    } catch (cause) {
      setError((cause as Error).message);
    }
  }

  const links = [
    { to: "/contacts", label: "Contacts", icon: <ContactRound size={18} /> },
    { to: "/profile", label: "Profile", icon: <UserRound size={18} /> },
    { to: "/settings", label: "Settings", icon: <Settings size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7f4]">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Brand />
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => <NavLink key={link.to} to={link.to} end={link.to === "/contacts"} className={({ isActive }) => `inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${isActive ? "bg-emerald-50 text-emerald-900" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>{link.icon}{link.label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block"><div className="text-sm font-semibold text-slate-800">{user?.name}</div><div className="text-xs text-slate-500">{user?.email}</div></div>
            <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"><LogOut size={17} /></button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden">
          {links.map((link) => <NavLink key={link.to} to={link.to} end={link.to === "/contacts"} className={({ isActive }) => `inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${isActive ? "bg-emerald-50 text-emerald-900" : "text-slate-500"}`}>{link.icon}{link.label}</NavLink>)}
        </nav>
      </header>
      {error && <div className="mx-auto max-w-7xl px-5 pt-4 sm:px-8"><ErrorBanner message={error} /></div>}
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">{children}</main>
      <footer className="mx-auto flex max-w-7xl justify-between border-t border-slate-200/80 px-5 py-5 text-xs text-slate-500 sm:px-8"><span>Keep the people who matter, close.</span><span>Smart Contacts</span></footer>
    </div>
  );
}

function ContactsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filterKey = searchParams.toString();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [tag, setTag] = useState(searchParams.get("tag") ?? "");
  const [favorites, setFavorites] = useState(searchParams.get("favorites") === "true");
  const [sort, setSort] = useState(searchParams.get("sort") === "recent" ? "recent" : "name");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const location = useLocation();
  const [notice, setNotice] = useState((location.state as { notice?: string } | null)?.notice ?? "");
  const navigate = useNavigate();

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    setTag(searchParams.get("tag") ?? "");
    setFavorites(searchParams.get("favorites") === "true");
    setSort(searchParams.get("sort") === "recent" ? "recent" : "name");
  }, [filterKey]);

  const loadContacts = useCallback(async () => {
    setBusy(true);
    setError("");
    setLoadError("");
    try {
      setContacts(await api.contacts(new URLSearchParams(filterKey)));
    } catch (cause) {
      setLoadError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }, [filterKey]);

  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams();
    if (query.trim()) next.set("q", query.trim());
    if (tag.trim()) next.set("tag", tag.trim());
    if (favorites) next.set("favorites", "true");
    if (sort !== "name") next.set("sort", sort);
    setSearchParams(next);
  }

  async function toggleFavorite(contact: Contact) {
    setError("");
    try {
      await api.toggleFavorite(contact.id);
      setNotice(contact.favorite ? "Removed from favorites." : "Added to favorites.");
      await loadContacts();
    } catch (cause) {
      setError((cause as Error).message);
    }
  }

  async function deleteContact(contact: Contact) {
    if (!window.confirm(`Delete ${contact.contactName} ${contact.secondName}? This cannot be undone.`)) return;
    setError("");
    try {
      await api.deleteContact(contact.id);
      setNotice("Contact deleted.");
      await loadContacts();
    } catch (cause) {
      setError((cause as Error).message);
    }
  }

  const filtered = Boolean(searchParams.get("q") || searchParams.get("tag") || searchParams.get("favorites") === "true");

  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">Your private address book</p><h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">My contacts</h1><p className="mt-2 text-slate-500">A thoughtful place for all the details you want to remember.</p></div>
        <Link to="/contacts/new" className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-900"><Plus size={18} /> Add a contact</Link>
      </div>
      <div className="mt-7 space-y-3">
        {notice && <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss"><X size={16} /></button></div>}
        <ErrorBanner message={error} />
      </div>
      <form className="mt-6 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5" onSubmit={applyFilters}>
        <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr_0.75fr_auto]">
          <label className="relative block"><span className="mb-2 block text-sm font-semibold text-slate-700">Search contacts</span><Search className="absolute bottom-3 left-3.5 text-slate-400" size={18} /><input className="field-control pl-10" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, phone, workplace, notes, or tag" /></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Filter by tag</span><span className="relative block"><Tag className="absolute left-3.5 top-3.5 text-slate-400" size={17} /><input className="field-control pl-10" type="search" value={tag} onChange={(event) => setTag(event.target.value)} placeholder="e.g. work" /></span></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Sort by</span><span className="relative block"><ArrowDownAZ className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" size={17} /><select className="field-control appearance-none pl-10 pr-9" value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Name</option><option value="recent">Recently added</option></select><ChevronDown className="pointer-events-none absolute right-3.5 top-3.5 text-slate-400" size={16} /></span></label>
          <button className="self-end rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-emerald-900" type="submit"><SlidersHorizontal className="mr-2 inline" size={16} />Apply</button>
        </div>
        <label className="mt-4 inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-600"><input className="size-4 accent-emerald-800" type="checkbox" checked={favorites} onChange={(event) => setFavorites(event.target.checked)} /><Heart size={16} className={favorites ? "text-rose-600" : "text-slate-400"} />Show favorites only</label>
      </form>
      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{busy ? "Loading contacts…" : `${contacts.length} ${contacts.length === 1 ? "contact" : "contacts"}`}</p>
        {filtered && <button className="text-sm font-semibold text-emerald-800 hover:underline" onClick={() => { setSearchParams({}); setNotice(""); }} type="button">Clear filters</button>}
      </div>
      {busy ? <div className="grid min-h-48 place-items-center"><LoaderCircle className="animate-spin text-emerald-800" size={26} /></div>
        : loadError ? <LoadFailure message={loadError} onRetry={() => void loadContacts()} />
          : contacts.length === 0 ? <EmptyContacts filtered={filtered} onAdd={() => navigate("/contacts/new")} />
            : <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{contacts.map((contact) => <ContactCard key={contact.id} contact={contact} onFavorite={() => void toggleFavorite(contact)} onEdit={() => navigate(`/contacts/${contact.id}/edit`)} onDelete={() => void deleteContact(contact)} />)}</div>}
    </div>
  );
}

function EmptyContacts({ filtered, onAdd }: { filtered: boolean; onAdd: () => void }) {
  return (
    <div className="mt-5 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-800">{filtered ? <Search size={23} /> : <ContactRound size={23} />}</div>
      <h2 className="mt-5 text-xl font-semibold text-slate-900">{filtered ? "No matching contacts" : "Your list starts here"}</h2>
      <p className="mx-auto mt-2 max-w-md text-slate-500">{filtered ? "Try another search or clear the current filters." : "Add your first contact and keep their details close at hand."}</p>
      {filtered ? <Link className="mt-5 inline-flex rounded-xl border border-slate-200 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50" to="/contacts">Clear filters</Link>
        : <button className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900" onClick={onAdd}><Plus size={17} />Add your first contact</button>}
    </div>
  );
}

function ContactCard({ contact, onFavorite, onEdit, onDelete }: { contact: Contact; onFavorite: () => void; onEdit: () => void; onDelete: () => void }) {
  const initials = `${contact.contactName.charAt(0)}${contact.secondName?.charAt(0) ?? ""}`.toUpperCase();
  const tags = contact.tags.split(",").filter(Boolean);
  return (
    <article className="group rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5">
      <div className="flex items-start gap-3">
        <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-50 font-bold text-emerald-900">{initials}</div>
        <div className="min-w-0 flex-1 pt-0.5"><h2 className="truncate text-lg font-semibold text-slate-950">{contact.contactName} {contact.secondName}</h2><p className="mt-0.5 truncate text-sm text-slate-500">{contact.work || "Personal contact"}</p></div>
        <button type="button" onClick={onFavorite} aria-label={contact.favorite ? "Remove from favorites" : "Add to favorites"} title={contact.favorite ? "Remove from favorites" : "Add to favorites"} className={`grid size-9 shrink-0 place-items-center rounded-xl transition ${contact.favorite ? "bg-rose-50 text-rose-600" : "text-slate-400 hover:bg-rose-50 hover:text-rose-600"}`}><Heart size={18} fill={contact.favorite ? "currentColor" : "none"} /></button>
        <details className="relative">
          <summary className="grid size-9 cursor-pointer list-none place-items-center rounded-xl text-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800" aria-label="Contact actions">···</summary>
          <div className="absolute right-0 z-10 mt-2 w-40 rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
            <button className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50" type="button" onClick={onEdit}>Edit contact</button>
            <button className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-700 hover:bg-rose-50" type="button" onClick={onDelete}>Delete contact</button>
          </div>
        </details>
      </div>
      <div className="mt-5 border-t border-slate-100 pt-4">
        <a className="font-semibold text-slate-800 hover:text-emerald-800" href={`tel:${contact.phone}`}>{contact.phone}</a>
        {tags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{tags.map((tag) => <span key={tag} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">{tag}</span>)}</div>}
        {contact.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">{contact.description}</p>}
      </div>
    </article>
  );
}

const emptyContact: ContactForm = { contactName: "", secondName: "", phone: "", work: "", description: "", tags: "" };

function ContactEditor() {
  const { contactId } = useParams();
  const editing = Boolean(contactId);
  const navigate = useNavigate();
  const [form, setForm] = useState<ContactForm>(emptyContact);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!contactId) return;
    let active = true;
    setLoading(true);
    setLoadError("");
    api.contact(contactId).then((contact) => {
      if (active) {
        setForm({
          contactName: contact.contactName,
          secondName: contact.secondName ?? "",
          phone: contact.phone,
          work: contact.work ?? "",
          description: contact.description ?? "",
          tags: contact.tags ?? "",
        });
      }
    }).catch((cause: Error) => { if (active) setLoadError(cause.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [contactId, reloadCount]);

  function setValue(field: keyof ContactForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (contactId) await api.updateContact(contactId, form);
      else await api.createContact(form);
      navigate("/contacts", { replace: true, state: { notice: editing ? "Contact updated." : "Contact added." } });
    } catch (cause) {
      const apiError = cause as ApiError;
      setError(apiError.message);
      setFieldErrors(apiError.fieldErrors ?? {});
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingScreen />;
  if (loadError) return <LoadFailure message={loadError} onRetry={() => setReloadCount((count) => count + 1)} />;
  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/contacts" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-800"><ArrowLeft size={17} />Back to contacts</Link>
      <div className="mt-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">Contact details</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{editing ? "Edit contact" : "Add a contact"}</h1>
        <form className="mt-7 space-y-5" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" value={form.contactName} onChange={(value) => setValue("contactName", value)} error={fieldErrors.contactName} required maxLength={80} />
            <Field label="Last name" value={form.secondName} onChange={(value) => setValue("secondName", value)} error={fieldErrors.secondName} maxLength={80} />
            <Field label="Phone" type="tel" value={form.phone} onChange={(value) => setValue("phone", value)} error={fieldErrors.phone} required maxLength={30} />
            <Field label="Workplace" value={form.work} onChange={(value) => setValue("work", value)} error={fieldErrors.work} maxLength={80} />
            <div className="sm:col-span-2"><Field label="Tags" value={form.tags} onChange={(value) => setValue("tags", value)} error={fieldErrors.tags} hint="Separate tags with commas, e.g. work, family, clients." maxLength={300} /></div>
            <div className="sm:col-span-2"><Field label="Notes" value={form.description} onChange={(value) => setValue("description", value)} error={fieldErrors.description} multiline maxLength={1000} /></div>
          </div>
          <ErrorBanner message={error} />
          <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
            <button className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60" disabled={busy}>{busy && <LoaderCircle className="animate-spin" size={17} />}Save contact</button>
            <Link className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-600 hover:bg-slate-50" to="/contacts">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProfilePage() {
  const { setUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [notice, setNotice] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    api.profile().then((value) => {
      if (active) setProfile(value);
    }).catch((cause: Error) => {
      if (active) setLoadError(cause.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [reloadCount]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setBusy(true);
    setError("");
    try {
      const updated = await api.updateProfile({ name: profile.name, about: profile.about });
      setProfile(updated);
      setUser(updated);
      setNotice("Your profile has been updated.");
    } catch (cause) {
      const apiError = cause as ApiError;
      setError(apiError.message);
      setFieldErrors(apiError.fieldErrors ?? {});
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <LoadingScreen />;
  if (loadError || !profile) {
    return <LoadFailure
      message={loadError || "Profile information was not returned by the backend."}
      onRetry={() => setReloadCount((count) => count + 1)}
    />;
  }
  return <div className="mx-auto max-w-3xl"><PageIntro eyebrow="Your account" title="Profile" subtitle="Keep your account details up to date." /><div className="mt-7 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-9"><form className="space-y-5" onSubmit={submit}><Field label="Name" value={profile?.name ?? ""} onChange={(value) => setProfile((current) => current ? { ...current, name: value } : current)} error={fieldErrors.name} required minLength={2} maxLength={60} /><Field label="Email address" value={profile?.email ?? ""} onChange={() => undefined} hint="Your sign-in email cannot be changed here." disabled /><Field label="About you" value={profile?.about ?? ""} onChange={(value) => setProfile((current) => current ? { ...current, about: value } : current)} error={fieldErrors.about} multiline required maxLength={500} /><ErrorBanner message={error} />{notice && <SuccessBanner message={notice} />}<button className="rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button></form></div></div>;
}

function SettingsPage() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await api.changePassword(form);
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setNotice("Password updated successfully.");
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return <div className="mx-auto max-w-3xl"><PageIntro eyebrow="Account security" title="Settings" subtitle="Manage your password and keep your account secure." /><div className="mt-7 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-9"><div className="mb-6 flex items-start gap-4"><div className="grid size-11 place-items-center rounded-2xl bg-amber-50 text-amber-700"><Settings size={21} /></div><div><h2 className="text-lg font-semibold text-slate-900">Change password</h2><p className="mt-1 text-sm text-slate-500">Use at least 10 characters for your new password.</p></div></div><form className="space-y-4" onSubmit={submit}><Field label="Current password" type="password" value={form.currentPassword} onChange={(value) => setForm((current) => ({ ...current, currentPassword: value }))} autoComplete="current-password" required /><Field label="New password" type="password" value={form.newPassword} onChange={(value) => setForm((current) => ({ ...current, newPassword: value }))} autoComplete="new-password" minLength={10} maxLength={72} required /><Field label="Confirm new password" type="password" value={form.confirmPassword} onChange={(value) => setForm((current) => ({ ...current, confirmPassword: value }))} autoComplete="new-password" required /><ErrorBanner message={error} />{notice && <SuccessBanner message={notice} />}<button className="rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60" disabled={busy}>{busy ? "Updating…" : "Update password"}</button></form></div></div>;
}

function PageIntro({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">{eyebrow}</p><h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">{title}</h1><p className="mt-2 text-slate-500">{subtitle}</p></div>;
}

function Field({
  label,
  value,
  onChange,
  error,
  hint,
  type = "text",
  multiline = false,
  disabled = false,
  required = false,
  minLength,
  maxLength,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  type?: string;
  multiline?: boolean;
  disabled?: boolean;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  autoComplete?: string;
}) {
  const controlClass = `field-control ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100" : ""} ${disabled ? "cursor-not-allowed bg-slate-50 text-slate-400" : ""}`;
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      {multiline
        ? <textarea className={`${controlClass} min-h-28 resize-y py-3`} value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} required={required} minLength={minLength} maxLength={maxLength} autoComplete={autoComplete} />
        : <input className={controlClass} type={type} value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} required={required} minLength={minLength} maxLength={maxLength} autoComplete={autoComplete} />}
      {error ? <span className="mt-1.5 block text-xs font-medium text-rose-700">{error}</span> : hint ? <span className="mt-1.5 block text-xs text-slate-400">{hint}</span> : null}
    </label>
  );
}

function ErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert"><CircleHelp className="mt-0.5 shrink-0" size={16} />{message}</div>;
}

function SuccessBanner({ message }: { message: string }) {
  return <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status"><Check size={17} />{message}</div>;
}

function LoadFailure({
  title = "Couldn't load this data",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="mx-auto mt-8 max-w-xl rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm" role="alert">
      <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-rose-50 text-rose-700"><CircleHelp size={21} /></div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{message}</p>
      <button className="mt-5 rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900" onClick={onRetry} type="button">Retry</button>
    </div>
  );
}

function NotFoundPage() {
  return <PublicFrame><div className="text-center"><p className="text-sm font-semibold uppercase tracking-widest text-emerald-800">404</p><h1 className="mt-3 text-4xl font-semibold text-slate-950">Page not found</h1><Link className="mt-6 inline-flex items-center gap-2 font-semibold text-emerald-800" to="/"><ArrowLeft size={17} />Back home</Link></div></PublicFrame>;
}

export default App;
