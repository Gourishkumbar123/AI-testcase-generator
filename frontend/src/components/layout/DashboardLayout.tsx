'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Sparkles, 
  ClipboardList, 
  FolderKanban, 
  Database,
  Layout,
  Download,
  Settings,
  LogOut,
  Menu,
  X,
  Zap,
  ChevronDown,
  User,
  CreditCard,
  Code2,
  Loader2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useStore } from '@/store';
import {
  ApiError,
  clearSession,
  getStoredUser,
  getToken,
  logoutRequest,
  meRequest,
  normalizeUser,
  updateStoredUser,
} from '@/lib/api';

const sidebarItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Sparkles, label: 'Generate', href: '/dashboard/generate' },
  { icon: ClipboardList, label: 'Test Cases', href: '/dashboard/test-cases' },
  { icon: FolderKanban, label: 'Projects', href: '/dashboard/projects' },
  { icon: Database, label: 'Test Data', href: '/dashboard/test-data' },
  { icon: Code2, label: 'Automation', href: '/dashboard/automation' },
  { icon: Layout, label: 'Templates', href: '/dashboard/templates' },
  { icon: Download, label: 'Export', href: '/dashboard/export' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useStore((state) => state.user);
  const setUser = useStore((state) => state.setUser);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Restore and validate the session on first load. Without a valid token the
  // user is sent back to the login page instead of seeing the dashboard.
  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      const token = getToken();
      if (!token) {
        clearSession();
        setUser(null);
        if (!cancelled) {
          setIsRestoringSession(false);
          router.replace('/login');
        }
        return;
      }

      const storedUser = getStoredUser();
      if (storedUser) {
        setUser(normalizeUser(storedUser));
      }

      try {
        const res = await meRequest();
        if (cancelled) return;
        const freshUser = normalizeUser(res.user);
        updateStoredUser(freshUser);
        setUser(freshUser);
      } catch (error) {
        if (cancelled) return;
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          clearSession();
          setUser(null);
          setIsRestoringSession(false);
          router.replace('/login');
          return;
        }
        // Network/server error: fall back to the stored session if we have one.
        if (!storedUser) {
          clearSession();
          setUser(null);
          setIsRestoringSession(false);
          router.replace('/login');
          return;
        }
      } finally {
        if (!cancelled) setIsRestoringSession(false);
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, [router, setUser]);

  // Close the profile dropdown when navigating or clicking outside.
  useEffect(() => {
    setIsProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isProfileOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsProfileOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutRequest();
    } catch {
      // The local session is cleared even if the server is unreachable.
    } finally {
      clearSession();
      setUser(null);
      setIsProfileOpen(false);
      setIsLoggingOut(false);
      router.replace('/login');
      router.refresh();
    }
  };

  if (isRestoringSession || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center text-slate-500">
          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
          <span>{isRestoringSession ? 'Loading your workspace…' : 'Redirecting to login…'}</span>
        </div>
      </div>
    );
  }

  const displayName = user.name?.trim() || user.email;
  const avatarInitial = displayName.charAt(0).toUpperCase();
  const planLabel = `${user.plan.charAt(0).toUpperCase()}${user.plan.slice(1)} plan`;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-40 flex items-center justify-between px-4">
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-md"
        >
          <Menu className="w-6 h-6" />
        </button>
        <Link href="/dashboard" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-900">TestForge AI</span>
        </Link>
        <div className="w-10" />
      </header>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        'fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-slate-200 z-50 transform transition-transform duration-300 lg:translate-x-0',
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-emerald-500 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900">TestForge AI</span>
            </Link>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4 px-3 overflow-y-auto">
            <ul className="space-y-1">
              {sidebarItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsSidebarOpen(false)}
                      className={cn(
                        'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      )}
                    >
                      <item.icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* User Profile */}
          <div className="p-4 border-t border-slate-200">
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-slate-50 transition-colors"
                aria-haspopup="menu"
                aria-expanded={isProfileOpen}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center text-white font-medium overflow-hidden shrink-0">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    avatarInitial
                  )}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{displayName}</p>
                  <p className="text-xs text-slate-500">{planLabel}</p>
                </div>
                <ChevronDown className={cn(
                  'w-4 h-4 text-slate-400 transition-transform shrink-0',
                  isProfileOpen && 'rotate-180'
                )} />
              </button>

              {isProfileOpen && (
                <div
                  role="menu"
                  className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-lg border border-slate-200 shadow-lg overflow-hidden"
                >
                  <div className="p-2">
                    <Link
                      href="/dashboard/settings?tab=profile"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center space-x-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-md"
                    >
                      <User className="w-4 h-4" />
                      <span>Profile</span>
                    </Link>
                    <Link
                      href="/dashboard/settings?tab=billing"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center space-x-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-md"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Billing</span>
                    </Link>
                    <hr className="my-2 border-slate-100" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoggingOut ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <LogOut className="w-4 h-4" />
                      )}
                      <span>{isLoggingOut ? 'Logging out…' : 'Logout'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}
