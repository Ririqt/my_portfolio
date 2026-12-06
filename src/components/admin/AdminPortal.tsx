import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Moon, Sun, Check, CircleAlert, X } from 'lucide-react';
import type { ProjectItem, SkillCategory, SkillItem } from '../../data/portfolio';
import {
  changeAdminPassword,
  checkAuthSession,
  createProjectApi,
  createSkillApi,
  deleteInquiryApi,
  deleteProjectApi,
  deleteSkillApi,
  fetchAdminInquiries,
  fetchAdminLogs,
  fetchPublicPortfolio,
  loadPreviewStore,
  loginAdmin,
  logoutAdmin,
  notifyPortfolioUpdated,
  resetPreviewStore,
  resolveAssetUrl,
  savePreviewStore,
  saveProfileApi,
  toggleInquiryReadApi,
  updateProjectApi,
  updateSkillApi,
  uploadImageApi,
  type ActivityLogItem,
  type AdminUser,
  type BackendMode,
  type DynamicProject,
  type DynamicSkill,
  type InquiryItem,
  type PortfolioProfileData,
  type PortfolioSnapshot,
} from '../../lib/api';
import { AdminLogin } from './AdminLogin';

type AdminTab = 'overview' | 'profile' | 'skills' | 'projects' | 'inquiries' | 'logs';

interface AdminPortalProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onBackToPortfolio: () => void;
  onPortfolioChanged: (snapshot?: PortfolioSnapshot) => void;
}

const LEVEL_TO_PERCENT: Record<SkillItem['level'], number> = {
  Proficient: 85,
  Comfortable: 70,
  Foundational: 50,
};

const CATEGORY_LABELS: Record<SkillCategory['id'], string> = {
  languages: 'Languages & Web',
  tools: 'Tools & Platforms',
  systems: 'QA, Systems & Hardware',
};

const EMPTY_SKILL_FORM: Omit<DynamicSkill, 'id'> = {
  category: 'languages',
  name: '',
  level: 'Comfortable',
  percent: 70,
  note: '',
};

interface ProjectFormState {
  title: string;
  subtitle: string;
  category: ProjectItem['category'];
  status: ProjectItem['status'];
  featured: boolean;
  year: string;
  role: string;
  summary: string;
  highlightsText: string;
  techText: string;
  visualType: ProjectItem['visualType'];
  liveUrl: string;
  repoUrl: string;
  imageUrl: string;
}

const EMPTY_PROJECT_FORM: ProjectFormState = {
  title: '',
  subtitle: '',
  category: 'Web App',
  status: 'Completed',
  featured: false,
  year: String(new Date().getFullYear()),
  role: 'Full-Stack Developer',
  summary: '',
  highlightsText: '',
  techText: 'React, TypeScript, PHP, MySQL',
  visualType: 'windsurf',
  liveUrl: '',
  repoUrl: '',
  imageUrl: '',
};

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatTimestamp(isoOrSqlDate: string): string {
  const normalized = isoOrSqlDate.includes('T') ? isoOrSqlDate : isoOrSqlDate.replace(' ', 'T');
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return isoOrSqlDate;
  return dateTimeFormatter.format(parsed);
}

const INPUT_CLASS =
  'mt-1.5 block w-full rounded-md border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-cocoa-950 transition-colors placeholder:text-cocoa-400 focus-visible:border-cocoa-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600/30 dark:border-cocoa-700 dark:bg-cocoa-950 dark:text-white dark:focus-visible:border-cocoa-400';

const LABEL_CLASS = 'block text-sm font-medium text-cocoa-900 dark:text-cream-100';

