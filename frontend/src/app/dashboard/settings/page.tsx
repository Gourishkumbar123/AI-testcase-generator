'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  User,
  Key,
  Users,
  CreditCard,
  Bell,
  Shield,
  Save,
  Camera,
  Trash2,
  Check,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Input, Badge } from '@/components/ui';
import { useStore } from '@/store';
import { cn, formatDate } from '@/lib/utils';
import {
  ApiError,
  changePlanRequest,
  getBillingRequest,
  normalizeUser,
  updateProfileRequest,
  updateStoredUser,
  type BillingSummary,
} from '@/lib/api';
import type { Plan } from '@/types';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'api', label: 'API Key', icon: Key },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
] as const;

type TabId = (typeof tabs)[number]['id'];

const DAILY_LIMITS: Record<Plan, number> = { free: 50, pro: 1000, team: 10000 };
const PLAN_BADGE_VARIANT: Record<Plan, 'neutral' | 'success' | 'primary'> = {
  free: 'neutral',
  pro: 'success',
  team: 'primary',
};
const ALLOWED_AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2MB

function isTabId(value: string | null): value is TabId {
  return value !== null && tabs.some((tab) => tab.id === value);
}

function StatusBanner({ type, text }: { type: 'success' | 'error'; text: string }) {
  return (
    <div
      className={cn(
        'flex items-start space-x-2 rounded-lg border px-3 py-2 text-sm',
        type === 'success'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-red-200 bg-red-50 text-red-600'
      )}
      role="status"
    >
      {type === 'success' ? (
        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
      ) : (
        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
      )}
      <span>{text}</span>
    </div>
  );
}

function UsageRow({
  label,
  value,
  percent,
}: {
  label: string;
  value: string;
  percent: number | null;
}) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium text-slate-900">{value}</span>
      </div>
      {percent !== null && (
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1.5">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all"
            style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
          />
        </div>
      )}
    </div>
  );
}

function SettingsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const user = useStore((state) => state.user);
  const setUser = useStore((state) => state.setUser);

  const tabParam = searchParams.get('tab');
  const activeTab: TabId = isTabId(tabParam) ? tabParam : 'profile';

  const selectTab = (tab: TabId) => {
    if (tab === activeTab) return;
    router.replace(`${pathname}?tab=${tab}`, { scroll: false });
  };

  // ---- Profile state ----
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [company, setCompany] = useState(user?.company ?? '');
  const [jobTitle, setJobTitle] = useState(user?.jobTitle ?? '');
  const [avatar, setAvatar] = useState<string | null>(user?.image ?? null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const initializedForUser = useRef<string | null>(user?.id ?? null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user && initializedForUser.current !== user.id) {
      initializedForUser.current = user.id;
      setName(user.name ?? '');
      setEmail(user.email ?? '');
      setCompany(user.company ?? '');
      setJobTitle(user.jobTitle ?? '');
      setAvatar(user.image ?? null);
    }
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setAvatarError(null);
    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setAvatarError('Please choose a PNG, JPG, GIF or WebP image.');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError('Image must be 2MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
        setProfileMessage(null);
      }
    };
    reader.onerror = () => setAvatarError('Could not read the selected image.');
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setProfileMessage({ type: 'error', text: 'Full name is required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setProfileMessage({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await updateProfileRequest({
        name: trimmedName,
        email: trimmedEmail,
        company: company.trim() || null,
        jobTitle: jobTitle.trim() || null,
        image: avatar,
      });
      const updated = normalizeUser(res.user);
      updateStoredUser(updated);
      setUser(updated);
      setName(updated.name);
      setEmail(updated.email);
      setCompany(updated.company ?? '');
      setJobTitle(updated.jobTitle ?? '');
      setAvatar(updated.image ?? null);
      setProfileMessage({ type: 'success', text: res.message || 'Profile updated successfully' });
    } catch (err) {
      setProfileMessage({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Could not save your profile. Please try again.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  // ---- Billing state ----
  const [billing, setBilling] = useState<BillingSummary | null>(null);
  const [billingLoading, setBillingLoading] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);
  const [changingPlan, setChangingPlan] = useState<Plan | null>(null);
  const [billingMessage, setBillingMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadBilling = useCallback(async () => {
    setBillingLoading(true);
    setBillingError(null);
    try {
      const data = await getBillingRequest();
      setBilling(data);
    } catch (err) {
      setBillingError(err instanceof ApiError ? err.message : 'Could not load billing information.');
    } finally {
      setBillingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'billing') {
      loadBilling();
    }
  }, [activeTab, loadBilling]);

  const handleChangePlan = async (planId: Plan) => {
    if (changingPlan) return;
    setBillingMessage(null);
    setChangingPlan(planId);
    try {
      const res = await changePlanRequest(planId);
      const updated = normalizeUser(res.user);
      updateStoredUser(updated);
      setUser(updated);
      setBillingMessage({ type: 'success', text: res.message || 'Plan updated successfully' });
      await loadBilling();
    } catch (err) {
      setBillingMessage({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Could not change your plan. Please try again.',
      });
    } finally {
      setChangingPlan(null);
    }
  };

  const displayName = user?.name?.trim() || user?.email || 'User';
  const emailInitial = (user?.email?.charAt(0) || 'U').toUpperCase();
  const currentPlan: Plan = user?.plan ?? 'free';
  const dailyLimit = DAILY_LIMITS[currentPlan];

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-600 mt-1">Manage your account settings and preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Tabs */}
        <div className="lg:w-64">
          <Card>
            <div className="p-2">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    activeTab === tab.id
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-slate-600 hover:bg-slate-50'
                  )}
                >
                  <tab.icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <Card>
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
                {user?.createdAt && (
                  <p className="text-sm text-slate-500 mt-1">Member since {formatDate(user.createdAt)}</p>
                )}
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center text-white text-2xl font-bold overflow-hidden shrink-0">
                      {avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={avatar} alt="Profile avatar" className="w-full h-full object-cover" />
                      ) : (
                        (user?.name?.trim().charAt(0) || emailInitial).toUpperCase()
                      )}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/gif,image/webp"
                          className="hidden"
                          onChange={handleAvatarChange}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Camera className="w-4 h-4 mr-2" />
                          Change Avatar
                        </Button>
                        {avatar && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setAvatar(null);
                              setAvatarError(null);
                              setProfileMessage(null);
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Remove
                          </Button>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">JPG, PNG, GIF or WebP. Max 2MB.</p>
                      {avatarError && <p className="text-xs text-red-500 mt-1">{avatarError}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={100}
                      required
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Company"
                      placeholder="Your company name"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      maxLength={100}
                    />
                    <Input
                      label="Job Title"
                      placeholder="e.g., QA Engineer"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      maxLength={100}
                    />
                  </div>

                  {profileMessage && (
                    <StatusBanner type={profileMessage.type} text={profileMessage.text} />
                  )}

                  <div className="flex justify-end">
                    <Button type="submit" isLoading={isSavingProfile}>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {activeTab === 'api' && (
            <Card>
              <CardHeader>
                <CardTitle>API Key Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600 mb-2">Your OpenRouter API Key</p>
                  <div className="flex items-center space-x-2">
                    <code className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded font-mono text-sm">
                      sk-or-v1-••••••••••••••••••••••••••••
                    </code>
                    <Button variant="secondary" size="sm">Update</Button>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-slate-900 mb-2">API Usage</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Daily Requests</span>
                      <span className="font-medium">{user?.dailyUsage ?? 0} / {dailyLimit}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${Math.min(100, ((user?.dailyUsage ?? 0) / dailyLimit) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 border border-amber-200 bg-amber-50 rounded-lg">
                  <p className="text-sm text-amber-800">
                    {currentPlan === 'free' ? (
                      <>
                        <strong>Note:</strong> You&apos;re using the free tier. Upgrade to Pro for more API requests.
                      </>
                    ) : (
                      <>
                        <strong>Note:</strong> You&apos;re on the {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)} plan with up to {dailyLimit.toLocaleString()} requests per day.
                      </>
                    )}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'team' && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Team Management</CardTitle>
                <Badge variant="warning">Pro Feature</Badge>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-lg text-center">
                  <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-600 mb-4">
                    Upgrade to Team plan to collaborate with your team
                  </p>
                  <Button type="button" onClick={() => selectTab('billing')}>Upgrade to Team</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'billing' && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Billing &amp; Subscription</CardTitle>
                  <p className="text-sm text-slate-500 mt-1">Manage your plan and view current usage</p>
                </div>
                {billing && !billingLoading && (
                  <Button type="button" variant="ghost" size="sm" onClick={loadBilling}>
                    Refresh
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-6">
                {billingMessage && (
                  <StatusBanner type={billingMessage.type} text={billingMessage.text} />
                )}

                {billingLoading && !billing && (
                  <div className="flex items-center justify-center py-8 text-slate-500">
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Loading billing details…
                  </div>
                )}

                {!billingLoading && billingError && !billing && (
                  <div className="p-4 border border-red-200 bg-red-50 rounded-lg text-sm text-red-600">
                    <p>{billingError}</p>
                    <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={loadBilling}>
                      Try Again
                    </Button>
                  </div>
                )}

                {billing && (
                  <>
                    <div className="p-4 border border-slate-200 rounded-lg">
                      <div className="flex items-start justify-between mb-4 gap-4">
                        <div>
                          <h4 className="font-medium text-slate-900">Current Plan</h4>
                          <p className="text-sm text-slate-500">{billing.plan.description}</p>
                          <p className="text-sm text-slate-500 mt-1">
                            {billing.plan.price === 0 ? 'Free forever' : `$${billing.plan.price}/month`}
                          </p>
                        </div>
                        <Badge variant={PLAN_BADGE_VARIANT[billing.plan.id]}>{billing.plan.name}</Badge>
                      </div>
                      <div className="space-y-3">
                        <UsageRow
                          label="Test cases generated today"
                          value={`${billing.usage.dailyUsage} / ${billing.usage.dailyLimit.toLocaleString()}`}
                          percent={(billing.usage.dailyUsage / billing.usage.dailyLimit) * 100}
                        />
                        <UsageRow
                          label="Projects"
                          value={`${billing.usage.projects} / ${billing.usage.projectLimit ?? 'Unlimited'}`}
                          percent={
                            billing.usage.projectLimit
                              ? (billing.usage.projects / billing.usage.projectLimit) * 100
                              : null
                          }
                        />
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Stored test cases</span>
                          <span className="font-medium text-slate-900">{billing.usage.testCases}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Test data sets</span>
                          <span className="font-medium text-slate-900">{billing.usage.testData}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-slate-900 mb-3">Available Plans</h4>
                      <div className="space-y-3">
                        {billing.plans
                          .filter((plan) => plan.id !== billing.plan.id)
                          .map((plan) => (
                            <div
                              key={plan.id}
                              className={cn(
                                'p-4 border rounded-lg',
                                plan.id === 'pro'
                                  ? 'border-indigo-200 bg-indigo-50'
                                  : 'border-slate-200'
                              )}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <h5 className="font-medium text-slate-900">{plan.name}</h5>
                                <span
                                  className={cn(
                                    'font-bold',
                                    plan.id === 'pro' ? 'text-indigo-600' : 'text-slate-600'
                                  )}
                                >
                                  {plan.price === 0 ? 'Free' : `$${plan.price}/mo`}
                                </span>
                              </div>
                              <p className="text-sm text-slate-600 mb-3">{plan.description}</p>
                              <ul className="space-y-1.5 mb-4">
                                {plan.features.map((feature) => (
                                  <li key={feature} className="flex items-start text-sm text-slate-600">
                                    <Check className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 shrink-0" />
                                    <span>{feature}</span>
                                  </li>
                                ))}
                              </ul>
                              <Button
                                type="button"
                                size="sm"
                                variant={plan.id === 'free' ? 'secondary' : 'primary'}
                                className="w-full"
                                isLoading={changingPlan === plan.id}
                                disabled={changingPlan !== null}
                                onClick={() => handleChangePlan(plan.id)}
                              >
                                {plan.id === 'free'
                                  ? 'Downgrade to Free'
                                  : billing.plan.id === 'free'
                                    ? `Upgrade to ${plan.name}`
                                    : `Switch to ${plan.name}`}
                              </Button>
                            </div>
                          ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-500">
                      Plan changes take effect immediately. Payment processing is simulated in this environment.
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Email notifications', description: 'Receive email updates about your test cases' },
                  { label: 'Generation alerts', description: 'Get notified when test case generation completes' },
                  { label: 'Weekly digest', description: 'Receive a weekly summary of your activity' },
                  { label: 'Marketing emails', description: 'Updates about new features and promotions' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                    <div>
                      <p className="font-medium text-slate-900">{item.label}</p>
                      <p className="text-sm text-slate-500">{item.description}</p>
                    </div>
                    <input type="checkbox" defaultChecked={i < 3} className="w-5 h-5 text-indigo-600" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium text-slate-900 mb-4">Change Password</h4>
                  <div className="space-y-4">
                    <Input label="Current Password" type="password" />
                    <Input label="New Password" type="password" />
                    <Input label="Confirm New Password" type="password" />
                    <Button>Update Password</Button>
                  </div>
                </div>

                <hr className="border-slate-200" />

                <div>
                  <h4 className="font-medium text-slate-900 mb-4">Two-Factor Authentication</h4>
                  <div className="p-4 border border-slate-200 rounded-lg flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Shield className="w-8 h-8 text-slate-400" />
                      <div>
                        <p className="font-medium text-slate-900">2FA is disabled</p>
                        <p className="text-sm text-slate-500">Add an extra layer of security to your account</p>
                      </div>
                    </div>
                    <Button variant="secondary" size="sm">Enable</Button>
                  </div>
                </div>

                <hr className="border-slate-200" />

                <div>
                  <h4 className="font-medium text-slate-900 mb-4">Active Sessions</h4>
                  <div className="p-4 border border-slate-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-900">Current session</p>
                        <p className="text-sm text-slate-500">{displayName} • Signed in on this device</p>
                      </div>
                      <Badge variant="success">Active</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 lg:p-8">
          <p className="text-slate-500">Loading settings…</p>
        </div>
      }
    >
      <SettingsPageContent />
    </Suspense>
  );
}
