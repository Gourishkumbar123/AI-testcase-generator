'use client';

import { useState } from 'react';
import { User, Key, Users, CreditCard, Bell, Shield, Save } from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Input, Badge } from '@/components/ui';
import { demoUser } from '@/store';
import { cn } from '@/lib/utils';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'api', label: 'API Key', icon: Key },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState(demoUser.name);
  const [email, setEmail] = useState(demoUser.email);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSaving(false);
  };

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
                  onClick={() => setActiveTab(tab.id)}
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
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center text-white text-2xl font-bold">
                    {demoUser.name.charAt(0)}
                  </div>
                  <div>
                    <Button variant="secondary" size="sm">Change Avatar</Button>
                    <p className="text-xs text-slate-500 mt-1">JPG, PNG or GIF. Max 2MB.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <Input
                  label="Company"
                  placeholder="Your company name"
                />

                <Input
                  label="Job Title"
                  placeholder="e.g., QA Engineer"
                />

                <div className="flex justify-end">
                  <Button onClick={handleSave} isLoading={isSaving}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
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
                      <span className="font-medium">45 / 100</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: '45%' }} />
                    </div>
                  </div>
                </div>

                <div className="p-4 border border-amber-200 bg-amber-50 rounded-lg">
                  <p className="text-sm text-amber-800">
                    <strong>Note:</strong> You&apos;re using the free tier. Upgrade to Pro for unlimited API requests.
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
                  <Button>Upgrade to Team</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'billing' && (
            <Card>
              <CardHeader>
                <CardTitle>Billing & Subscription</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 border border-slate-200 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium text-slate-900">Current Plan</h4>
                      <p className="text-sm text-slate-500">Free Tier</p>
                    </div>
                    <Badge variant="neutral">Free</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Test cases generated</span>
                      <span>25 / 50 today</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Projects</span>
                      <span>2 / 5</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-slate-900 mb-3">Available Plans</h4>
                  <div className="space-y-3">
                    <div className="p-4 border border-indigo-200 bg-indigo-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium">Pro</h5>
                        <span className="font-bold text-indigo-600">$29/mo</span>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">Unlimited test cases and projects</p>
                      <Button size="sm" className="w-full">Upgrade to Pro</Button>
                    </div>
                    <div className="p-4 border border-slate-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium">Team</h5>
                        <span className="font-bold text-slate-600">$99/mo</span>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">For teams up to 5 members</p>
                      <Button variant="secondary" size="sm" className="w-full">Contact Sales</Button>
                    </div>
                  </div>
                </div>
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
                        <p className="text-sm text-slate-500">Chrome on macOS • Last active now</p>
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