export function AdminPortal({
  isDark,
  onToggleTheme,
  onBackToPortfolio,
  onPortfolioChanged,
}: AdminPortalProps) {
  const [checking, setChecking] = useState(true);
  const [retryingConnection, setRetryingConnection] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(false);
  const [mode, setMode] = useState<BackendMode>('preview');
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [csrfToken, setCsrfToken] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [profile, setProfile] = useState<PortfolioProfileData | null>(null);
  const [skills, setSkills] = useState<DynamicSkill[]>([]);
  const [projects, setProjects] = useState<DynamicProject[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);

  const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
  const [skillForm, setSkillForm] = useState<Omit<DynamicSkill, 'id'>>(EMPTY_SKILL_FORM);

  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectFormState>(EMPTY_PROJECT_FORM);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  // The profile object as last saved; any edit creates a new object, which clears "Saved"
  const [savedProfile, setSavedProfile] = useState<PortfolioProfileData | null>(null);
  const profileSaved = profile !== null && profile === savedProfile;
  const toastTimer = useRef<number | undefined>(undefined);

  function showToast(kind: 'ok' | 'err', text: string) {
    window.clearTimeout(toastTimer.current);
    setToast({ kind, text });
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }

  const loadAllCmsData = useCallback(async (currentMode: BackendMode): Promise<PortfolioSnapshot> => {
    if (currentMode === 'php') {
      const pub = await fetchPublicPortfolio();
      const inqRes = await fetchAdminInquiries(1, 25);
      const logsRes = await fetchAdminLogs(1, 30);
      setProfile(pub.snapshot.profile);
      setSkills(pub.snapshot.skills);
      setProjects(pub.snapshot.projects);
      setInquiries(inqRes.inquiries);
      setUnreadCount(inqRes.unread);
      setLogs(logsRes.logs);
      return pub.snapshot;
    }

    const preview = loadPreviewStore();
    setProfile(preview.profile);
    setSkills(preview.skills);
    setProjects(preview.projects);
    setInquiries(preview.inquiries);
    setUnreadCount(preview.inquiries.filter((i) => !i.isRead).length);
    setLogs(preview.logs);
    return {
      profile: preview.profile,
      skills: preview.skills,
      projects: preview.projects,
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const auth = await checkAuthSession();
        if (!active) return;
        setApiAvailable(true);
        setMode('php');
        setCsrfToken(auth.csrfToken);
        if (auth.authenticated && auth.user) {
          setAuthenticated(true);
          setUser(auth.user);
          await loadAllCmsData('php');
        }
      } catch {
        if (!active) return;
        setApiAvailable(false);
        setMode('preview');
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAllCmsData]);

  async function handleRetryConnection() {
    setRetryingConnection(true);
    setAuthError('');
    try {
      const auth = await checkAuthSession();
      setApiAvailable(true);
      setMode('php');
      setCsrfToken(auth.csrfToken);
      if (auth.authenticated && auth.user) {
        setAuthenticated(true);
        setUser(auth.user);
        await loadAllCmsData('php');
      }
    } catch {
      setApiAvailable(false);
      setMode('preview');
      setAuthError(
        'PHP & MySQL API is still unreachable on /api. Make sure MySQL is running and PHP is listening on 127.0.0.1:8000.',
      );
    } finally {
      setRetryingConnection(false);
    }
  }

  async function handleLogin(email: string, password: string) {
    setAuthError('');
    setAuthLoading(true);
    try {
      const freshSession = await checkAuthSession();
      setApiAvailable(true);
      setMode('php');
      const token = freshSession.csrfToken;
      setCsrfToken(token);

      if (freshSession.authenticated && freshSession.user) {
        setUser(freshSession.user);
        setAuthenticated(true);
        await loadAllCmsData('php');
        showToast('ok', `Signed in as ${freshSession.user.name}.`);
        return;
      }

      const res = await loginAdmin(email, password, token);
      setCsrfToken(res.csrfToken);
      setUser(res.user);
      setAuthenticated(true);
      setMode('php');
      await loadAllCmsData('php');
      showToast('ok', `Signed in as ${res.user?.name ?? 'Owner'}.`);
    } catch (err) {
      if (!apiAvailable) {
        setAuthError(
          'PHP & MySQL server is offline. Start PHP on 127.0.0.1:8000 first, or open Local Preview Mode below.',
        );
      } else {
        setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
      }
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleEnterPreview() {
    setMode('preview');
    setAuthenticated(true);
    setUser({ id: 0, name: 'Mharc Reinald Rigos (Preview)', email: 'mcrei1018@gmail.com' });
    await loadAllCmsData('preview');
  }

  async function handleLogout() {
    if (mode === 'php') {
      try {
        await logoutAdmin(csrfToken);
        const refreshed = await checkAuthSession();
        setCsrfToken(refreshed.csrfToken);
      } catch {
        // Proceed to local sign-out
      }
    }
    setAuthenticated(false);
    setUser(null);
    setActiveTab('overview');
  }

  function appendPreviewLog(store: ReturnType<typeof loadPreviewStore>, action: string) {
    const nextLogId = store.logs.reduce((m, item) => Math.max(m, item.id), 0) + 1;
    store.logs.unshift({
      id: nextLogId,
      action,
      ipAddress: '127.0.0.1',
      createdAt: new Date().toISOString(),
    });
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
    setSavedProfile(null);
    try {
      let updatedSnapshot: PortfolioSnapshot;
      if (mode === 'php') {
        await saveProfileApi(profile, csrfToken);
        updatedSnapshot = await loadAllCmsData('php');
      } else {
        const store = loadPreviewStore();
        store.profile = profile;
        appendPreviewLog(store, 'Updated profile and about details');
        savePreviewStore(store);
        updatedSnapshot = await loadAllCmsData('preview');
      }
      onPortfolioChanged(updatedSnapshot);
      notifyPortfolioUpdated();
      setSavedProfile(updatedSnapshot.profile);
      showToast('ok', 'Successfully changed. Your profile is saved.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handlePortraitUpload(file: File | null) {
    if (!file || !profile) return;
    if (mode === 'php') {
      setSaving(true);
      try {
        const res = await uploadImageApi(file, csrfToken);
        setProfile({ ...profile, portraitFile: res.url });
        showToast('ok', 'Portrait uploaded. Click Save Profile to publish.');
      } catch (err) {
        showToast('err', err instanceof Error ? err.message : 'Upload failed.');
      } finally {
        setSaving(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfile({ ...profile, portraitFile: reader.result });
        showToast('ok', 'Preview portrait loaded. Click Save Profile to apply.');
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSkillSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = skillForm.name.trim();
    if (!cleanName) return;

    const payload: Omit<DynamicSkill, 'id'> = {
      ...skillForm,
      name: cleanName,
      note: skillForm.note.trim(),
      percent: LEVEL_TO_PERCENT[skillForm.level],
    };

    setSaving(true);
    try {
      let updatedSnapshot: PortfolioSnapshot;
      if (mode === 'php') {
        if (editingSkillId !== null) {
          await updateSkillApi(editingSkillId, payload, csrfToken);
          showToast('ok', `Saved changes to “${cleanName}”.`);
        } else {
          await createSkillApi(payload, csrfToken);
          showToast('ok', `Added skill “${cleanName}”.`);
        }
        updatedSnapshot = await loadAllCmsData('php');
      } else {
        const store = loadPreviewStore();
        if (editingSkillId !== null) {
          store.skills = store.skills.map((item) =>
            item.id === editingSkillId ? { ...payload, id: editingSkillId } : item,
          );
          appendPreviewLog(store, `Updated skill: ${cleanName}`);
          showToast('ok', `Saved changes to “${cleanName}”.`);
        } else {
          const nextId = store.skills.reduce((m, s) => Math.max(m, s.id), 0) + 1;
          store.skills.push({ ...payload, id: nextId });
          appendPreviewLog(store, `Added skill: ${cleanName}`);
          showToast('ok', `Added skill “${cleanName}”.`);
        }
        savePreviewStore(store);
        updatedSnapshot = await loadAllCmsData('preview');
      }
      setEditingSkillId(null);
      setSkillForm(EMPTY_SKILL_FORM);
      onPortfolioChanged(updatedSnapshot);
      notifyPortfolioUpdated();
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Unable to save skill.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSkill(skill: DynamicSkill) {
    if (!window.confirm(`Delete skill “${skill.name}”?`)) return;
    try {
      let updatedSnapshot: PortfolioSnapshot;
      if (mode === 'php') {
        await deleteSkillApi(skill.id, csrfToken);
        updatedSnapshot = await loadAllCmsData('php');
      } else {
        const store = loadPreviewStore();
        store.skills = store.skills.filter((s) => s.id !== skill.id);
        appendPreviewLog(store, `Deleted skill: ${skill.name}`);
        savePreviewStore(store);
        updatedSnapshot = await loadAllCmsData('preview');
      }
      if (editingSkillId === skill.id) {
        setEditingSkillId(null);
        setSkillForm(EMPTY_SKILL_FORM);
      }
      onPortfolioChanged(updatedSnapshot);
      notifyPortfolioUpdated();
      showToast('ok', `Deleted skill “${skill.name}”.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete skill.');
    }
  }

  async function handleProjectSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!projectForm.title.trim() || !projectForm.summary.trim()) return;
    setSaving(true);

    const payload: Omit<DynamicProject, 'id' | 'dbId'> = {
      title: projectForm.title.trim(),
      subtitle: projectForm.subtitle.trim(),
      category: projectForm.category,
      status: projectForm.status,
      featured: projectForm.featured,
      year: projectForm.year.trim() || String(new Date().getFullYear()),
      role: projectForm.role.trim() || 'Developer',
      summary: projectForm.summary.trim(),
      highlights: projectForm.highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      tech: projectForm.techText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      visualType: projectForm.visualType,
      imageUrl: projectForm.imageUrl.trim() || null,
      liveUrl: projectForm.liveUrl.trim() || undefined,
      repoUrl: projectForm.repoUrl.trim() || undefined,
    };

    try {
      let updatedSnapshot: PortfolioSnapshot;
      if (mode === 'php') {
        if (editingProjectId !== null) {
          await updateProjectApi(editingProjectId, payload, csrfToken);
          showToast('ok', `Saved changes to “${payload.title}”.`);
        } else {
          await createProjectApi(payload, csrfToken);
          showToast('ok', `Created project “${payload.title}”.`);
        }
        updatedSnapshot = await loadAllCmsData('php');
      } else {
        const store = loadPreviewStore();
        if (editingProjectId !== null) {
          store.projects = store.projects.map((p) =>
            p.dbId === editingProjectId ? { ...payload, id: p.id, dbId: editingProjectId } : p,
          );
          appendPreviewLog(store, `Updated project: ${payload.title}`);
          showToast('ok', `Saved changes to “${payload.title}”.`);
        } else {
          const nextId = store.projects.reduce((m, p) => Math.max(m, p.dbId ?? 0), 0) + 1;
          store.projects.unshift({
            ...payload,
            id: `project-${nextId}`,
            dbId: nextId,
          });
          appendPreviewLog(store, `Created project: ${payload.title}`);
          showToast('ok', `Created project “${payload.title}”.`);
        }
        savePreviewStore(store);
        updatedSnapshot = await loadAllCmsData('preview');
      }
      setEditingProjectId(null);
      setProjectForm(EMPTY_PROJECT_FORM);
      onPortfolioChanged(updatedSnapshot);
      notifyPortfolioUpdated();
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  }

  function startEditProject(project: DynamicProject) {
    setEditingProjectId(project.dbId ?? Number(project.id));
    setProjectForm({
      title: project.title,
      subtitle: project.subtitle,
      category: project.category,
      status: project.status,
      featured: Boolean(project.featured),
      year: project.year,
      role: project.role,
      summary: project.summary,
      highlightsText: project.highlights.join('\n'),
      techText: project.tech.join(', '),
      visualType: project.visualType,
      liveUrl: project.liveUrl ?? '',
      repoUrl: project.repoUrl ?? '',
      imageUrl: project.imageUrl ?? '',
    });
  }

  async function handleDeleteProject(project: DynamicProject) {
    const id = project.dbId ?? Number(project.id);
    if (!window.confirm(`Delete project “${project.title}”?`)) return;
    try {
      let updatedSnapshot: PortfolioSnapshot;
      if (mode === 'php') {
        await deleteProjectApi(id, csrfToken);
        updatedSnapshot = await loadAllCmsData('php');
      } else {
        const store = loadPreviewStore();
        store.projects = store.projects.filter((p) => (p.dbId ?? Number(p.id)) !== id);
        appendPreviewLog(store, `Deleted project: ${project.title}`);
        savePreviewStore(store);
        updatedSnapshot = await loadAllCmsData('preview');
      }
      if (editingProjectId === id) {
        setEditingProjectId(null);
        setProjectForm(EMPTY_PROJECT_FORM);
      }
      onPortfolioChanged(updatedSnapshot);
      notifyPortfolioUpdated();
      showToast('ok', `Deleted project “${project.title}”.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Unable to delete project.');
    }
  }

  async function handleToggleInquiryRead(inquiry: InquiryItem) {
    const nextRead = !inquiry.isRead;
    try {
      if (mode === 'php') {
        await toggleInquiryReadApi(inquiry.id, nextRead, csrfToken);
        await loadAllCmsData('php');
      } else {
        const store = loadPreviewStore();
        store.inquiries = store.inquiries.map((i) =>
          i.id === inquiry.id ? { ...i, isRead: nextRead } : i,
        );
        appendPreviewLog(
          store,
          nextRead
            ? `Marked inquiry #${inquiry.id} as read`
            : `Marked inquiry #${inquiry.id} as unread`,
        );
        savePreviewStore(store);
        await loadAllCmsData('preview');
      }
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  }

  async function handleDeleteInquiry(inquiry: InquiryItem) {
    if (!window.confirm(`Delete inquiry from ${inquiry.name}?`)) return;
    try {
      if (mode === 'php') {
        await deleteInquiryApi(inquiry.id, csrfToken);
        await loadAllCmsData('php');
      } else {
        const store = loadPreviewStore();
        store.inquiries = store.inquiries.filter((i) => i.id !== inquiry.id);
        appendPreviewLog(store, `Deleted inquiry from ${inquiry.name}`);
        savePreviewStore(store);
        await loadAllCmsData('preview');
      }
      showToast('ok', 'Inquiry deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Unable to delete inquiry.');
    }
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode !== 'php') return;
    setSaving(true);
    try {
      const res = await changeAdminPassword(currentPassword, newPassword, csrfToken);
      setCurrentPassword('');
      setNewPassword('');
      await loadAllCmsData('php');
      showToast('ok', res.message);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Password update failed.');
    } finally {
      setSaving(false);
    }
  }

  async function handleResetPreview() {
    if (!window.confirm('Reset local preview edits back to portfolio defaults?')) return;
    resetPreviewStore();
    const updatedSnapshot = await loadAllCmsData('preview');
    onPortfolioChanged(updatedSnapshot);
    notifyPortfolioUpdated();
    showToast('ok', 'Local preview data reset to defaults.');
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-cocoa-700 dark:bg-cocoa-950 dark:text-cocoa-300">
        <p className="text-sm">Checking Admin session…</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminLogin
        apiAvailable={apiAvailable}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        onBackToPortfolio={onBackToPortfolio}
        onLogin={handleLogin}
        onEnterPreview={handleEnterPreview}
        onRetryConnection={handleRetryConnection}
        retryingConnection={retryingConnection}
        error={authError}
        loading={authLoading}
        mode={mode}
      />
    );
  }

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'profile', label: 'Profile & About' },
    { id: 'skills', label: 'Skills', count: skills.length },
    { id: 'projects', label: 'Projects', count: projects.length },
    { id: 'inquiries', label: 'Inquiries', count: unreadCount > 0 ? unreadCount : undefined },
    { id: 'logs', label: 'Activity Logs' },
  ];

  return (
    <div className="min-h-screen bg-white text-cocoa-950 dark:bg-cocoa-950 dark:text-cream-50">
      <header className="sticky top-0 z-40 border-b border-cream-200 bg-white/95 backdrop-blur-sm dark:border-cocoa-800 dark:bg-cocoa-950/95">
        <div className="mx-auto flex min-h-16 max-w-[1440px] items-center justify-between gap-3 px-5 py-2.5 sm:h-18 sm:gap-4 sm:px-10 sm:py-0 lg:px-14">
          <div className="min-w-0">
            <div className="flex items-baseline gap-x-2.5">
              <h1 className="whitespace-nowrap font-display text-base font-semibold tracking-tight text-cocoa-950 dark:text-white">
                Owner CMS
              </h1>
              {user?.email && (
                <>
                  <span
                    aria-hidden="true"
                    className="hidden text-xs text-cream-300 sm:inline dark:text-cocoa-700"
                  >
                    /
                  </span>
                  <span className="hidden truncate text-xs text-cocoa-500 sm:inline dark:text-cocoa-400">
                    {user.email}
                  </span>
                </>
              )}
              <span
                aria-hidden="true"
                className="hidden text-xs text-cream-300 md:inline dark:text-cocoa-700"
              >
                /
              </span>
              <span className="hidden whitespace-nowrap text-xs font-medium text-cocoa-600 md:inline dark:text-cocoa-300">
                {mode === 'php' ? 'MySQL live' : 'Local preview'}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {mode === 'preview' && (
              <button
                type="button"
                onClick={handleResetPreview}
                className="hidden text-sm font-medium text-cocoa-600 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 sm:inline dark:text-cocoa-300 dark:decoration-cocoa-700 dark:hover:text-white"
              >
                Reset Preview
              </button>
            )}

            <button
              type="button"
              onClick={onBackToPortfolio}
              className="whitespace-nowrap rounded-md border border-cream-300 px-2.5 py-1.5 text-xs font-medium text-cocoa-900 transition-colors hover:border-cocoa-600 hover:bg-cream-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 sm:px-3 sm:text-sm dark:border-cocoa-700 dark:text-cream-100 dark:hover:border-cocoa-400 dark:hover:bg-cocoa-900 dark:focus-visible:ring-offset-cocoa-950"
            >
              View Portfolio
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-cocoa-700 transition-colors hover:bg-cream-100 hover:text-cocoa-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 sm:h-9 sm:w-9 dark:text-cocoa-200 dark:hover:bg-cocoa-900 dark:hover:text-white"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="whitespace-nowrap rounded-md bg-cocoa-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-cocoa-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 sm:px-3.5 sm:text-sm dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300 dark:focus-visible:ring-offset-cocoa-950"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex justify-end sm:inset-x-auto sm:bottom-6 sm:right-6"
        >
          {toast && (
            <div
              role={toast.kind === 'err' ? 'alert' : 'status'}
              className={`toast-enter pointer-events-auto flex w-full items-center gap-3 rounded-lg border py-3 pl-4 pr-2 text-sm font-medium shadow-lg shadow-cocoa-950/20 sm:w-auto sm:max-w-sm ${
                toast.kind === 'err'
                  ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950 dark:text-rose-200'
                  : 'border-cocoa-800 bg-cocoa-800 text-cream-50 dark:border-cocoa-600 dark:bg-cocoa-700'
              }`}
            >
              {toast.kind === 'err' ? (
                <CircleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
              )}
              <span className="flex-1">{toast.text}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md opacity-75 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <nav
          role="tablist"
          aria-label="Admin sections"
          className="mb-10 flex flex-nowrap gap-x-6 overflow-x-auto overflow-y-hidden border-b border-cream-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-x-7 dark:border-cocoa-800"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative shrink-0 whitespace-nowrap pb-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-inset ${
                  active
                    ? 'font-semibold text-cocoa-950 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-cocoa-700 dark:text-white dark:after:bg-cocoa-300'
                    : 'text-cocoa-600 hover:text-cocoa-950 dark:text-cocoa-400 dark:hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="ml-1.5 tabular-nums text-xs font-normal text-cocoa-500 dark:text-cocoa-400">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-12">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-b border-cream-200 pb-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-cream-200 sm:pb-8 dark:border-cocoa-800 dark:sm:divide-cocoa-800">
              {[
                { label: 'Skills listed', value: skills.length, tab: 'skills' as AdminTab },
                { label: 'Projects published', value: projects.length, tab: 'projects' as AdminTab },
                { label: 'Unread inquiries', value: unreadCount, tab: 'inquiries' as AdminTab },
                { label: 'Logged actions', value: logs.length, tab: 'logs' as AdminTab },
              ].map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`${idx > 0 ? 'sm:pl-8' : ''} sm:pr-6`}
                >
                  <dt className="text-xs font-medium text-cocoa-600 dark:text-cocoa-400">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab(stat.tab)}
                      className="font-display text-3xl font-semibold tabular-nums text-cocoa-950 transition-colors hover:text-cocoa-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 dark:text-white dark:hover:text-cocoa-300"
                    >
                      {stat.value}
                    </button>
                  </dd>
                </div>
              ))}
            </dl>

            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <section className="lg:col-span-7">
                <div className="flex items-baseline justify-between gap-4 border-b border-cream-200 pb-3 dark:border-cocoa-800">
                  <h2 className="font-display text-xl font-semibold text-cocoa-950 dark:text-white">
                    Recent Activity
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('logs')}
                    className="text-sm font-medium text-cocoa-700 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 dark:text-cocoa-300 dark:decoration-cocoa-700 dark:hover:text-white"
                  >
                    View all logs
                  </button>
                </div>

                <ul className="divide-y divide-cream-200 dark:divide-cocoa-800">
                  {logs.slice(0, 7).map((log) => (
                    <li
                      key={log.id}
                      className="flex flex-col justify-between gap-1 py-3.5 text-sm sm:flex-row sm:items-baseline sm:gap-6"
                    >
                      <span className="text-cocoa-900 dark:text-cream-100">{log.action}</span>
                      <span className="shrink-0 text-xs tabular-nums text-cocoa-500 dark:text-cocoa-400">
                        {formatTimestamp(log.createdAt)}
                      </span>
                    </li>
                  ))}
                  {logs.length === 0 && (
                    <li className="py-5 text-sm text-cocoa-600 dark:text-cocoa-400">
                      No activity recorded yet.
                    </li>
                  )}
                </ul>
              </section>

              <section className="rounded-xl border border-cream-200 bg-cream-50 p-6 sm:p-8 lg:col-span-5 dark:border-cocoa-800 dark:bg-cocoa-900/60">
                <h2 className="font-display text-xl font-semibold text-cocoa-950 dark:text-white">
                  Owner Security
                </h2>
                <p className="mt-1.5 text-sm text-cocoa-600 dark:text-cocoa-300">
                  {mode === 'php'
                    ? 'Update the password used to sign in to this MySQL-backed CMS.'
                    : 'Running in Local Preview Mode. Connect PHP & MySQL to manage your real owner password.'}
                </p>

                {mode === 'php' && (
                  <form onSubmit={handleChangePassword} className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="security-current-password" className={LABEL_CLASS}>
                        Current password
                      </label>
                      <input
                        id="security-current-password"
                        name="currentPassword"
                        type="password"
                        autoComplete="current-password"
                        required
                        placeholder="Enter current password…"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="security-new-password" className={LABEL_CLASS}>
                        New password
                      </label>
                      <input
                        id="security-new-password"
                        name="newPassword"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        placeholder="At least 8 characters with letters and numbers…"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full rounded-md bg-cocoa-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cocoa-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 disabled:opacity-60 dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300 dark:focus-visible:ring-offset-cocoa-900"
                    >
                      {saving ? 'Updating…' : 'Update Password'}
                    </button>
                  </form>
                )}
              </section>
            </div>
          </div>
        )}

        {/* PROFILE & ABOUT TAB */}
        {activeTab === 'profile' && profile && (
          <form onSubmit={handleSaveProfile} className="space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream-200 pb-5 dark:border-cocoa-800">
              <div>
                <h2 className="font-display text-2xl font-semibold text-cocoa-950 dark:text-white">
                  Profile &amp; About
                </h2>
                <p className="mt-1 text-sm text-cocoa-600 dark:text-cocoa-300">
                  Saved changes sync immediately to the Hero, About, Contact, and Footer sections.
                </p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className={`inline-flex min-w-36 items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 disabled:opacity-60 dark:focus-visible:ring-offset-cocoa-950 ${
                  profileSaved
                    ? 'bg-cocoa-900 text-white dark:bg-cocoa-700'
                    : 'bg-cocoa-700 text-white hover:bg-cocoa-800 dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300'
                }`}
              >
                {profileSaved && <Check className="h-4 w-4" aria-hidden="true" />}
                {saving ? 'Saving…' : profileSaved ? 'Saved' : 'Save Profile'}
              </button>
            </div>

            <div className="grid gap-10 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <h3 className="font-display text-base font-semibold text-cocoa-950 dark:text-white">
                  Identity &amp; Education
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-fullname" className={LABEL_CLASS}>
                      Full name
                    </label>
                    <input
                      id="profile-fullname"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      value={profile.fullName}
                      onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-nickname" className={LABEL_CLASS}>
                      Nickname
                    </label>
                    <input
                      id="profile-nickname"
                      name="nickname"
                      type="text"
                      autoComplete="off"
                      required
                      value={profile.nickname}
                      onChange={(e) => setProfile({ ...profile, nickname: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="profile-role" className={LABEL_CLASS}>
                    Role headline
                  </label>
                  <input
                    id="profile-role"
                    name="role"
                    type="text"
                    required
                    value={profile.role}
                    onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="profile-status" className={LABEL_CLASS}>
                    Availability line
                  </label>
                  <input
                    id="profile-status"
                    name="status"
                    type="text"
                    value={profile.status}
                    onChange={(e) => setProfile({ ...profile, status: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-email" className={LABEL_CLASS}>
                      Public email
                    </label>
                    <input
                      id="profile-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      spellCheck={false}
                      required
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-location" className={LABEL_CLASS}>
                      Location (city and country)
                    </label>
                    <input
                      id="profile-location"
                      name="location"
                      type="text"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="profile-university" className={LABEL_CLASS}>
                    University
                  </label>
                  <input
                    id="profile-university"
                    name="university"
                    type="text"
                    value={profile.university}
                    onChange={(e) => setProfile({ ...profile, university: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-degree" className={LABEL_CLASS}>
                      Degree
                    </label>
                    <input
                      id="profile-degree"
                      name="degree"
                      type="text"
                      value={profile.degree}
                      onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-graduation" className={LABEL_CLASS}>
                      Expected graduation
                    </label>
                    <input
                      id="profile-graduation"
                      name="graduation"
                      type="text"
                      value={profile.graduation}
                      onChange={(e) => setProfile({ ...profile, graduation: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-5 lg:col-span-6">
                <h3 className="font-display text-base font-semibold text-cocoa-950 dark:text-white">
                  Public Descriptions &amp; Links
                </h3>

                <div>
                  <label htmlFor="profile-headline-summary" className={LABEL_CLASS}>
                    Hero description (top banner)
                  </label>
                  <textarea
                    id="profile-headline-summary"
                    name="headlineSummary"
                    rows={3}
                    value={profile.headlineSummary}
                    onChange={(e) => setProfile({ ...profile, headlineSummary: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="profile-bio-1" className={LABEL_CLASS}>
                    About paragraph 1
                  </label>
                  <textarea
                    id="profile-bio-1"
                    name="aboutBio1"
                    rows={4}
                    value={profile.aboutParagraphs[0] ?? ''}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        aboutParagraphs: [e.target.value, profile.aboutParagraphs[1] ?? ''],
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="profile-bio-2" className={LABEL_CLASS}>
                    About paragraph 2
                  </label>
                  <textarea
                    id="profile-bio-2"
                    name="aboutBio2"
                    rows={4}
                    value={profile.aboutParagraphs[1] ?? ''}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        aboutParagraphs: [profile.aboutParagraphs[0] ?? '', e.target.value],
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-github" className={LABEL_CLASS}>
                      GitHub URL
                    </label>
                    <input
                      id="profile-github"
                      name="githubUrl"
                      type="url"
                      spellCheck={false}
                      value={profile.socials.github}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          socials: { ...profile.socials, github: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-linkedin" className={LABEL_CLASS}>
                      LinkedIn URL
                    </label>
                    <input
                      id="profile-linkedin"
                      name="linkedinUrl"
                      type="url"
                      spellCheck={false}
                      value={profile.socials.linkedin}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          socials: { ...profile.socials, linkedin: e.target.value },
                        })
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 rounded-xl border border-cream-200 bg-cream-50 p-4 dark:border-cocoa-800 dark:bg-cocoa-900/60">
                  <img
                    src={resolveAssetUrl(profile.portraitFile)}
                    alt="Current portrait preview"
                    width={64}
                    height={64}
                    className="h-16 w-16 rounded-lg object-cover object-top"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-cocoa-950 dark:text-white">
                      Portrait photograph
                    </p>
                    <p className="text-xs text-cocoa-600 dark:text-cocoa-400">
                      JPG, PNG, or WebP up to 3&nbsp;MB.
                    </p>
                  </div>
                  <label className="cursor-pointer rounded-md border border-cream-300 bg-white px-3.5 py-2 text-xs font-medium text-cocoa-900 transition-colors hover:border-cocoa-600 focus-within:ring-2 focus-within:ring-cocoa-600 dark:border-cocoa-700 dark:bg-cocoa-900 dark:text-cream-100">
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => handlePortraitUpload(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* SKILLS TAB */}
        {activeTab === 'skills' && (
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <form
              onSubmit={handleSkillSubmit}
              className="h-fit rounded-xl border border-cream-200 bg-cream-50 p-6 sm:p-7 lg:col-span-4 dark:border-cocoa-800 dark:bg-cocoa-900/60"
            >
              <h2 className="font-display text-xl font-semibold text-cocoa-950 dark:text-white">
                {editingSkillId !== null ? 'Edit Skill' : 'Add Skill'}
              </h2>
              <p className="mt-1 text-xs text-cocoa-600 dark:text-cocoa-400">
                Appears in the Technical Skills directory on your public portfolio.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="skill-name" className={LABEL_CLASS}>
                    Skill name
                  </label>
                  <input
                    id="skill-name"
                    name="skillName"
                    type="text"
                    required
                    placeholder="TypeScript, Docker, Playwright…"
                    value={skillForm.name}
                    onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="skill-category" className={LABEL_CLASS}>
                    Category
                  </label>
                  <select
                    id="skill-category"
                    name="category"
                    value={skillForm.category}
                    onChange={(e) =>
                      setSkillForm({
                        ...skillForm,
                        category: e.target.value as SkillCategory['id'],
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="languages">Languages &amp; Web</option>
                    <option value="tools">Tools &amp; Platforms</option>
                    <option value="systems">QA, Systems &amp; Hardware</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="skill-level" className={LABEL_CLASS}>
                    Familiarity level
                  </label>
                  <select
                    id="skill-level"
                    name="level"
                    value={skillForm.level}
                    onChange={(e) => {
                      const nextLevel = e.target.value as SkillItem['level'];
                      setSkillForm({
                        ...skillForm,
                        level: nextLevel,
                        percent: LEVEL_TO_PERCENT[nextLevel],
                      });
                    }}
                    className={INPUT_CLASS}
                  >
                    <option value="Proficient">Proficient</option>
                    <option value="Comfortable">Comfortable</option>
                    <option value="Foundational">Foundational</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="skill-note" className={LABEL_CLASS}>
                    Practical context
                  </label>
                  <input
                    id="skill-note"
                    name="note"
                    type="text"
                    placeholder="How you use this in projects…"
                    value={skillForm.note}
                    onChange={(e) => setSkillForm({ ...skillForm, note: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-md bg-cocoa-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cocoa-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 disabled:opacity-60 dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300"
                  >
                    {saving
                      ? 'Saving…'
                      : editingSkillId !== null
                        ? 'Save Skill'
                        : 'Add Skill'}
                  </button>
                  {editingSkillId !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSkillId(null);
                        setSkillForm(EMPTY_SKILL_FORM);
                      }}
                      className="rounded-md border border-cream-300 bg-white px-3.5 py-2 text-sm font-medium text-cocoa-800 transition-colors hover:border-cocoa-600 dark:border-cocoa-700 dark:bg-cocoa-950 dark:text-cream-100"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </form>

            <section className="lg:col-span-8">
              <div className="border-b border-cream-200 pb-3 dark:border-cocoa-800">
                <h2 className="font-display text-xl font-semibold text-cocoa-950 dark:text-white">
                  Skills Directory ({skills.length})
                </h2>
              </div>

              <div className="divide-y divide-cream-200 border-b border-cream-200 dark:divide-cocoa-800 dark:border-cocoa-800">
                {skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="grid items-baseline gap-2 py-4 sm:grid-cols-12 sm:gap-4"
                  >
                    <div className="sm:col-span-4">
                      <p className="font-display text-base font-semibold text-cocoa-950 dark:text-white">
                        {skill.name}
                      </p>
                      <p className="text-xs text-cocoa-500 dark:text-cocoa-400">
                        {CATEGORY_LABELS[skill.category]} — {skill.level}
                      </p>
                    </div>
                    <p className="text-sm text-cocoa-700 sm:col-span-6 dark:text-cocoa-300">
                      {skill.note}
                    </p>
                    <div className="flex items-center gap-4 text-xs font-medium sm:col-span-2 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSkillId(skill.id);
                          setSkillForm({
                            category: skill.category,
                            name: skill.name,
                            level: skill.level,
                            percent: skill.percent,
                            note: skill.note,
                          });
                        }}
                        className="text-cocoa-900 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 dark:text-cream-100 dark:decoration-cocoa-700"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill)}
                        className="text-rose-700 transition-colors hover:text-rose-900 dark:text-rose-300 dark:hover:text-rose-200"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {skills.length === 0 && (
                  <p className="py-6 text-sm text-cocoa-600 dark:text-cocoa-400">
                    No skills listed yet. Add your first skill using the form.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}

        {/* PROJECTS TAB */}
        {activeTab === 'projects' && (
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <form
              onSubmit={handleProjectSubmit}
              className="h-fit rounded-xl border border-cream-200 bg-cream-50 p-6 sm:p-7 lg:col-span-5 dark:border-cocoa-800 dark:bg-cocoa-900/60"
            >
              <h2 className="font-display text-xl font-semibold text-cocoa-950 dark:text-white">
                {editingProjectId !== null ? 'Edit Project' : 'Add Project'}
              </h2>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="project-title" className={LABEL_CLASS}>
                    Project title
                  </label>
                  <input
                    id="project-title"
                    name="title"
                    type="text"
                    required
                    placeholder="Windsurf — DSA Visualizer…"
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="project-subtitle" className={LABEL_CLASS}>
                    Subtitle
                  </label>
                  <input
                    id="project-subtitle"
                    name="subtitle"
                    type="text"
                    placeholder="Short one-line description…"
                    value={projectForm.subtitle}
                    onChange={(e) => setProjectForm({ ...projectForm, subtitle: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="project-category" className={LABEL_CLASS}>
                      Category
                    </label>
                    <select
                      id="project-category"
                      name="category"
                      value={projectForm.category}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          category: e.target.value as ProjectItem['category'],
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="Web App">Web App</option>
                      <option value="Full-Stack">Full-Stack</option>
                      <option value="UI & Frontend">UI &amp; Frontend</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="project-status" className={LABEL_CLASS}>
                      Status
                    </label>
                    <select
                      id="project-status"
                      name="status"
                      value={projectForm.status}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          status: e.target.value as ProjectItem['status'],
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="Live">Live</option>
                      <option value="Completed">Completed</option>
                      <option value="In Progress">In Progress</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="project-year" className={LABEL_CLASS}>
                      Year
                    </label>
                    <input
                      id="project-year"
                      name="year"
                      type="text"
                      placeholder="2026…"
                      value={projectForm.year}
                      onChange={(e) => setProjectForm({ ...projectForm, year: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="project-visual" className={LABEL_CLASS}>
                      Preview graphic
                    </label>
                    <select
                      id="project-visual"
                      name="visualType"
                      value={projectForm.visualType}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          visualType: e.target.value as ProjectItem['visualType'],
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="windsurf">DSA &amp; charts</option>
                      <option value="cms">Admin dashboard</option>
                      <option value="weather">Weather layout</option>
                      <option value="calculator">Utility app</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="project-summary" className={LABEL_CLASS}>
                    Summary
                  </label>
                  <textarea
                    id="project-summary"
                    name="summary"
                    rows={3}
                    required
                    placeholder="What the project does and your role…"
                    value={projectForm.summary}
                    onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="project-highlights" className={LABEL_CLASS}>
                    Key highlights (one per line)
                  </label>
                  <textarea
                    id="project-highlights"
                    name="highlights"
                    rows={3}
                    placeholder="One key technical detail per line…"
                    value={projectForm.highlightsText}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, highlightsText: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="project-tech" className={LABEL_CLASS}>
                    Technologies (comma-separated)
                  </label>
                  <input
                    id="project-tech"
                    name="tech"
                    type="text"
                    placeholder="React, TypeScript, PHP, MySQL…"
                    value={projectForm.techText}
                    onChange={(e) => setProjectForm({ ...projectForm, techText: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="project-live-url" className={LABEL_CLASS}>
                      Live URL
                    </label>
                    <input
                      id="project-live-url"
                      name="liveUrl"
                      type="url"
                      spellCheck={false}
                      placeholder="https://…"
                      value={projectForm.liveUrl}
                      onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="project-repo-url" className={LABEL_CLASS}>
                      GitHub URL
                    </label>
                    <input
                      id="project-repo-url"
                      name="repoUrl"
                      type="url"
                      spellCheck={false}
                      placeholder="https://github.com/…"
                      value={projectForm.repoUrl}
                      onChange={(e) => setProjectForm({ ...projectForm, repoUrl: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-cocoa-900 dark:text-cream-100">
                  <input
                    type="checkbox"
                    checked={projectForm.featured}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-cocoa-700"
                  />
                  <span>Feature at top of Selected Work</span>
                </label>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-md bg-cocoa-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cocoa-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 disabled:opacity-60 dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300"
                  >
                    {saving
                      ? 'Saving…'
                      : editingProjectId !== null
                        ? 'Save Project'
                        : 'Create Project'}
                  </button>
                  {editingProjectId !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProjectId(null);
                        setProjectForm(EMPTY_PROJECT_FORM);
                      }}
                      className="rounded-md border border-cream-300 bg-white px-3.5 py-2 text-sm font-medium text-cocoa-800 transition-colors hover:border-cocoa-600 dark:border-cocoa-700 dark:bg-cocoa-950 dark:text-cream-100"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </form>

            <section className="lg:col-span-7">
              <div className="border-b border-cream-200 pb-3 dark:border-cocoa-800">
                <h2 className="font-display text-xl font-semibold text-cocoa-950 dark:text-white">
                  Published Projects ({projects.length})
                </h2>
              </div>

              <div className="divide-y divide-cream-200 border-b border-cream-200 dark:divide-cocoa-800 dark:border-cocoa-800">
                {projects.map((project) => (
                  <article key={project.id} className="py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                          <h3 className="font-display text-lg font-semibold text-cocoa-950 dark:text-white">
                            {project.title}
                          </h3>
                          <span className="text-xs tabular-nums text-cocoa-500 dark:text-cocoa-400">
                            {project.category}, {project.year} — {project.status}
                            {project.featured ? ' (Featured)' : ''}
                          </span>
                        </div>
                        <p className="mt-1.5 max-w-[62ch] text-sm leading-relaxed text-cocoa-700 dark:text-cocoa-300">
                          {project.summary}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-4 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => startEditProject(project)}
                          className="text-cocoa-900 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 dark:text-cream-100 dark:decoration-cocoa-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(project)}
                          className="text-rose-700 transition-colors hover:text-rose-900 dark:text-rose-300 dark:hover:text-rose-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
                {projects.length === 0 && (
                  <p className="py-6 text-sm text-cocoa-600 dark:text-cocoa-400">
                    No projects published yet. Create one using the form.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}

        {/* INQUIRIES TAB */}
        {activeTab === 'inquiries' && (
          <section>
            <div className="border-b border-cream-200 pb-4 dark:border-cocoa-800">
              <h2 className="font-display text-2xl font-semibold text-cocoa-950 dark:text-white">
                Contact Inquiries ({inquiries.length})
              </h2>
              <p className="mt-1 text-sm text-cocoa-600 dark:text-cocoa-300">
                Messages submitted through your public Contact form.
              </p>
            </div>

            <div className="divide-y divide-cream-200 border-b border-cream-200 dark:divide-cocoa-800 dark:border-cocoa-800">
              {inquiries.map((inquiry) => (
                <article
                  key={inquiry.id}
                  className={`py-6 ${
                    inquiry.isRead
                      ? ''
                      : 'border-l-2 border-l-cocoa-700 pl-4 dark:border-l-cocoa-300'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-display text-base font-semibold text-cocoa-950 dark:text-white">
                          {inquiry.subject}
                        </h3>
                        {!inquiry.isRead && (
                          <span className="text-xs font-semibold text-cocoa-600 dark:text-cocoa-300">
                            Unread
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs tabular-nums text-cocoa-500 dark:text-cocoa-400">
                        From {inquiry.name} ({inquiry.email}) — {formatTimestamp(inquiry.createdAt)}
                      </p>
                      <p className="mt-3 max-w-[68ch] text-sm leading-[1.7] text-cocoa-800 dark:text-cream-100/85">
                        {inquiry.message}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-4 text-xs font-medium">
                      <a
                        href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Re: ${inquiry.subject}`)}`}
                        className="text-cocoa-900 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 dark:text-cream-100 dark:decoration-cocoa-700"
                      >
                        Reply
                      </a>
                      <button
                        type="button"
                        onClick={() => handleToggleInquiryRead(inquiry)}
                        className="text-cocoa-700 transition-colors hover:text-cocoa-950 dark:text-cocoa-300 dark:hover:text-white"
                      >
                        {inquiry.isRead ? 'Mark unread' : 'Mark read'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inquiry)}
                        className="text-rose-700 transition-colors hover:text-rose-900 dark:text-rose-300 dark:hover:text-rose-200"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
              {inquiries.length === 0 && (
                <p className="py-8 text-sm text-cocoa-600 dark:text-cocoa-400">
                  No contact inquiries received yet.
                </p>
              )}
            </div>
          </section>
        )}

        {/* ACTIVITY LOGS TAB */}
        {activeTab === 'logs' && (
          <section>
            <div className="border-b border-cream-200 pb-4 dark:border-cocoa-800">
              <h2 className="font-display text-2xl font-semibold text-cocoa-950 dark:text-white">
                Activity Logs ({logs.length})
              </h2>
              <p className="mt-1 text-sm text-cocoa-600 dark:text-cocoa-300">
                Chronological record of sign-ins and content updates.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-cream-200 text-xs font-medium text-cocoa-500 dark:border-cocoa-800 dark:text-cocoa-400">
                    <th className="py-3.5 pr-6 font-medium">Action</th>
                    <th className="py-3.5 pr-6 font-medium">IP address</th>
                    <th className="py-3.5 font-medium">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200 dark:divide-cocoa-800">
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3.5 pr-6 text-cocoa-900 dark:text-cream-100">
                        {log.action}
                      </td>
                      <td className="py-3.5 pr-6 tabular-nums text-xs text-cocoa-500 dark:text-cocoa-400">
                        {log.ipAddress ?? '—'}
                      </td>
                      <td className="py-3.5 tabular-nums text-xs text-cocoa-600 dark:text-cocoa-300">
                        {formatTimestamp(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
